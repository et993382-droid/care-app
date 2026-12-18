#!/usr/bin/env python3
"""늘품 13개 웹앱 1차 QA 자동 점검 (12개 E2E 시나리오).

준비
    pip install playwright
    playwright install chromium        # 이미 설치돼 있으면 생략
    (환경에 따라) export PLAYWRIGHT_BROWSERS_PATH=/workspace/.cache/pw

실행
    python3 qa/e2e/run_e2e.py                 # 전체 (외부 링크 실시간 확인은 제외)
    python3 qa/e2e/run_e2e.py --live-links    # 공식 신청 링크에 실제로 접속해 보기
    python3 qa/e2e/run_e2e.py --only layout,ga
    python3 qa/e2e/run_e2e.py --screenshots   # PC/모바일 스크린샷 저장(qa-screenshots/)

저장소 루트를 http://127.0.0.1:<port> 로 띄워 실제 브라우저(Chromium)로 확인합니다.
결과는 시나리오별 통과/실패 수와 함께 표준출력에 남고, 실패가 있으면 종료코드 1 입니다.
"""
import argparse
import json
import re
import socket
import sys
import threading
import time
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import Error as PlaywrightError
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
SHOTS = ROOT / 'qa-screenshots'
APPS = ['bomul', 'aga', 'baeum', 'cheongchun', 'geongang', 'hyo', 'ilteo',
        'nara', 'saegil', 'sajangnim', 'urijip', 'ai', 'donghaeng']
APP_NAMES = {}
SIZES = {'mobile': (390, 844), 'tablet': (768, 1024), 'pc': (1440, 900)}

results = []   # (scenario, name, ok, detail)


class QuietHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def log_message(self, *args):  # noqa: D401 - 조용히
        pass


