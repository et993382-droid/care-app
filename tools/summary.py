#!/usr/bin/env python3
"""늘품 데이터 감사 요약 — 헤드리스 Chrome으로 window.NEULPUM_APP 을 읽어 문제만 출력한다."""
import json
import os
import sys

from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
APPS = ["urijip", "nara", "ilteo", "baeum", "cheongchun", "donghaeng"]
sys.path.insert(0, os.path.join(ROOT, "tools"))
from audit import JS_AUDIT  # noqa: E402

KEYS = ["dup", "badStage", "badCheckStage", "badRefs", "notInChecklist", "noUrl", "badUrl"]


def main(apps):
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        for app in apps:
            page = browser.new_page(viewport={"width": 430, "height": 932})
            errors = []
            page.on("console", lambda m, e=errors: e.append("[%s] %s" % (m.type, m.text)) if m.type in ("error",) else None)
            page.on("pageerror", lambda e, errs=errors: errs.append("[pageerror] %s" % e))
            page.goto("file://" + os.path.join(ROOT, app, "index.html"))
            page.wait_for_timeout(300)
            info = page.evaluate(JS_AUDIT)
            print("== %s (%s) 정책 %s · 체크 %s개/%s · seriesNo %s" % (
                app, info["app"], info["policyCount"], info["checklists"], info["checklistItems"], info["seriesNo"]))
            print("   regions: " + ", ".join(info["regions"]))
            print("   fields: " + ", ".join(info["fields"]) + " | regionOptions: " + str(info["regionOptions"]))
            print("   quarters: " + ", ".join(info["quarters"]))
            print("   regionOnly: " + str(info["regionOnly"]))
            for k in KEYS:
                if info[k]:
                    print("   %s: %s" % (k, json.dumps(info[k], ensure_ascii=False)))
            if info["localOverrideKeys"]:
                print("   localOverrides: " + "; ".join(info["localOverrideKeys"][:4]) + (" … %d개" % len(info["localOverrideKeys"])))
            if errors:
                print("   console errors: " + json.dumps(errors, ensure_ascii=False))
            page.close()
        browser.close()


if __name__ == "__main__":
    main(sys.argv[1:] or APPS)
