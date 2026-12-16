#!/usr/bin/env python3
"""정책 데이터 최신성 점검 (QA-003).

과거 연도 표기, 검수 시점이 오래된 항목, 상태가 '확인 필요'·'모집 종료'인 항목을 모아 보여 줍니다.
'2025년' 표기가 모두 잘못은 아니므로(비교·기준일 설명 등), 사람이 한 줄씩 확인할 수 있게 맥락을 같이 보여 줍니다.

    python3 qa/tools/audit_freshness.py            # 요약
    python3 qa/tools/audit_freshness.py --context  # 2025 표기 문맥까지
"""
import argparse
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--context', action='store_true')
    args = parser.parse_args()

    manifest = json.loads((ROOT / 'remote-data' / 'manifest.json').read_text())
    print(f"기준 분기: {list(manifest['apps'].values())[0]['quarter']} · "
          f"마지막 검수 {list(manifest['apps'].values())[0]['reviewedAt']} · "
          f"다음 검수 {list(manifest['apps'].values())[0]['nextReviewAt']}")

    old, check, closed, estimated = [], [], [], []
    total = 0
    for path in sorted((ROOT / 'remote-data').glob('*.json')):
        if path.name == 'manifest.json':
            continue
        data = json.loads(path.read_text())
        app = data['app']
        for p in data['policies']:
            total += 1
            blob = json.dumps(p, ensure_ascii=False)
            if '2025' in blob:
                old.append((app, p))
            if p.get('status') in ('check', 'closed', 'upcoming'):
                (check if p['status'] != 'closed' else closed).append((app, p))
            if p.get('estimateAmount'):
                estimated.append((app, p))

    print(f'정책 {total}건 점검')
    print(f"- 2025년 표기: {len(old)}건 (전부 문맥 확인 필요)")
    print(f"- 모집 상태 '확인 필요/모집 예정': {len(check)}건")
    print(f"- 모집 종료: {len(closed)}건")
    print(f"- 추정 금액 표시: {len(estimated)}건")

    if args.context:
        for app, p in old:
            blob = json.dumps(p, ensure_ascii=False)
            snippets = []
            for m in re.finditer('2025', blob):
                snippets.append(blob[max(0, m.start() - 40):m.start() + 30].replace('', ''))
            print(f"\n[{app}/{p['id']}] {p['name']}")
            for s in snippets[:3]:
                print('   ...', s, '...')

    print('\n모집 종료·확인 필요 목록:')
    for app, p in closed + check:
        print(f"  {app:10} {p['id']:26} {p.get('status')}  {p.get('timing', '')[:46]}")


if __name__ == '__main__':
    main()
