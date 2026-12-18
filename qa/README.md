# 늘품 1차 QA 자동 점검

2026-12-16 1차 QA(QA-001 ~ QA-008) 반영을 확인하는 자동 점검입니다.
저장소 루트를 로컬 HTTP 서버로 띄우고 Chromium(Playwright)으로 13개 앱을 실제로 눌러 봅니다.

## 준비

```bash
pip install playwright
python3 -m playwright install chromium
```

## 실행

```bash
python3 qa/e2e/run_e2e.py                    # 12개 시나리오 전체 (외부 링크 실시간 확인 제외)
python3 qa/e2e/run_e2e.py --live-links       # 공식 신청 주소 254개에 실제로 접속해 확인
python3 qa/e2e/run_e2e.py --screenshots      # 모바일/PC 스크린샷을 qa-screenshots/ 에 저장
python3 qa/e2e/run_e2e.py --apps baeum,aga   # 앱 지정
python3 qa/e2e/run_e2e.py --only layout,ga   # 시나리오 지정
```

실패가 하나라도 있으면 종료 코드가 1 입니다. 스크린샷과 링크 점검 결과는
`qa-screenshots/`(git 제외)에 남습니다.

## 시나리오

| # | 내용 | 확인하는 결함 |
| --- | --- | --- |
| 1 | 13개 서비스 탐색 (포털 → 각 앱 렌더) | 기본 동작 |
| 2 | 검색 결과 정확성 (일치 결과·빈 결과·초기화) | 기본 동작 |
| 3 | 지역·생애주기 필터, 기본값 전국 공통 | QA-006 |
| 4 | 나이 경계값(min·max·min-1·max+1)과 잘못된 입력 거부 | QA-006 |
| 5 | 관심 혜택 담기·빼기 | 기본 동작 |
| 6 | 체크리스트 저장과 진행률 | 기본 동작 |
| 7 | 새로고침 후 상태 유지(localStorage) | 상태 저장 |
| 8 | 정책 상세·공식 링크(초기 `#` 제거, 실제 URL, 주소 없을 때 문의처) | QA-002 |
| 9 | 390×844 / 768×1024 / 1440×900 가로 넘침 0, PC 2단 상세 | QA-004·007 |
| 10 | 키보드 Tab/Enter/Escape, 포커스 표시, 200% 확대 | QA-005 |
| 11 | GA4로 나이·소득·지역·검색어·메모가 나가지 않는지(네트워크 가로채기) | QA-008 |
| 12 | 상세·조건 시트에서 브라우저 뒤로가기 → 시트만 닫히고 페이지 유지, X·Esc 닫기 시 히스토리 정리 | 뒤로가기 시트 이탈 |

## 데이터 점검 도구

```bash
node qa/tools/dump_data.mjs --out /tmp/alldata.json   # 13개 앱 data/*.js 를 JSON 으로
python3 qa/tools/classify_policies.py /tmp/alldata.json  # 지원 형태·모집 상태 분류표(policy_meta.json)
python3 qa/tools/apply_policy_meta.py                 # 분류표를 data/policies.js 에 반영
python3 qa/tools/patch_engines.py                     # 공통 엔진(app.js) QA 패치(이미 반영됨, 재실행 안전)
python3 qa/tools/check_mobile_safe_area.py            # 모바일 하단 시트·탭바가 안드로이드 내비바에 가리는지
```

`patch_engines.py` 는 이미 적용된 부분을 건너뛰므로 여러 번 실행해도 결과가 같습니다.
`qa/tools/qa-theme.css` 는 13개 앱 `styles.css` 끝에 붙는 공통 QA 스타일입니다.
`patch_sheet_safe_area.py` 도 같은 방식으로, 모바일 하단 안전 여백 규칙을
`qa-theme.css` 와 13개 앱 `styles.css` 에 넣습니다(이미 반영된 파일은 건너뜀).

## 모바일 하단 안전 영역(안드로이드 3버튼 내비바)

화면 아래를 내비게이션 바가 덮는데 `env(safe-area-inset-bottom)` 가 0으로 보고되는
브라우저(WebView·전체화면)가 있어, 모바일(`max-width: 767px`)에서
`.sheet__foot` 은 `padding-bottom: max(56px, calc(16px + env(safe-area-inset-bottom)))`,
`.tabbar` 는 `padding-bottom: max(56px, env(safe-area-inset-bottom))` 로 고정 최소 여백을
둡니다. 56px 은 사용자 스크린샷(360×780 CSS · DPR 2, 내비바 띠 126px ÷ 2.625 = 48 CSS px)
실측에 8px 여유를 더한 값입니다.

```bash
python3 qa/tools/check_mobile_safe_area.py            # 390×844 · 13개 앱 버튼 위치 확인
python3 qa/tools/check_mobile_safe_area.py --shots    # qa-screenshots/bomul-mobile-detail-fixed.png
python3 qa/tools/check_mobile_safe_area.py --device   # 360×780 · 내비바 48px 띠를 합성해 눈으로 확인
python3 qa/tools/check_mobile_safe_area.py --before   # 수정 전 CSS 와 비교 컷
```