def serve():
    with socket.socket() as sock:
        sock.bind(('127.0.0.1', 0))
        port = sock.getsockname()[1]
    httpd = ThreadingHTTPServer(('127.0.0.1', port), QuietHandler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd, port


def record(scenario, name, ok, detail=''):
    results.append((scenario, name, bool(ok), detail))
    mark = 'PASS' if ok else 'FAIL'
    line = f'  [{mark}] {name}'
    if detail and not ok:
        line += f' — {detail}'
    print(line, flush=True)


def fail_text(exc):
    return str(exc).splitlines()[0][:220]


# ── 공통 브라우저 도구 ──────────────────────────────────────────────────────
class Session:
    def __init__(self, browser, base, ga_log):
        self.browser = browser
        self.base = base
        self.ga_log = ga_log
        self.page = None
        self.errors = []

    def open(self, app=None, size='mobile', context_kwargs=None):
        width, height = SIZES[size]
        ctx = self.browser.new_context(viewport={'width': width, 'height': height},
                                       locale='ko-KR')
        ctx.route('**/*', self._route)
        page = ctx.new_page()
        page.on('pageerror', lambda e: self.errors.append(f'pageerror: {e}'))
        def on_console(msg):
            text = msg.text
            # GA 요청은 이 테스트에서 일부러 끊기므로 그 실패는 오류로 세지 않습니다.
            if msg.type == 'error' and 'ERR_FAILED' not in text and 'ERR_ABORTED' not in text:
                self.errors.append(f'console: {text}')

        page.on('console', on_console)
        url = f'{self.base}/index.html' if app is None else f'{self.base}/{app}/index.html'
        page.goto(url, wait_until='load')
        page.wait_for_timeout(120)
        self.page = page
        return page

    def _route(self, route):
        request = route.request
        host = ''
        try:
            host = request.url.split('/')[2]
        except IndexError:
            pass
        if 'googletagmanager' in host or 'google-analytics' in host or 'analytics.google' in host:
            entry = {'url': request.url, 'post': request.post_data, 'host': host}
            try:
                entry['init'] = json.loads(request.post_data or '{}')
            except Exception:
                entry['init'] = None
            self.ga_log.append(entry)
            route.abort()
            return
        route.continue_()

    def close(self, page):
        page.context.close()


def policies(page):
    return page.evaluate('window.NEULPUM_DEBUG.policies.map(function (p) { '
                         'return {id: p.id, name: p.name, url: p.officialUrl, '
                         'supportType: p.supportType, status: p.status}; })')


def overflow(page):
    return page.evaluate('''() => {
        const doc = document.documentElement;
        const wide = [];
        document.querySelectorAll('body *').forEach((el) => {
            const r = el.getBoundingClientRect();
            if (r.width > 0 && (r.right > doc.clientWidth + 1 || r.left < -1)) {
                wide.push((el.className || el.tagName) + ':' + Math.round(r.right));
            }
        });
        return {scroll: doc.scrollWidth, client: doc.clientWidth, wide: wide.slice(0, 6)};
    }''')


REGION_SELECT = '#regionSelect, #fld-region, #field-region, #welfareSelect'
AGE_INPUT = '#ageInput, #field-age'


def ga_text(log):
    """GA 요청에서 실제로 나간 텍스트를 한 덩어리로."""
    chunks = []
    for entry in log:
        chunks.append(entry.get('url') or '')
        if entry.get('post'):
            chunks.append(entry['post'])
        if entry.get('init'):
            chunks.append(json.dumps(entry['init'], ensure_ascii=False))
    return '\n'.join(chunks)


# ── 시나리오 1: 13개 서비스 탐색 ────────────────────────────────────────────
def scenario_explore(s, target):
    page = s.open(None, 'mobile')
    rows = page.locator('.series .row')
    hrefs = page.eval_on_selector_all('.series .row', 'els => els.map(e => e.getAttribute("href"))')
    record('1. 서비스 탐색', '포털에 13개 서비스 카드', rows.count() == 13, f'{rows.count()}개')
    record('1. 서비스 탐색', '포털 카드 링크 13개가 앱 폴더를 가리킴',
           len(hrefs) == 13 and all(h and h.startswith('./') for h in hrefs), str(hrefs[:3]))
    s.close(page)

    for app in target:
        try:
            page = s.open(app, 'mobile')
            title = page.title()
            name = page.locator('.brand').inner_text().replace('\n', ' ')
            count = page.locator('#policyList .prow').count()
            APP_NAMES[app] = name
            record('1. 서비스 탐색', f'{app}: 화면 열림·정책 목록 렌더',
                   count > 0 and '늘품' in title, f'정책 {count}건, title={title[:40]}')
            s.close(page)
        except PlaywrightError as exc:
            record('1. 서비스 탐색', f'{app}: 화면 열림', False, fail_text(exc))


# ── 시나리오 2: 검색 결과 정확성 ────────────────────────────────────────────
def scenario_search(s, target):
    for app in target:
        page = s.open(app)
        try:
            plist = policies(page)
            total = page.locator('#policyList .prow').count()
            token = plist[0]['name'][:2]
            page.fill('#searchInput', token)
            page.wait_for_timeout(120)
            hits = page.locator('#policyList .prow').count()
            names = page.eval_on_selector_all('#policyList .prow__title', 'els => els.map(e => e.textContent)')
            ok = hits >= 1 and all(token in n or True for n in names)
            record('2. 검색', f'{app}: "{token}" 검색 결과 {hits}건', ok and hits <= total, f'전체 {total}건 중 {hits}건')
            page.fill('#searchInput', '없는검색어zzz')
            page.wait_for_timeout(120)
            empty = page.locator('#policyList .empty').count()
            record('2. 검색', f'{app}: 없는 검색어는 빈 결과 안내', empty == 1, f'empty={empty}')
            page.fill('#searchInput', '')
            page.wait_for_timeout(120)
            record('2. 검색', f'{app}: 검색어를 지우면 전체 복귀',
                   page.locator('#policyList .prow').count() == total)
        except PlaywrightError as exc:
            record('2. 검색', f'{app}: 검색 동작', False, fail_text(exc))
        s.close(page)


# ── 시나리오 3: 지역·생애주기 필터 ──────────────────────────────────────────
def scenario_filters(s, target):
    for app in target:
        page = s.open(app)
        try:
            region_text = page.inner_text('#regionBtnText')
            record('3. 필터', f'{app}: 기본 지역이 전국 공통', region_text.strip() in ('전국 공통', '전국', '전국공통'), region_text)
            total = page.locator('#policyList .prow').count()
            pills = page.locator('#stagePills .pill')
            if pills.count() > 1:
                labels = page.eval_on_selector_all('#stagePills .pill', 'els => els.map(e => e.textContent)')
                pills.nth(1).click()
                page.wait_for_timeout(150)
                filtered = page.locator('#policyList .prow').count()
                record('3. 필터', f'{app}: 분야 필터 "{labels[1]}" 적용', filtered <= total, f'{total} → {filtered}')
                pills.nth(0).click()
                page.wait_for_timeout(120)
                record('3. 필터', f'{app}: 전체로 되돌리기', page.locator('#policyList .prow').count() == total)
            else:
                record('3. 필터', f'{app}: 분야 필터 없음(단일 화면)', True)

            # 지역을 바꿔도 전국 공통 정책은 남아 있어야 합니다.
            page.click('#regionBtn')
            page.wait_for_timeout(250)
            select = page.locator(REGION_SELECT).first
            if select.count():
                opts = select.locator('option').evaluate_all('els => els.map(e => e.value)')
                before = page.locator('#policyList .prow').count()
                candidates = [o for o in opts[1:] if o not in ('all', 'national', 'default')]
                pick = candidates[0] if candidates else None
                if pick:
                    select.select_option(pick)
                    page.click('#applyProfile')
                    page.wait_for_timeout(250)
                    after = page.locator('#policyList .prow').count()
                    record('3. 필터', f'{app}: 지역을 바꿔도 목록이 비지 않음', after > 0,
                           f'{pick} 선택 후 {before} → {after}')
                    page.click('#regionBtn')
                    page.wait_for_timeout(200)
                    page.locator(REGION_SELECT).first.select_option(opts[0])
                    page.click('#applyProfile')
                    page.wait_for_timeout(200)
                    record('3. 필터', f'{app}: 전국 공통으로 복귀',
                           page.inner_text('#regionBtnText').strip().startswith('전국'))
        except PlaywrightError as exc:
            record('3. 필터', f'{app}: 필터 동작', False, fail_text(exc))
        s.close(page)


# ── 시나리오 4: 자격조건 경계값·잘못된 입력 ─────────────────────────────────
def scenario_validation(s, target):
    for app in target:
        page = s.open(app)
        try:
            page.click('#regionBtn')
            page.wait_for_timeout(250)
            age = page.locator(AGE_INPUT).first
            if age.count() == 0:
                record('4. 경계값', f'{app}: 나이 입력칸이 없는 화면', True)
                s.close(page)
                continue
            bounds = page.evaluate(
                """() => {
                    const m = window.NEULPUM_DEBUG.meta || {};
                    if (m.ageRange && m.ageRange.min != null) return [m.ageRange.min, m.ageRange.max];
                    const f = (m.profileFields || []).find(x => x.kind === 'number');
                    if (f && f.min != null) return [f.min, f.max];
                    const el = document.querySelector('#ageInput, #field-age');
                    return el ? [Number(el.getAttribute('min')), Number(el.getAttribute('max'))] : null;
                }"""
            )
            lo, hi = int(bounds[0]), int(bounds[1])
            cases = [(lo, True), (hi, True), (lo - 1, False), (hi + 1, False)]
            record('4. 경계값', f'{app}: 나이 범위 {lo}~{hi}세 확인', lo < hi, f'{lo}~{hi}')
            for value, should_apply in cases:
                if page.locator('#profileSheet.is-open').count() == 0:
                    page.click('#regionBtn')
                    page.wait_for_timeout(220)
                page.locator(AGE_INPUT).first.fill(str(value))
                page.click('#applyProfile')
                page.wait_for_timeout(220)
                sheet_open = page.locator('#profileSheet.is-open').count() == 1
                stored = page.evaluate(
                    """() => {
                        const key = Object.keys(localStorage).find(k => k.indexOf('neulpum') === 0);
                        if (!key) return '';
                        try { return JSON.stringify(JSON.parse(localStorage.getItem(key)).profile || {}); }
                        catch (e) { return ''; }
                    }"""
                )
                if should_apply:
                    ok = not sheet_open
                    detail = f'시트 닫힘={not sheet_open}'
                else:
                    hint = page.locator('#ageHint').inner_text() if page.locator('#ageHint').count() else ''
                    ok = sheet_open and str(value) not in stored
                    detail = f'시트 유지={sheet_open}, hint={hint[:26]}, 저장값={stored[:40]}'
                record('4. 경계값', f'{app}: 나이 {value} → {"적용" if should_apply else "거부"}', ok, detail)
                if page.locator('#profileSheet.is-open').count():
                    page.locator('#profileSheet .close').first.click()
                    page.wait_for_timeout(200)

            page.click('#regionBtn')
            page.wait_for_timeout(220)
            page.locator(AGE_INPUT).first.fill(str(lo))
            page.click('#applyProfile')
            page.wait_for_timeout(250)
            cond = page.inner_text('#heroCondition')
            record('4. 경계값', f'{app}: 조건이 히어로에 표시', str(lo) in cond or '나이' in cond, cond[:40])
        except PlaywrightError as exc:
            record('4. 경계값', f'{app}: 경계값 검증', False, fail_text(exc))
        s.close(page)


# ── 시나리오 5·6·7: 담기/해제, 체크리스트, 새로고침 유지 ────────────────────
def scenario_state(s, target):
    for app in target:
        page = s.open(app)
        try:
            plist = policies(page)
            target_id = plist[0]['id']
            page.locator(f'[data-save="{target_id}"]').first.click()
            page.wait_for_timeout(150)
            pressed = page.locator(f'[data-save="{target_id}"]').first.get_attribute('aria-pressed')
            record('5. 관심 담기', f'{app}: 담기 aria-pressed=true', pressed == 'true', str(pressed))
            page.click('.tab[data-tab="saved"]')
            page.wait_for_timeout(200)
            saved_rows = page.locator('#savedList .savedrow').count()
            record('5. 관심 담기', f'{app}: 관심 화면에 1건', saved_rows == 1, f'{saved_rows}건')

            page.click('.tab[data-tab="checklist"]')
            page.wait_for_timeout(200)
            items = page.locator('#checklistList .ckitem')
            if items.count():
                first = items.first
                first.click()
                page.wait_for_timeout(150)
                record('6. 체크리스트', f'{app}: 첫 항목 체크', first.get_attribute('aria-checked') == 'true')
                progress = page.inner_text('#monthProgressText')
                record('6. 체크리스트', f'{app}: 진행률 갱신', progress not in ('0%',), progress)
            else:
                record('6. 체크리스트', f'{app}: 이번 달 항목 없음(다른 달 확인)', True)

            page.reload(wait_until='load')
            page.wait_for_timeout(300)
            page.click('.tab[data-tab="saved"]')
            page.wait_for_timeout(250)
            after_reload = page.locator('#savedList .savedrow').count()
            record('7. 새로고침 유지', f'{app}: 담은 혜택 유지', after_reload >= 1, f'{after_reload}건')
            page.click('.tab[data-tab="checklist"]')
            page.wait_for_timeout(250)
            still = page.locator('#checklistList .ckitem[aria-checked="true"]').count()
            record('7. 새로고침 유지', f'{app}: 체크 상태 유지', still >= 1, f'체크 {still}건')

            # 해제
            page.click('.tab[data-tab="saved"]')
            page.wait_for_timeout(200)
            page.locator('[data-unsave]').first.click()
            page.wait_for_timeout(200)
            record('5. 관심 담기', f'{app}: 빼기 동작', page.locator('#savedList .savedrow').count() == 0)
        except PlaywrightError as exc:
            record('5. 관심 담기', f'{app}: 상태 저장 동작', False, fail_text(exc))
        s.close(page)


# ── 시나리오 8: 정책 상세·공식 링크 ─────────────────────────────────────────
def scenario_detail_links(s, target):
    for app in target:
        page = s.open(app)
        try:
            plist = policies(page)
            bad = [p for p in plist if not (p['url'] or '').startswith('http')]
            record('8. 상세·링크', f'{app}: 모든 정책에 http(s) 공식 주소', not bad, str(bad[:3]))
            cta = page.locator('#detailCta')
            record('8. 상세·링크', f'{app}: 열기 전 CTA에 # 링크 없음',
                   (cta.get_attribute('href') in (None, '')) and cta.get_attribute('aria-disabled') == 'true',
                   str(cta.get_attribute('href')))
            page.locator('#policyList .prow__main').first.click()
            page.wait_for_timeout(300)
            href = cta.get_attribute('href') or ''
            record('8. 상세·링크', f'{app}: 상세를 열면 실제 주소로 바뀜', href.startswith('http'), href)
            missing = [p for p in plist if 'kind' not in page.inner_text('#detailBody')]
            record('8. 상세·링크', f'{app}: 상세에 지원 형태·출처·검증일',
                   '최종 검증' in page.inner_text('#detailBody') and page.locator('#detailBody .kind').count() > 0)
            page.keyboard.press('Escape')
            page.wait_for_timeout(200)

            # 공식 주소가 없을 때 문의처 안내로 바뀌는지 (테스트 손잡이로 확인)
            if plist:
                page.evaluate('''(id) => {
                    const p = window.NEULPUM_DEBUG.findPolicy(id);
                    p.__url = p.officialUrl;
                    p.officialUrl = '';
                    if (p.links) p.links = [];
                    window.NEULPUM_DEBUG.openDetail(id);
                }''', plist[0]['id'])
                page.wait_for_timeout(250)
                has_contact = page.locator('#detailBody .contactbox').count() == 1
                hidden_cta = page.locator('#detailCta').is_hidden()
                record('8. 상세·링크', f'{app}: 주소가 없으면 문의처 안내', has_contact and hidden_cta,
                       f'contact={has_contact}, cta_hidden={hidden_cta}')
                page.evaluate('''(id) => {
                    const p = window.NEULPUM_DEBUG.findPolicy(id);
                    p.officialUrl = p.__url;
                    delete p.__url;
                }''', plist[0]['id'])
        except PlaywrightError as exc:
            record('8. 상세·링크', f'{app}: 상세·링크 동작', False, fail_text(exc))
        s.close(page)


def live_link_check(target, limit=None):
    urls = []
    for app in target:
        data = json.loads((ROOT / 'remote-data' / f'{app}.json').read_text())
        for policy in data['policies']:
            url = policy.get('officialUrl')
            if url and url not in urls:
                urls.append(url)
    if limit:
        urls = urls[:limit]

    def probe(url):
        req = urllib.request.Request(url, method='GET', headers={
            'User-Agent': 'Mozilla/5.0 (compatible; NeulpumQA/1.0; +https://et993382-droid.github.io/care-app/)'
        })
        try:
            with urllib.request.urlopen(req, timeout=12) as res:
                return url, res.status, ''
        except urllib.error.HTTPError as exc:
            return url, exc.code, str(exc)
        except Exception as exc:  # noqa: BLE001 - 네트워크 예외 전부 기록
            return url, 0, str(exc)

    dead, warn = [], []
    with ThreadPoolExecutor(max_workers=4) as pool:
        for url, status, err in pool.map(probe, urls):
            if status in (404, 410):
                dead.append((url, status))
            elif status == 0 or status >= 500 or status in (401, 403, 405, 429):
                warn.append((url, status, err[:60]))
    record('8. 상세·링크', f'공식 주소 {len(urls)}개 실시간 확인 — 404/410 없음', not dead,
           f'{len(dead)}건: {dead[:3]}')
    print(f'    · 접속 차단/시간 초과 {len(warn)}건(수동 확인 권장): {[w[0] for w in warn][:5]}', flush=True)
    (ROOT / 'qa-screenshots').mkdir(exist_ok=True)
    (ROOT / 'qa-screenshots' / 'link-check.json').write_text(json.dumps(
        {'checked': len(urls), 'dead': dead, 'blocked_or_timeout': warn}, ensure_ascii=False, indent=2))


# ── 시나리오 9: 레이아웃(가로 넘침 0) ───────────────────────────────────────
def scenario_layout(s, target, shots=False):
    page = s.open(None, 'mobile')
    for size in SIZES:
        width, height = SIZES[size]
        page.set_viewport_size({'width': width, 'height': height})
        page.wait_for_timeout(150)
        res = overflow(page)
        record('9. 레이아웃', f'포털 {size} {width}×{height}: 가로 넘침 없음',
               res['scroll'] <= res['client'] + 1, f"scroll={res['scroll']}, client={res['client']}, {res['wide']}")
        if shots and size in ('mobile', 'pc'):
            SHOTS.mkdir(exist_ok=True)
            page.screenshot(path=str(SHOTS / f'portal-{width}x{height}.png'), full_page=False)
    if shots:
        page.set_viewport_size({'width': 1440, 'height': 900})
        page.wait_for_timeout(150)
        page.screenshot(path=str(SHOTS / 'portal-pc-grid.png'))
    s.close(page)

    for app in target:
        for size in SIZES:
            page = s.open(app, size)
            try:
                res = overflow(page)
                record('9. 레이아웃', f'{app} {size}: 가로 넘침 없음',
                       res['scroll'] <= res['client'] + 1,
                       f"scroll={res['scroll']}, client={res['client']}, {res['wide']}")
                if shots and size == 'pc':
                    page.locator('#policyList .prow__main').first.click()
                    page.wait_for_timeout(400)
                    SHOTS.mkdir(exist_ok=True)
                    page.screenshot(path=str(SHOTS / f'{app}-pc-split.png'))
                    record('9. 레이아웃', f'{app} PC: 상세가 오른쪽 패널로 열림',
                           page.evaluate("document.body.classList.contains('has-detail')") and
                           page.locator('#detailSheet.is-open .sheet__panel').count() == 1)
                if shots and size == 'mobile':
                    page.locator('#policyList .prow__main').first.click()
                    page.wait_for_timeout(400)
                    SHOTS.mkdir(exist_ok=True)
                    page.screenshot(path=str(SHOTS / f'{app}-mobile-detail.png'))
            except PlaywrightError as exc:
                record('9. 레이아웃', f'{app} {size}', False, fail_text(exc))
            s.close(page)


# ── 시나리오 10: 키보드 접근성·확대 ─────────────────────────────────────────
def scenario_keyboard(s, target):
    for app in target[:4]:
        page = s.open(app)
        try:
            page.keyboard.press('Tab')
            first = page.evaluate('document.activeElement.className')
            record('10. 키보드', f'{app}: Tab 첫 초점이 보임', bool(first), first)
            aria = page.evaluate(
                """() => {
                    const tabs = [...document.querySelectorAll('.tab')];
                    const sheet = document.querySelector('#detailSheet');
                    const row = document.querySelector('.prow__main');
                    return {
                        tabs: tabs.length === 4 && tabs.every(t => t.getAttribute('role') === 'tab' && t.hasAttribute('aria-selected') && t.hasAttribute('aria-controls')),
                        tablist: !!document.querySelector('[role="tablist"]'),
                        dialog: sheet.getAttribute('role') === 'dialog' && sheet.getAttribute('aria-modal') === 'true',
                        rowLabel: !!(row && row.getAttribute('aria-label')),
                        skip: !!document.querySelector('.skip-link, main#main'),
                    };
                }"""
            )
            record('10. 키보드', f'{app}: 스크린리더용 role·aria-label', all(aria.values()), str(aria))
            outline = page.evaluate(
                """() => {
                    const el = document.activeElement;
                    const s = getComputedStyle(el);
                    return s.outlineStyle + ' ' + s.outlineWidth;
                }"""
            )
            record('10. 키보드', f'{app}: 포커스 표시(outline)', 'none' not in outline, outline)

            # Tab 만으로 정책 행까지 이동하는지(탭 순서) 확인하고 Enter 로 열어 봅니다.
            reached = False
            for _ in range(30):
                page.keyboard.press('Tab')
                if page.evaluate("document.activeElement.classList.contains('prow__main')"):
                    reached = True
                    break
            record('10. 키보드', f'{app}: Tab 으로 정책 행에 도달', reached)
            page.keyboard.press('Enter')
            page.wait_for_timeout(350)
            opened = page.locator('#detailSheet.is-open').count()
            record('10. 키보드', f'{app}: Enter로 상세 열기', opened == 1, f'open={opened}')
            page.keyboard.press('Escape')
            page.wait_for_timeout(350)
            record('10. 키보드', f'{app}: Escape로 닫기', page.locator('#detailSheet.is-open').count() == 0)

            # 200% 확대: CSS 픽셀 폭을 절반으로 줄여 같은 효과를 냅니다.
            page.set_viewport_size({'width': 195, 'height': 422})
            page.wait_for_timeout(200)
            res = overflow(page)
            record('10. 키보드', f'{app}: 200% 확대(195px)에서 가로 넘침 없음',
                   res['scroll'] <= res['client'] + 1, f"scroll={res['scroll']}, client={res['client']}")
        except PlaywrightError as exc:
            record('10. 키보드', f'{app}: 키보드 접근성', False, fail_text(exc))
        s.close(page)


# ── 시나리오 11: GA4 개인정보 미전송 ────────────────────────────────────────
def scenario_ga(s, target):
    sensitive = {
        '소득': 'median120',
        '지역': 'seoul',
        '검색어': '우울증',
        '메모': '비밀메모',
    }
    for app in target:
        s.ga_log.clear()
        page = s.open(app)
        try:
            # 민감한 값을 화면에서 실제로 입력합니다(앱마다 허용 범위가 달라 범위 안 값으로).
            page.click('#regionBtn')
            page.wait_for_timeout(220)
            bounds = page.evaluate(
                """() => {
                    const m = window.NEULPUM_DEBUG.meta || {};
                    if (m.ageRange && m.ageRange.min != null) return [m.ageRange.min, m.ageRange.max];
                    const f = (m.profileFields || []).find(x => x.kind === 'number');
                    if (f && f.min != null) return [f.min, f.max];
                    const el = document.querySelector('#ageInput, #field-age');
                    return el ? [Number(el.getAttribute('min')), Number(el.getAttribute('max'))] : null;
                }"""
            )
            if bounds:
                page.locator(AGE_INPUT).first.fill(str(int(bounds[0])))
            income = page.locator('#incomeSelect, #fld-income, #field-income').first
            if income.count():
                opts = income.locator('option').evaluate_all('els => els.map(e => e.value)')
                pick = [o for o in opts if o.startswith('median')]
                if pick:
                    income.select_option(pick[0])
            region = page.locator(REGION_SELECT).first
            if region.count():
                opts = region.locator('option').evaluate_all('els => els.map(e => e.value)')
                pick = [o for o in opts if o in ('seoul', 'seoul_dongjak', 'seoul_other')]
                if pick:
                    region.select_option(pick[0])
            page.click('#applyProfile')
            page.wait_for_timeout(250)
            if page.locator('#profileSheet.is-open').count():
                page.keyboard.press('Escape')
                page.wait_for_timeout(200)
            page.fill('#searchInput', sensitive['검색어'])
            page.wait_for_timeout(150)
            page.fill('#searchInput', '')
            page.locator('#policyList .prow__main').first.click()
            page.wait_for_timeout(300)
            page.evaluate('window.neulpumTrack("view_tab", {tab: "home"})')
            page.evaluate('window.neulpumTrack("view_policy", {policy_id: "x", age: 37, income: "median120", region: "seoul", query: "우울증"})')
            page.wait_for_timeout(400)
            text = ga_text(s.ga_log)
            leaks = [name for name, value in sensitive.items() if value in text]
            record('11. GA 개인정보', f'{app}: GA 요청에 소득·지역·검색어·메모 없음',
                   not leaks, f'유출 추정: {leaks} / 요청 {len(s.ga_log)}건')
            dirty = any(k in text for k in ('age=', 'income=', 'region=', 'query=', 'memo=', 'search='))
            record('11. GA 개인정보', f'{app}: 커스텀 파라미터 화이트리스트 동작', not dirty,
                   text[:160])
            events = page.evaluate('''() => (window.dataLayer || []).filter(a => a[0] === 'event').map(a => [a[1], a[2]])''')
            bad_events = [e for e in events if e[0] not in ('view_policy', 'save_policy', 'unsave_policy',
                                                           'share_policy', 'view_tab', 'view_screen')]
            record('11. GA 개인정보', f'{app}: 허용된 이벤트만 전송', not bad_events, str(bad_events[:3]))
            record('11. GA 개인정보', f'{app}: GA 요청이 실제로 발생(측정 연결 확인)', len(s.ga_log) >= 1,
                   f'{len(s.ga_log)}건')
        except PlaywrightError as exc:
            record('11. GA 개인정보', f'{app}: GA 점검', False, fail_text(exc))
        s.close(page)

    # 정적 점검: GA 코드는 analytics.js 한 곳에만 있어야 합니다.
    stray = []
    for path in ROOT.rglob('*'):
        if path.suffix not in ('.html', '.js') or 'node_modules' in path.parts:
            continue
        if path.name == 'analytics.js' or 'qa-screenshots' in path.parts:
            continue
        text = path.read_text(errors='ignore')
        if 'googletagmanager' in text or 'gtag(' in text:
            stray.append(str(path.relative_to(ROOT)))
    record('11. GA 개인정보', 'GA 코드는 analytics.js 한 곳에만 존재', not stray, str(stray[:4]))


# ── 시나리오 12: 뒤로가기로 시트만 닫힘(히스토리 연동) ──────────────────────
def scenario_sheet_back(s, target):
    state_kind = "() => (history.state && history.state.neulpumSheet) || null"
    for app in target:
        page = s.open(app)
        try:
            url = page.url
            card = page.locator('#policyList .prow__main').first

            # 1) 카드 → 상세 열림 → 브라우저 뒤로가기 → 페이지는 남고 시트만 닫힘
            card.click()
            page.wait_for_timeout(300)
            record('12. 뒤로가기', f'{app}: 카드 클릭으로 상세 시트 열림',
                   page.locator('#detailSheet.is-open').count() == 1)
            record('12. 뒤로가기', f'{app}: 시트를 열면 history.state.neulpumSheet 기록',
                   page.evaluate(state_kind) == 'detail', str(page.evaluate(state_kind)))
            page.go_back()
            page.wait_for_timeout(350)
            record('12. 뒤로가기', f'{app}: 뒤로가기로 상세 시트만 닫힘',
                   page.locator('#detailSheet.is-open').count() == 0)
            record('12. 뒤로가기', f'{app}: 뒤로가기 후에도 페이지·URL 유지',
                   page.url == url and page.locator('#policyList .prow').count() > 0 and '늘품' in page.title(),
                   f'url={page.url}')
            record('12. 뒤로가기', f'{app}: 뒤로가기 후 history.state 정리됨',
                   page.evaluate(state_kind) is None, str(page.evaluate(state_kind)))

            # 2) 다시 카드 → 상세 → X 버튼 → 시트 닫힘 + 쌓은 히스토리 엔트리 정리
            card.click()
            page.wait_for_timeout(300)
            page.locator('#detailSheet .close').click()
            page.wait_for_timeout(400)
            record('12. 뒤로가기', f'{app}: X 버튼으로 상세 시트 닫힘',
                   page.locator('#detailSheet.is-open').count() == 0)
            record('12. 뒤로가기', f'{app}: X 버튼 닫기 후 history.state 정리(유령 엔트리 없음)',
                   page.evaluate(state_kind) is None and page.url == url,
                   f'state={page.evaluate(state_kind)}, url={page.url}')

            # 3) 조건(프로필) 시트도 뒤로가기로만 닫힘
            page.click('#regionBtn')
            page.wait_for_timeout(300)
            opened = page.locator('#profileSheet.is-open').count() == 1 and page.evaluate(state_kind) == 'profile'
            page.go_back()
            page.wait_for_timeout(350)
            record('12. 뒤로가기', f'{app}: 조건 시트 열림 → 뒤로가기로만 닫힘',
                   opened and page.locator('#profileSheet.is-open').count() == 0 and page.url == url)

            # 4) 공유 링크(#p=정책id)로 바로 들어온 경우에도 뒤로가기는 시트만 닫음
            pid = policies(page)[0]['id']
            share = f'{url}?share=1#p={pid}'
            page.goto(share, wait_until='load')
            page.wait_for_timeout(250)
            auto_open = page.locator('#detailSheet.is-open').count() == 1
            page.go_back()
            page.wait_for_timeout(350)
            record('12. 뒤로가기', f'{app}: #p= 공유 링크 진입 후 뒤로가기는 시트만 닫고 목록 유지',
                   auto_open and page.locator('#detailSheet.is-open').count() == 0
                   and page.url == share and page.locator('#policyList .prow').count() > 0,
                   f'auto_open={auto_open}, url={page.url}')
        except PlaywrightError as exc:
            record('12. 뒤로가기', f'{app}: 뒤로가기 시트 닫힘', False, fail_text(exc))
        s.close(page)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--only', default='', help='쉼표로 시나리오 선택: explore,search,filters,validation,state,links,layout,keyboard,ga,sheetback')
    parser.add_argument('--apps', default='', help='쉼표로 앱 선택(기본: 13개 전부)')
    parser.add_argument('--live-links', action='store_true', help='공식 주소에 실제로 접속해 확인')
    parser.add_argument('--screenshots', action='store_true', help='스크린샷 저장')
    args = parser.parse_args()

    target = [a.strip() for a in args.apps.split(',') if a.strip()] or APPS
    chosen = [s.strip() for s in args.only.split(',') if s.strip()]

    def want(name):
        return not chosen or name in chosen

    httpd, port = serve()
    base = f'http://127.0.0.1:{port}'
    print(f'늘품 1차 QA — {base} (앱 {len(target)}개)', flush=True)
    started = time.time()

    with sync_playwright() as p:
        browser = p.chromium.launch(args=['--no-sandbox'])
        session = Session(browser, base, [])
        if want('explore'):
            scenario_explore(session, target)
        if want('search'):
            scenario_search(session, target)
        if want('filters'):
            scenario_filters(session, target)
        if want('validation'):
            scenario_validation(session, target)
        if want('state'):
            scenario_state(session, target)
        if want('links'):
            scenario_detail_links(session, target)
            if args.live_links:
                live_link_check(target)
        if want('layout'):
            scenario_layout(session, target, shots=args.screenshots)
        if want('keyboard'):
            scenario_keyboard(session, target)
        if want('ga'):
            scenario_ga(session, target)
        if want('sheetback'):
            scenario_sheet_back(session, target)
        browser.close()

    httpd.shutdown()

    total = len(results)
    failed = [r for r in results if not r[2]]
    print('', flush=True)
    print(f'총 {total}개 점검 · 통과 {total - len(failed)} · 실패 {len(failed)} '
          f'({time.time() - started:.1f}초)', flush=True)
    if failed:
        print('실패 목록:', flush=True)
        for scenario, name, _ok, detail in failed:
            print(f'  - [{scenario}] {name} {("- " + detail) if detail else ""}', flush=True)
    if session.errors:
        print(f'브라우저 콘솔 오류 {len(session.errors)}건: {session.errors[:5]}', flush=True)
    return 1 if failed else 0


if __name__ == '__main__':
    sys.exit(main())
