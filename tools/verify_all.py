#!/usr/bin/env python3
"""전체 검증 — 6개 앱을 헤드리스 Chrome으로 열어
  1) 콘솔/페이지 에러 0
  2) 모든 지역 선택지로 바꿔 가며 목록·히어로 숫자·지역 버튼 확인
  3) 화면에 'undefined'/'NaN'/'null' 이 새지 않는지 확인
  4) 홈·안내 화면 스크린샷 저장
"""
import json
import os
import sys

from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
APPS = ["urijip", "nara", "ilteo", "baeum", "cheongchun", "donghaeng"]
UI = {
    "urijip": ("#regionBtn", "#fld-region"),
    "nara": ("#regionBtn", "#fld-region"),
    "ilteo": ("#regionBtn", "#fld-region"),
    "baeum": ("#regionBtn", "#regionSelect"),
    "cheongchun": ("#regionBtn", "#regionSelect"),
    "donghaeng": ("#regionBtn", "#regionSelect"),
}
LEAK = ("undefined", "NaN", "null", "[object Object]")


def text_of(page, sel):
    el = page.query_selector(sel)
    return el.inner_text().strip() if el else ""


def main(apps):
    problems = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        for app in apps:
            page = browser.new_page(viewport={"width": 430, "height": 932})
            errs = []
            page.on("console", lambda m, e=errs: e.append("[console] %s" % m.text) if m.type == "error" else None)
            page.on("pageerror", lambda ex, e=errs: e.append("[pageerror] %s" % ex))
            page.goto("file://" + os.path.join(ROOT, app, "index.html"))
            page.wait_for_timeout(350)
            open_btn, select_sel = UI[app]
            options = page.eval_on_selector_all(select_sel + " option", "els => els.map(e => e.value)")
            seen = []
            for value in options:
                page.click(open_btn)
                page.wait_for_timeout(100)
                page.select_option(select_sel, value)
                page.click("#applyProfile")
                page.wait_for_timeout(220)
                snap = page.evaluate(
                    """() => ({
                        btn: (document.querySelector('#regionBtnText')||{}).textContent,
                        count: (document.querySelector('#listCount')||{}).textContent,
                        rows: document.querySelectorAll('#policyList .prow').length,
                        hero: (document.querySelector('#heroMoneyValue')||{}).textContent || '',
                        body: document.body.innerText
                    })"""
                )
                seen.append((value, snap["btn"], snap["count"], snap["rows"], snap["hero"]))
                if snap["rows"] == 0:
                    problems.append("%s/%s 목록 0건" % (app, value))
                for bad in LEAK:
                    if bad in snap["body"]:
                        problems.append("%s/%s 화면에 '%s' 노출" % (app, value, bad))
                if not snap["btn"] or not snap["count"]:
                    problems.append("%s/%s 지역 버튼·건수 비어 있음" % (app, value))
            # 화면별 렌더
            for tab in ("home", "checklist", "saved", "guide"):
                page.click('.tab[data-tab="%s"]' % tab)
                page.wait_for_timeout(220)
                if len(text_of(page, "#view-" + tab)) < 5:
                    problems.append("%s/%s 탭이 비어 있음" % (app, tab))
            page.click('.tab[data-tab="home"]')
            page.wait_for_timeout(200)
            page.screenshot(path=os.path.join(ROOT, "tools", "final-%s.png" % app))
            page.click('.tab[data-tab="guide"]')
            page.wait_for_timeout(300)
            page.screenshot(path=os.path.join(ROOT, "tools", "final-%s-guide.png" % app))
            print("== %s · 지역 %d개 · 에러 %s" % (app, len(options), errs if errs else "없음"))
            for row in seen:
                print("   %-16s btn=%-10s %-6s rows=%-3s hero=%s" % row)
            if errs:
                problems.extend("%s: %s" % (app, e) for e in errs)
            page.close()
        browser.close()
    print("\n문제:", json.dumps(problems, ensure_ascii=False, indent=1) if problems else "없음")
    return problems


if __name__ == "__main__":
    main(sys.argv[1:] or APPS)
