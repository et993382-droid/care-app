#!/usr/bin/env python3
"""늘품 13개 앱 — SEO 정적 프리렌더링·메타 점검 (실제 Chromium)

확인하는 것
  1) JS 를 끈 상태(=검색로봇이 보는 원시 HTML)에서도 각 앱의 모든 정책명·금액이 들어 있다.
  2) JS 를 켠 브라우저에서는 정적 블록이 사라지고(#policyList 안 .seo-prerender 0개)
     기존 인터랙티브 목록(.prow)만 정책 수만큼 남는다 → 중복 렌더링 없음.
  3) 콘솔 에러 0건, 모바일(390)·PC(1440) 가로 스크롤 없음.
  4) title·meta description·canonical·og:type/title/description/url/image·twitter:card.
  5) sitemap.xml(14 URL)·robots.txt.

준비
    pip install playwright && playwright install chromium
    (공유 라이브러리가 없는 환경) export LD_LIBRARY_PATH=<libs> PLAYWRIGHT_BROWSERS_PATH=<browsers>

실행
    python3 qa/tools/check_seo.py
    python3 qa/tools/check_seo.py --screenshots   # qa-screenshots/seo-*.png 저장
"""
import argparse
import json
import re
import socket
import sys
import threading
import urllib.request
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
SHOTS = ROOT / 'qa-screenshots'
BASE_URL = 'https://d172syiy7pnzc5.cloudfront.net'
APPS = ['bomul', 'aga', 'ai', 'hyo', 'geongang', 'saegil', 'sajangnim',
        'urijip', 'nara', 'ilteo', 'baeum', 'cheongchun', 'donghaeng']

results = []


def record(name, ok, detail=''):
    results.append((name, ok, detail))
    print(f'  [{"PASS" if ok else "FAIL"}] {name}' + (f' — {detail}' if detail and not ok else ''))


class QuietHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def log_message(self, *args):
        pass


