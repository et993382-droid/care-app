#!/usr/bin/env python3
"""지역 변경 동작 검증 — 각 앱에서 사는 곳을 모든 선택지로 바꿔 가며 화면 상태를 확인한다.

사용: python3 tools/verify_regions.py [앱이름 ...]
"""
import json
import os
import sys

from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
APPS = ["urijip", "nara", "ilteo", "baeum", "cheongchun", "donghaeng"]

# 앱별 지역 선택 UI
REGION_UI = {
    "urijip": ("#regionBtn", "#fld-region", "#applyProfile"),
    "nara": ("#regionBtn", "#fld-region", "#applyProfile"),
    "ilteo": ("#regionBtn", "#fld-region", "#applyProfile"),
    "baeum": ("#regionBtn", "#regionSelect", "#applyProfile"),
    "cheongchun": ("#regionBtn", "#regionSelect", "#applyProfile"),
    "donghaeng": ("#regionBtn", "#regionSelect", "#applyProfile"),
}


def check(app):
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        page = browser.new_page(viewport={"width": 430, "height": 932})
        errors = []
        page.on("console", lambda m: errors.append("[%s] %s" % (m.type, m.text)) if m.type == "error" else None)
        page.on("pageerror", lambda e: errors.append("[pageerror] %s" % e))
        page.goto("file://" + os.path.join(ROOT, app, "index.html"))
        page.wait_for_timeout(300)
        open_btn, select_sel, apply_btn = REGION_UI[app]
        options = page.eval_on_selector_all(
            select_sel + " option", "els => els.map(e => [e.value, e.textContent.trim()])") if page.query_selector(select_sel) else []
        rows = []
        print("== %s: 선택지 %d개" % (app, len(options)))
        for value, label in options:
            page.click(open_btn)
            page.wait_for_timeout(120)
            page.select_option(select_sel, value)
            page.click(apply_btn)
            page.wait_for_timeout(260)
            state = page.evaluate(
                """() => ({
                    btn: (document.querySelector('#regionBtnText')||{}).textContent,
                    count: (document.querySelector('#listCount')||{}).textContent,
                    rows: Array.from(document.querySelectorAll('#policyList .prow__title')).map(e=>e.textContent),
                    heroCond: (document.querySelector('#heroCondition')||{}).textContent
                })"""
            )
            rows.append((value, label, state))
            print("  %-16s %-16s btn=%-12s 목록=%s" % (value, label, state["btn"], state["count"]))
        print("  콘솔 에러: %s" % (json.dumps(errors, ensure_ascii=False) if errors else "없음"))
        page.screenshot(path=os.path.join(ROOT, "tools", "shot-%s.png" % app), full_page=False)
        browser.close()
        return rows


if __name__ == "__main__":
    for a in (sys.argv[1:] or APPS):
        check(a)
