#!/usr/bin/env python3
"""모바일 상세 시트 하단 버튼이 안드로이드 3버튼 내비게이션 바에 가리지 않는지 확인합니다.

13개 앱에서 목록 첫 항목을 눌러 상세 시트를 열고, `.sheet__foot` 의 아래 여백과
`담기`·`공식 페이지…` 버튼의 실제 위치(px)를 잽니다.

    python3 qa/tools/check_mobile_safe_area.py            # 390×844 (E2E 와 같은 뷰포트)
    python3 qa/tools/check_mobile_safe_area.py --shots    # 수정 후 스크린샷 저장
    python3 qa/tools/check_mobile_safe_area.py --device   # 360×780 · 내비바 48px 합성 컷
    python3 qa/tools/check_mobile_safe_area.py --before   # 수정 전 CSS 를 흉내 낸 비교 컷

기본 뷰포트에는 시스템 내비바가 없으므로, `--device` 는 사용자 스크린샷에서 잰
내비바 띠(48 CSS px)를 화면 아래에 반투명으로 합성해 실제 가림 여부를 눈으로 봅니다.
스크린샷은 `qa-screenshots/` 에 남습니다(저장소 git 제외).
"""
import argparse
import socket
import sys
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
SHOTS = ROOT / 'qa-screenshots'
APPS = ['bomul', 'aga', 'baeum', 'cheongchun', 'geongang', 'hyo', 'ilteo',
        'nara', 'saegil', 'sajangnim', 'urijip', 'ai', 'donghaeng']
SIZES = {'mobile': (390, 844, 1), 'device': (360, 780, 2.625)}
NAV_BARS = {'mobile': 0, 'device': 48}   # 가정한 내비바 높이(CSS px)
MIN_FOOT_PAD = 56
MIN_TAB_PAD = 56

# 수정 전 상태를 눈으로 비교하기 위한 값(원래 styles.css 값 그대로)
BEFORE_CSS = """
  .sheet__panel { max-height: 90vh !important; }
  .sheet__foot { padding-bottom: calc(14px + env(safe-area-inset-bottom)) !important; }
  .tabbar { padding-bottom: env(safe-area-inset-bottom) !important; }
"""


class Quiet(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def log_message(self, *args):
        pass


def serve():
    with socket.socket() as sock:
        sock.bind(('127.0.0.1', 0))
        port = sock.getsockname()[1]
    httpd = ThreadingHTTPServer(('127.0.0.1', port), Quiet)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd, port


MEASURE = """() => {
  const px = (v) => Math.round(parseFloat(v) * 10) / 10;
  const box = (el) => { const b = el.getBoundingClientRect();
                        return {top: px(b.top), bottom: px(b.bottom), height: px(b.height)}; };
  const foot = document.querySelector('#detailSheet .sheet__foot');
  const body = document.querySelector('#detailSheet .sheet__body');
  const tabbar = document.querySelector('.tabbar');
  return {
    innerHeight: innerHeight,
    body: box(body),
    foot: box(foot),
    cta: box(document.querySelector('#detailCta')),
    footPadBottom: px(getComputedStyle(foot).paddingBottom),
    tabPadBottom: px(getComputedStyle(tabbar).paddingBottom),
  };
}"""


def add_nav_bar(path, nav_css, dsf, label):
    """화면 아래에 내비바 띠를 반투명으로 얹어 실제 가림을 눈으로 확인합니다."""
    img = Image.open(path).convert('RGB')
    h = round(nav_css * dsf)
    band = Image.new('RGBA', (img.width, h), (110, 110, 110, 150))
    under = img.crop((0, img.height - h, img.width, img.height)).convert('RGBA')
    img.paste(Image.alpha_composite(under, band).convert('RGB'), (0, img.height - h))
    ImageDraw.Draw(img).text((14, img.height - h + 8), label, fill=(255, 255, 255))
    img.save(path)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--shots', action='store_true')
    parser.add_argument('--device', action='store_true')
    parser.add_argument('--before', action='store_true')
    parser.add_argument('--apps', default='')
    args = parser.parse_args()

    target = [a.strip() for a in args.apps.split(',') if a.strip()] or APPS
    mode = 'device' if args.device else 'mobile'
    width, height, dsf = SIZES[mode]
    nav = NAV_BARS[mode]
    suffix = '-before' if args.before else '-fixed'
    min_foot = 14 if args.before else MIN_FOOT_PAD
    min_tab = 0 if args.before else MIN_TAB_PAD

    httpd, port = serve()
    base = f'http://127.0.0.1:{port}'
    print(f'모바일 하단 여백 확인 — {base} · {width}×{height} · 내비바 {nav}px 가정', flush=True)
    if args.shots:
        SHOTS.mkdir(exist_ok=True)

    failed = []
    with sync_playwright() as p:
        browser = p.chromium.launch(args=['--no-sandbox'])
        ctx = browser.new_context(viewport={'width': width, 'height': height},
                                  device_scale_factor=dsf, locale='ko-KR',
                                  is_mobile=True, has_touch=True)
        page = ctx.new_page()
        for app in target:
            page.goto(f'{base}/{app}/index.html', wait_until='load')
            page.wait_for_timeout(220)
            page.locator('#policyList .prow__main').first.click()
            page.wait_for_timeout(420)
            if args.before:
                page.add_style_tag(content=BEFORE_CSS)
                page.wait_for_timeout(120)
            m = page.evaluate(MEASURE)
            cta_gap = height - m['cta']['bottom']       # 버튼 아래 실제 여백
            clear = cta_gap - nav                        # 내비바 위로 남는 여백
            ok_pad = m['footPadBottom'] >= min_foot - 0.5
            ok_cta = m['cta']['bottom'] <= height - nav + 0.5
            ok_body = m['body']['height'] > 40
            ok_tab = m['tabPadBottom'] >= min_tab - 0.5
            ok = ok_pad and ok_cta and ok_body and ok_tab
            print(f"  [{'PASS' if ok else 'FAIL'}] {app:11} foot_pad={m['footPadBottom']:5}px "
                  f"cta_bottom={m['cta']['bottom']:6}px gap={cta_gap:5}px "
                  f"nav_margin={clear:+6}px body_h={m['body']['height']:6}px "
                  f"tab_pad={m['tabPadBottom']:4}px", flush=True)
            if not ok:
                failed.append(app)
            if args.shots and app == 'bomul':
                cta_text = page.inner_text('#detailCta').strip()
                tag = '-device360' if mode == 'device' else ''
                shot = SHOTS / f'bomul-mobile-detail{suffix}{tag}.png'
                page.screenshot(path=str(shot))
                print(f'    · 스크린샷: {shot} (버튼 "{cta_text}" 아래 {cta_gap:.0f}px)', flush=True)
                if nav:
                    add_nav_bar(shot, nav, dsf, f'안드로이드 3버튼 내비바 {nav}px 가정')
            page.keyboard.press('Escape')
            page.wait_for_timeout(160)
        browser.close()
    httpd.shutdown()

    label = '수정 전' if args.before else '수정 후'
    print('', flush=True)
    print(f'{label} · {width}×{height}: {len(target) - len(failed)}/{len(target)} 통과'
          + (f' · 실패 {failed}' if failed else ''), flush=True)
    return 1 if failed else 0


if __name__ == '__main__':
    sys.exit(main())
