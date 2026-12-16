#!/usr/bin/env python3
"""늘품 데이터 감사 — 헤드리스 Chrome으로 각 앱을 열어 window.NEULPUM_APP 을 읽어 검사한다.

사용: python3 tools/audit.py [앱이름 ...]
"""
import json
import os
import sys
from urllib.parse import quote

from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
APPS = ["urijip", "nara", "ilteo", "baeum", "cheongchun", "donghaeng"]

JS_AUDIT = r"""
() => {
  const D = window.NEULPUM_APP || {};
  const M = D.META || {};
  const P = D.POLICIES || [];
  const C = D.CHECKLISTS || {};
  const Q = D.QUARTERS || [];
  const ids = new Set(P.map(p => p.id));
  const stageIds = new Set((M.stages || []).map(s => s.id));
  const items = [];
  Object.keys(C).forEach(k => (C[k] || []).forEach(it => items.push(Object.assign({_month: k}, it))));
  const badStage = [];
  P.forEach(p => (p.stages || []).forEach(s => { if (!stageIds.has(s)) badStage.push(p.id + ':' + s); }));
  const badCheckStage = [];
  items.forEach(it => (it.stages || []).forEach(s => { if (!stageIds.has(s)) badCheckStage.push(it.id + ':' + s); }));
  const badRefs = [];
  items.forEach(it => (it.policyIds || []).forEach(id => { if (!ids.has(id)) badRefs.push(it.id + '->' + id); }));
  (M.deadlines || []).forEach(d => { if (d.policyId && !ids.has(d.policyId)) badRefs.push('deadline->' + d.policyId); });
  (M.rules || []).forEach(r => { if (r.policyId && !ids.has(r.policyId)) badRefs.push('rule->' + r.policyId); });
  Q.forEach(q => (q.updates || []).forEach(u => (u.policyIds || []).forEach(id => { if (!ids.has(id)) badRefs.push('quarter ' + q.quarter + '->' + id); })));
  const inChecklist = new Set();
  items.forEach(it => (it.policyIds || []).forEach(id => inChecklist.add(id)));
  const notInChecklist = P.filter(p => !inChecklist.has(p.id)).map(p => p.id);
  const dup = P.map(p => p.id).filter((v, i, s) => s.indexOf(v) !== i);
  const noUrl = P.filter(p => !p.officialUrl).map(p => p.id);
  const badUrl = P.filter(p => p.officialUrl && !/^https:\/\/[\w.-]+/.test(p.officialUrl)).map(p => p.id + ' ' + p.officialUrl);
  const urls = {};
  P.forEach(p => { if (p.officialUrl) urls[p.id] = p.officialUrl; });
  const regionOnly = P.filter(p => p.regionOnly || p.regionScope).map(p => p.id + ':' + (p.regionOnly || p.regionScope));
  return {
    app: M.appName, appKey: M.appKey, seriesNo: M.seriesNo == null ? null : M.seriesNo,
    policyCount: P.length,
    regions: (M.regions || []).map(r => r.id + '=' + r.label + (r.short && r.short !== r.label ? '/' + r.short : '') + (r.scope ? '[' + r.scope + ']' : '') + (r.group ? '[' + r.group + ']' : '')),
    regionOptions: ((M.config || {}).regionOptions ? (M.config.regionOptions() || []).map(r => r.id) : null),
    fields: ((M.config || {}).fields || []).map(f => f.key + '=' + JSON.stringify(f.def)),
    quarters: Q.map(q => q.quarter + (q.label ? ':' + q.label : ':[no-label]') + ':' + q.status),
    checklists: Object.keys(C).length, checklistItems: items.length,
    dup, badStage, badCheckStage, badRefs, notInChecklist, noUrl, badUrl, regionOnly, urls,
    localOverrideKeys: P.filter(p => p.localOverrides).map(p => p.id + ':' + Object.keys(p.localOverrides).join(',')),
    configLocal: typeof (M.config || {}).local === 'function'
  };
}
"""


def run(apps):
    out = {}
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        for app in apps:
            page = browser.new_page(viewport={"width": 430, "height": 932})
            errors = []
            page.on("console", lambda m, e=errors: e.append(f"[{m.type}] {m.text}") if m.type in ("error", "warning") else None)
            page.on("pageerror", lambda e, errs=errors: errs.append(f"[pageerror] {e}"))
            url = "file://" + os.path.join(ROOT, app, "index.html")
            page.goto(url)
            page.wait_for_timeout(400)
            info = page.evaluate(JS_AUDIT)
            info["console"] = errors
            out[app] = info
            page.close()
        browser.close()
    return out


if __name__ == "__main__":
    apps = sys.argv[1:] or APPS
    res = run(apps)
    print(json.dumps(res, ensure_ascii=False, indent=1))
