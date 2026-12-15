# 늘품 — 우리 가족을 챙기는 13개의 다정한 안내서

가족의 시기마다 필요한 정부·지자체 지원을 13개의 앱으로 나눠 담은 정적 웹 앱 모음입니다.
포털(`index.html`)에서 13종을 고르고, 각 앱에서 내 조건에 맞는 정책·신청 서류·월별 체크리스트를 확인합니다.
빌드 도구도, 외부 CDN도 쓰지 않습니다. `file://`로 열어도 그대로 동작합니다.

- 포털: `index.html` — 13종 전체가 열려 있고, 각 행이 해당 앱으로 이동합니다.
- 배포: GitHub Pages (`gh-pages` 브랜치 루트, `main`과 같은 내용 유지) → <https://et993382-droid.github.io/care-app/>
  - 원본 JSON: <https://et993382-droid.github.io/care-app/remote-data/> · 네이티브 모노레포: `native/`
  - 갱신: `main`에 push 한 뒤 `git push origin main:gh-pages` (Pages가 `gh-pages`에서 서빙)
- 기준 분기: **2026 Q4** (마지막 검수 2026-12-15 · 다음 검수 2027-03-15 · 3개월 주기)

## 13종 전체 목록

| # | 이름 | 폴더 | 대상 | 정책 | 체크리스트 |
|---|---|---|---|---|---|
| 01 | 늘품보물 | `bomul/` | 장애아동 · 발달지원 | 20 | 40 |
| 02 | 늘품아가 | `aga/` | 임신 · 출산 · 영유아 | 18 | 48 |
| 03 | 늘품아이 | `ai/` | 육아 · 아동 · 교육 | 20 | 36 |
| 04 | 늘품효 | `hyo/` | 부모님 · 어르신 돌봄 | 19 | 48 |
| 05 | 늘품건강 | `geongang/` | 의료비 · 질환 · 재활 | 18 | 28 |
| 06 | 늘품새길 | `saegil/` | 자립준비청년 · 은퇴전환 5060 | 18 | 60 |
| 07 | 늘품사장님 | `sajangnim/` | 소상공인 · 자영업자 · 폐업재기 | 18 | 60 |
| 08 | 늘품우리집 | `urijip/` | 전세사기 예방 · 피해지원 · 월세 | 18 | 48 |
| 09 | 늘품나라 | `nara/` | 입영 · 복무 · 전역 · 보훈 | 18 | 94 |
| 10 | 늘품일터 | `ilteo/` | 실직 · 산재 · 임금체불 · 생계위기 | 18 | 38 |
| 11 | 늘품배움 | `baeum/` | 교육비 · 훈련 · 평생교육 | 20 | 41 |
| 12 | 늘품청춘 | `cheongchun/` | 청년 취업 · 주거 · 금융 | 20 | 48 |
| 13 | 늘품동행 | `donghaeng/` | 성인 장애인 · 보호자 · 돌봄가족 | 24 | 47 |
| | **합계** | **13종** | | **249** | **636** |

## 폴더 구조

```
care-app/
├── index.html                 늘품 포털 (13행 플랫 리스트 · 전부 실제 링크 · 오른쪽 ›)
├── styles.css                 포털 스타일 (Pretendard · 버터옐로우 액센트 · 듀오톤 아이콘)
├── DESIGN-SYSTEM.md           컬러·타이포·아이콘·구성요소 규칙 (v0.4)
├── README.md
├── assets/fonts/
│   └── PretendardVariable.woff2   가변 폰트 45~920 (2,057,688B, 로컬 · CDN 없음)
├── bomul/    늘품보물   index.html · styles.css · app.js · data/{meta,policies,checklists,quarterly}.js
├── aga/      늘품아가   └ 같은 구조
├── ai/       늘품아이
├── hyo/      늘품효
├── geongang/ 늘품건강
├── saegil/   늘품새길
├── sajangnim/ 늘품사장님
├── urijip/   늘품우리집
├── nara/     늘품나라
├── ilteo/    늘품일터
├── baeum/    늘품배움
├── cheongchun/ 늘품청춘
└── donghaeng/ 늘품동행
```

## 여는 방법

- 파일 탐색기에서 `index.html`을 더블클릭 (`file://`에서도 동작, 외부 요청 없음)
- 또는 `python3 -m http.server 8787` 후 `http://localhost:8787/`
- 배포본: <https://et993382-droid.github.io/care-app/>