def serve():
    with socket.socket() as sock:
        sock.bind(('127.0.0.1', 0))
        port = sock.getsockname()[1]
    httpd = ThreadingHTTPServer(('127.0.0.1', port), QuietHandler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd, port


def dump_policies(browser, base):
    """앱이 실제로 쓰는 POLICIES 를 브라우저에서 그대로 받아 온다(이름·금액만)."""
    ctx = browser.new_context()
    page = ctx.new_page()
    out = {}
    for app in APPS:
        page.goto(f'{base}/{app}/index.html', wait_until='load')
        out[app] = page.evaluate("""() => {
            const g = globalThis.NEULPUM_BOMUL || globalThis.NEULPUM_APP || globalThis.NEULPUM || {};
            return (g.POLICIES || []).map(p => ({
                name: p.name,
                highlights: p.highlights || [],
                amount: typeof p.amount === 'string' ? p.amount : null
            }));
        }""")
    ctx.close()
    return out


def keywords(policies):
    """프리렌더 HTML 에 반드시 있어야 하는 문자열(정책명)과 금액 조각."""
    names = [p['name'] for p in policies]
    amounts = []
    for p in policies:
        hl = p.get('highlights') or []
        if hl:
            amounts.append(str(hl[0]).strip())
        elif isinstance(p.get('amount'), str):
            amounts.append(p['amount'].split('·')[0].strip())
    return names, amounts


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--screenshots', action='store_true')
    args = ap.parse_args()

    httpd, port = serve()
    base = f'http://127.0.0.1:{port}'
    if args.screenshots:
        SHOTS.mkdir(exist_ok=True)

    with sync_playwright() as p:
        browser = p.chromium.launch(args=['--no-sandbox'])
        POLICIES = dump_policies(browser, base)

        # ── 1) JS 끈 상태: 검색로봇이 읽는 원시 HTML ────────────────────
        print('\n[1] JS 없이 — 원시 HTML 에 정책명·금액이 들어 있는가')
        nojs = browser.new_context(java_script_enabled=False, viewport={'width': 1280, 'height': 900})
        for app in APPS:
            policies = POLICIES[app]
            names, amounts = keywords(policies)
            page = nojs.new_page()
            page.goto(f'{base}/{app}/index.html', wait_until='domcontentloaded')
            html = page.content()
            body_text = page.inner_text('body')
            items = page.locator('.seo-prerender__item').count()
            missing_names = [n for n in names if n not in body_text]
            flat = re.sub(r'[\s()\[\]]', '', body_text)
            missing_amounts = [a for a in amounts if re.sub(r'[\s()\[\]]', '', a) not in flat]
            record(f'{app}: 정적 항목 {len(policies)}개', items == len(policies), f'{items}개')
            record(f'{app}: 정책명 전부 노출', not missing_names, ', '.join(missing_names[:3]))
            record(f'{app}: 금액 키워드 노출', not missing_amounts, ', '.join(missing_amounts[:3]))
            if args.screenshots:
                page.screenshot(path=str(SHOTS / f'seo-nojs-{app}.png'), full_page=False)
            page.close()

        # 루트 포털: 13종 시리즈명·링크가 정적 HTML 에 있는가
        page = nojs.new_page()
        page.goto(f'{base}/index.html', wait_until='domcontentloaded')
        text = page.inner_text('body')
        links = page.eval_on_selector_all('a[href]', 'els => els.map(e => e.getAttribute("href"))')
        record('portal: 13종 시리즈 링크', all(f'./{a}/index.html' in links for a in APPS))
        record('portal: 13종 시리즈명 노출',
               all(n in text for n in ['늘품보물', '늘품아가', '늘품아이', '늘품효', '늘품건강', '늘품새길',
                                       '늘품사장님', '늘품우리집', '늘품나라', '늘품일터', '늘품배움',
                                       '늘품청춘', '늘품동행']))
        page.close()
        nojs.close()

        # ── 2) JS 켠 상태: 중복 없음·콘솔 에러 0·레이아웃 ───────────────
        for size, dims in (('mobile', (390, 844)), ('pc', (1440, 900))):
            print(f'\n[2-{size}] JS 실행 후 — 중복 렌더링·콘솔 에러·가로 스크롤')
            ctx = browser.new_context(viewport={'width': dims[0], 'height': dims[1]})
            for app in APPS:
                policies = POLICIES[app]
                errors = []
                page = ctx.new_page()
                page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
                page.on('pageerror', lambda e: errors.append(str(e)))
                page.goto(f'{base}/{app}/index.html', wait_until='load')
                page.wait_for_timeout(350)
                prow = page.locator('#policyList .prow').count()
                shown = page.evaluate('''() => {
                  const el = document.querySelector('#listCount');
                  const m = el && el.textContent.match(/(\\d+)/);
                  return m ? Number(m[1]) : null;
                }''')
                static_left = page.locator('.seo-prerender').count()
                overflow = page.evaluate(
                    '() => document.documentElement.scrollWidth - document.documentElement.clientWidth')
                record(f'{app}/{size}: 인터랙티브 항목 {shown}건', prow == shown and prow > 0, f'.prow {prow}개')
                record(f'{app}/{size}: 정적 블록 제거(중복 없음)', static_left == 0, f'{static_left}개 남음')
                record(f'{app}/{size}: 콘솔 에러 0', not errors, '; '.join(errors[:2]))
                record(f'{app}/{size}: 가로 스크롤 없음', overflow <= 0, f'{overflow}px')
                if args.screenshots and size == 'mobile':
                    page.screenshot(path=str(SHOTS / f'seo-{app}-{size}.png'))
                page.close()
            ctx.close()

        # ── 3) 메타 태그·사이트맵 ───────────────────────────────────────
        print('\n[3] title·description·canonical·OG·twitter')
        ctx = browser.new_context(viewport={'width': 1440, 'height': 900})
        for app in APPS:
            page = ctx.new_page()
            page.goto(f'{base}/{app}/index.html', wait_until='load')
            meta = page.evaluate('''() => {
              const g = (sel, attr) => {
                const el = document.querySelector(sel);
                return el ? el.getAttribute(attr) : null;
              };
              const all = (sel, attr) => [...document.querySelectorAll(sel)].map(e => e.getAttribute(attr));
              return {
                title: document.title,
                desc: g('meta[name="description"]', 'content'),
                canonical: g('link[rel="canonical"]', 'href'),
                ogType: g('meta[property="og:type"]', 'content'),
                ogTitle: g('meta[property="og:title"]', 'content'),
                ogDesc: g('meta[property="og:description"]', 'content'),
                ogUrl: g('meta[property="og:url"]', 'content'),
                ogImage: g('meta[property="og:image"]', 'content'),
                twitter: g('meta[name="twitter:card"]', 'content'),
                titles: all('title', 'outerHTML').length,
                descs: [...document.querySelectorAll('meta[name="description"]')].length,
                h1h2: [...document.querySelectorAll('h2, h3')].length
              };
            }''')
            url = f'{BASE_URL}/{app}/'
            record(f'{app}: title 있음', bool(meta['title']), '')
            record(f'{app}: meta description 60자 이상', bool(meta['desc']) and len(meta['desc']) >= 60,
                   f"{len(meta['desc'] or '')}자")
            record(f'{app}: canonical = {url}', meta['canonical'] == url, str(meta['canonical']))
            record(f'{app}: OG 5종( type·title·description·url·image )',
                   all(meta[k] for k in ('ogType', 'ogTitle', 'ogDesc', 'ogUrl', 'ogImage')), '')
            record(f'{app}: og:image = og-image.jpg',
                   (meta['ogImage'] or '').endswith('/og-image.jpg'), str(meta['ogImage']))
            record(f'{app}: twitter:card', meta['twitter'] == 'summary_large_image', '')
            record(f'{app}: title·description 중복 없음', meta['titles'] <= 1 and meta['descs'] <= 1, '')
            page.close()
        ctx.close()

        print('\n[4] sitemap.xml · robots.txt')
        with urllib.request.urlopen(f'{base}/sitemap.xml') as r:
            sitemap = r.read().decode('utf-8')
        with urllib.request.urlopen(f'{base}/robots.txt') as r:
            robots = r.read().decode('utf-8')
        locs = re.findall(r'<loc>([^<]+)</loc>', sitemap)
        record('sitemap: 14개 URL', len(locs) == 14, f'{len(locs)}개')
        record('sitemap: 포털 + 13앱', locs[0] == f'{BASE_URL}/' and
               all(f'{BASE_URL}/{a}/' in locs for a in APPS))
        record('sitemap: lastmod 2026-12-16', '<lastmod>2026-12-16</lastmod>' in sitemap)
        record('robots: Allow / + Sitemap', 'User-agent: *' in robots and 'Allow: /' in robots
               and f'Sitemap: {BASE_URL}/sitemap.xml' in robots)

        browser.close()

    httpd.shutdown()
    ok = sum(1 for _, good, _ in results if good)
    bad = [(n, d) for n, good, d in results if not good]
    print(f'\n총 {len(results)}개 점검 · 통과 {ok} · 실패 {len(bad)}')
    for n, d in bad:
        print(f'  FAIL {n} {d}')
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
