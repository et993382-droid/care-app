#!/usr/bin/env python3
"""qa/tools/policy_meta.json 의 supportType·status 를 각 앱 data/policies.js 에 넣습니다.

- 이미 값이 있으면 건너뜁니다(여러 번 실행해도 안전).
- 기존 파일의 따옴표 스타일(`id: 'x'` 또는 `"id": "x"`)과 들여쓰기를 그대로 따릅니다.
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
META = json.loads(Path(__file__).with_name('policy_meta.json').read_text())

FIELDS = ('supportType', 'status')


def insert_fields(text, pid, values):
    pattern = re.compile(
        r'^(?P<indent>[ \t]*)(?P<q>["\']?)id(?P=q)\s*:\s*(?P<vq>["\'])' + re.escape(pid) + r'(?P=vq)\s*,?[ \t]*$',
        re.MULTILINE,
    )
    match = pattern.search(text)
    if not match:
        return text, False
    indent = match.group('indent')
    q = match.group('q') or ''
    vq = match.group('vq')
    lines = []
    for field in FIELDS:
        if re.search(r'^[ \t]*["\']?' + field + r'["\']?\s*:', text[match.end():match.end() + 200], re.MULTILINE):
            continue
        lines.append(f"{indent}{q}{field}{q}: {vq}{values[field]}{vq},")
    if not lines:
        return text, False
    end = match.end()
    return text[:end] + '\n' + '\n'.join(lines) + text[end:], True


def main():
    total = 0
    for app, policies in META.items():
        path = ROOT / app / 'data' / 'policies.js'
        text = path.read_text()
        changed = 0
        for pid, values in policies.items():
            text, ok = insert_fields(text, pid, values)
            if ok:
                changed += 1
        if changed:
            path.write_text(text)
        print(f'{app:11} {changed:3}건 반영')
        total += changed
    print('합계', total)


if __name__ == '__main__':
    main()