## 앱 하나의 구성

각 앱 폴더는 같은 5개 파일 구조를 씁니다.

- `index.html` — 화면 골격(홈·체크·관심·안내 4탭, 상세 시트)
- `styles.css` — 앱 스타일 (공통 팔레트·타이포 규칙은 `DESIGN-SYSTEM.md`)
- `app.js` — 조건 매칭·필터·검색·상세 렌더링·localStorage 저장
- `data/meta.js` — 브랜드·단계·지역·소득 구간·연락처·마감 일정·기준 분기/검수일
- `data/policies.js` — 정책 본문(금액·자격·서류·지역 문구·공식 URL·검수 분기)
- `data/checklists.js` — 월별 체크리스트
- `data/quarterly.js` — 분기 갱신 내역·알림 문구

저장 키는 앱마다 `neulpum-<appKey>:v1`로 분리되어 있어, 한 앱의 조건·담은 혜택·체크가 다른 앱에 섞이지 않습니다.

## 분기 갱신 규칙

1. `data/meta.js`의 `currentQuarter` · `lastReviewedAt` · `nextReviewAt`을 먼저 바꿉니다.
2. `data/policies.js`는 수치(benefit/table) → 서류(docs) → 지역 문구(localOverrides) → `verifiedQuarter` 순으로 손봅니다.
3. `data/quarterly.js`에 바뀐 항목과 사용자 알림 문구를 남깁니다.
4. 금액·일정은 2026년 사업안내·공식 공고 기준이며, 신청 전 공식 페이지에서 지역 기준을 다시 확인하도록 안내합니다.

## 디자인 시스템 (v0.4)

토스·당근식 초심플 플랫 UI. 순백 바탕 · 쿨뉴트럴 8px 구분띠 · 테두리 없는 행.

- 컬러: 잉크 `#191F28` / 보조 `#4E5968` / 뮤트 `#8B95A1` / 헤어라인 `#F0F2F5`, 포인트 버터옐로우 `#FFD447` + 딥차콜 글자, 금액 리치 앰버 `#B77900`
- 아이콘 틴트 5색(배경/심볼): butter `#FFF4D0`/`#E79A00`, peach `#FFEDE4`/`#E4703F`, mint `#E3F6EF`/`#1E9B76`, sky `#E8F1FE`/`#3676CE`, lavender `#F0EBFE`/`#6C4FC9`
- 타이포: Pretendard 로컬 가변폰트, 제목 800/`-0.03em`, 본문 16px/`-0.02em`/1.35, `font-variant-numeric: tabular-nums`
- 아이콘: 40×40 틴트 박스 안 24px **면(duotone)** 도형, 보조 면은 같은 색 `fill-opacity=".42"`
- 자세한 규칙은 `DESIGN-SYSTEM.md`

## 검증 (2026-12-15 v0.5 · 최종, 헤드리스 Chromium 430×932 · DPR 2)

포털 + 13종 전부, 콘솔 에러·페이지 예외·요청 실패 **0건** (81개 항목 전부 통과).

- 포털: 13행 모두 `<a>` 링크, href가 `./bomul` … `./donghaeng` 순서와 일치, `준비 중` 버튼·`data-soon` 0개, 오른쪽 전부 `›`(텍스트 없음)
- 포털 배너 `13개 늘품 시리즈가 모두 열려 있어요` → `늘품보물 바로가기 ›`, 첫 행 클릭 이동 확인
- 13개 앱: 각각 status 200, 정책 18~24개 · 목록 행 수 = 정책 수, Pretendard 로드, 가로 스크롤 없음
- 합계 확인: **정책 249개 · 체크리스트 636개**
- 최종 포털 스크린샷: `browser/neulpum-portal-final.png` (430×932, 전체 페이지)

### 이전 버전 기록

- v0.4 (2026-12-15): Pretendard 로컬 폰트 · 도톰한 듀오톤 면 아이콘 · 한국 앱식 자간/행간 적용
- v0.3 (2026-12-15): 크림·테라코타·세이지 색감 제거 → 버터옐로우 · 딥차콜 · 순백 팔레트
- v0.2 (2026-12-15): 카드 박스 제거 → 플랫 리스트 UI (8px 구분띠 · 헤어라인 행)
- v0.1: 늘품보물 첫 프로토타입 (디자인 시스템 · 데이터 구조 확정)
