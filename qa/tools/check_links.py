#!/usr/bin/env python3
"""늘품 공식 신청 링크 살아 있는지 확인 (QA-002).

remote-data/{app}.json 의 officialUrl·links[].url 을 모아 실제로 접속해 봅니다.
결과는 qa-screenshots/link-check.json 에 쌓이고, 다시 실행하면 이미 확인한 주소는 건너뜁니다.
정부 사이트는 봇을 막는 경우가 많아 401/403/405/429·시간 초과는 '확인 필요'로,
404/410 은 '깨진 링크'로 구분합니다.

    python3 qa/tools/check_links.py              # 이어서 확인
    python3 qa/tools/check_links.py --reset      # 처음부터
"""
import argparse
import json
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT_DIR = ROOT / 'qa-screenshots'
OUT = OUT_DIR / 'link-check.json'
TIMEOUT = 8
WORKERS = 8


def collect():
    urls = {}
    for path in sorted((ROOT / 'remote-data').glob('*.json')):
        if path.name == 'manifest.json':
            continue
        data = json.loads(path.read_text())
        for policy in data.get('policies', []):
            links = [{'url': policy.get('officialUrl'), 'label': policy.get('urlLabel') or '공식 안내'}]
            links += policy.get('links') or []
            for link in links:
                url = (link or {}).get('url')
                if url and url.startswith('http'):
                    urls.setdefault(url, []).append(f"{data['app']}/{policy['id']}")
    return urls


def idna_url(url):
    """한글 도메인(예: 디지털배움터.kr)을 punycode 로 바꿔 요청합니다."""
    import urllib.parse
    parts = urllib.parse.urlsplit(url)
    try:
        host = parts.hostname.encode('idna').decode('ascii')
    except Exception:  # noqa: BLE001
        host = parts.hostname
    netloc = host + (f':{parts.port}' if parts.port else '')
    return urllib.parse.urlunsplit((parts.scheme, netloc, parts.path, parts.query, parts.fragment))


def probe(url):
    url = idna_url(url)
    for method in ('GET',):
        req = urllib.request.Request(url, method=method, headers={
            'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) '
                          'Chrome/131.0 Safari/537.36 NeulpumQA/1.0',
            'Accept': 'text/html,application/xhtml+xml,*/*;q=0.8',
            'Accept-Language': 'ko-KR,ko;q=0.9',
        })
        try:
            with urllib.request.urlopen(req, timeout=TIMEOUT) as res:
                return res.status, res.geturl()
        except urllib.error.HTTPError as exc:
            return exc.code, ''
        except Exception as exc:  # noqa: BLE001 - 네트워크 예외 전부 기록
            return 0, f'{type(exc).__name__}: {exc}'[:120]
    return 0, 'no-attempt'


def load():
    if OUT.exists():
        return json.loads(OUT.read_text())
    return {'checked': {}, 'generatedAt': None}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--reset', action='store_true')
    parser.add_argument('--limit', type=int, default=0)
    args = parser.parse_args()

    OUT_DIR.mkdir(exist_ok=True)
    state = {'checked': {}} if args.reset else load()
    urls = collect()
    todo = [u for u in urls if u not in state['checked']]
    if args.limit:
        todo = todo[:args.limit]
    print(f'공식 링크 {len(urls)}개 중 {len(todo)}개 확인 시작', flush=True)

    from datetime import datetime
    with ThreadPoolExecutor(max_workers=WORKERS) as pool:
        for i, (url, (status, note)) in enumerate(zip(todo, pool.map(probe, todo)), 1):
            state['checked'][url] = {'status': status, 'note': note, 'policies': urls[url]}
            if i % 10 == 0:
                state['generatedAt'] = datetime.now().isoformat(timespec='seconds')
                OUT.write_text(json.dumps(state, ensure_ascii=False, indent=2))
                print(f'  ... {i}/{len(todo)}', flush=True)

    state['generatedAt'] = datetime.now().isoformat(timespec='seconds')
    OUT.write_text(json.dumps(state, ensure_ascii=False, indent=2))

    ok = [u for u, v in state['checked'].items() if v['status'] and v['status'] < 400]
    dead = [(u, v) for u, v in state['checked'].items() if v['status'] in (404, 410)]
    blocked = [(u, v) for u, v in state['checked'].items() if not v['status'] or v['status'] >= 400]
    print(f'확인 {len(state["checked"])}/{len(urls)} · 정상 {len(ok)} · 깨짐(404/410) {len(dead)} · 접속차단/시간초과 {len(blocked)}', flush=True)
    for url, v in dead[:10]:
        print('  깨짐:', url, v['status'], v['policies'], flush=True)
    for url, v in blocked[:6]:
        print('  차단/오류:', url, v['status'], (v['note'] or '')[:50], flush=True)
    print(f'결과 파일: {OUT}', flush=True)


if __name__ == '__main__':
    main()
