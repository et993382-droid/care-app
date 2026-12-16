#!/usr/bin/env python3
"""모바일 하단 시트·탭바가 안드로이드 3버튼 내비게이션 바에 가리는 문제를 고칩니다.

무엇을 바꾸나
  · .sheet__panel  max-height 90vh → 86vh / 86dvh (모바일 주소창·내비바 고려한 안전 높이)
  · .sheet__body   min-height: 0 (flex 스크롤 영역이 0px로 찌그러지지 않게)
  · .sheet__foot   모바일에서 padding-bottom: max(56px, calc(16px + env(safe-area-inset-bottom)))
  · .tabbar        모바일에서 padding-bottom: max(56px, env(safe-area-inset-bottom))

56px 인 이유: 사용자가 올린 스크린샷(945×2048)은 360×780 CSS · DPR 2 화면을 1.3125배
축소한 것이고, 화면 아래 내비게이션 바 띠는 126px ÷ 2.625 = 48 CSS px 입니다. 그 화면에서
env(safe-area-inset-bottom)는 0으로 보고되므로(브라우저가 시스템 바 뒤까지 그리는 경우),
고정 최소 여백이 48px을 넘어야 버튼이 가려지지 않습니다. 56px = 내비바 48px + 8px 여유.

`qa/tools/qa-theme.css`(공통 원본)와 13개 앱 `styles.css`에 같은 규칙을 넣습니다.
이미 반영된 파일은 건너뛰므로 여러 번 실행해도 결과가 같습니다.

    python3 qa/tools/patch_sheet_safe_area.py
"""
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
APPS = ['bomul', 'aga', 'baeum', 'cheongchun', 'geongang', 'hyo', 'ilteo',
        'nara', 'saegil', 'sajangnim', 'urijip', 'ai', 'donghaeng']

ANCHOR = '/* ── QA-007 넓은 화면: 목록(좌) + 상세(우) 2단 ─────────── */'

BASE_BLOCK = """/* ── 모바일 시트 높이·스크롤: 주소창·내비게이션 바 고려 ────────────────────
   86dvh 로 안전 높이를 잡고, 본문 스크롤 영역이 0px 로 찌그러지지 않게 합니다. */
.sheet__panel {
  max-height: 86vh;
  max-height: 86dvh;
}

.sheet__body {
  min-height: 0;
}

"""

MOBILE_BLOCK = """/* ── 모바일 하단 안전 영역: 안드로이드 3버튼 내비게이션 바 대응 ──────────────
   화면 아래 48 CSS px 를 내비바가 덮는데 env(safe-area-inset-bottom) 가 0 으로
   보고되는 브라우저(WebView·전체화면)가 있어, 고정 최소 여백 56px(내비바 48 + 8)을
   잡아 담기·공식 페이지 버튼과 탭바가 내비바 위에 오도록 합니다. */
@media (max-width: 767px) {
  .sheet__foot {
    padding-bottom: max(56px, calc(16px + env(safe-area-inset-bottom)));
  }

  .tabbar {
    padding-bottom: max(56px, env(safe-area-inset-bottom));
  }
}

"""

MARKER = '모바일 하단 안전 영역'


def patch_app(path):
    """앱 styles.css: 기본 규칙을 직접 고치고 모바일 블록을 넣습니다."""
    text = path.read_text(encoding='utf-8')
    if MARKER in text:
        return 'skip'

    if '  max-height: 90vh;\n' not in text:
        return 'error: max-height: 90vh 없음'
    text = text.replace('  max-height: 90vh;\n',
                        '  max-height: 86vh;\n  max-height: 86dvh;\n', 1)

    body_old = '.sheet__body {\n  flex: 1;\n  overflow-y: auto;'
    if body_old not in text:
        return 'error: .sheet__body 규칙 없음'
    text = text.replace(body_old, '.sheet__body {\n  flex: 1;\n  min-height: 0;\n  overflow-y: auto;', 1)

    if ANCHOR not in text:
        return 'error: QA-007 주석 없음'
    text = text.replace(ANCHOR, MOBILE_BLOCK + ANCHOR, 1)

    path.write_text(text, encoding='utf-8')
    return 'patched'


def patch_theme(path):
    """공통 테마(qa-theme.css): 기본 규칙이 없으므로 같은 규칙을 새로 넣습니다.

    #detailSheet .sheet__panel 처럼 id 선택자를 쓰는 넓은 화면 규칙이
    선택자 우선순위로 이기기 때문에 데스크톱 2단 배치에는 영향이 없습니다.
    """
    text = path.read_text(encoding='utf-8')
    if MARKER in text:
        return 'skip'
    if ANCHOR not in text:
        return 'error: QA-007 주석 없음'
    text = text.replace(ANCHOR, BASE_BLOCK + MOBILE_BLOCK + ANCHOR, 1)
    path.write_text(text, encoding='utf-8')
    return 'patched'


def main():
    targets = [(ROOT / 'qa' / 'tools' / 'qa-theme.css', patch_theme)]
    targets += [(ROOT / app / 'styles.css', patch_app) for app in APPS]
    bad = 0
    for path, fn in targets:
        result = fn(path)
        print(f'  {result:28} {path.relative_to(ROOT)}')
        if result.startswith('error'):
            bad += 1
    print(f'완료: {len(targets) - bad}/{len(targets)} 파일 정상')
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
