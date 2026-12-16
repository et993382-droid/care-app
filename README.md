# 늘품 — 우리 가족을 챙기는 13개의 다정한 안내서

가족의 시기마다 필요한 정부·지자체 지원을 13개의 앱으로 나눠 담은 정적 웹 앱 모음입니다.
포털(`index.html`)에서 13종을 고르고, 각 앱에서 내 조건에 맞는 정책·신청 서류·월별 체크리스트를 확인합니다.
빌드 도구도, 외부 CDN도 쓰지 않습니다. `file://`로 열어도 그대로 동작합니다.

- 포털: `index.html` — 13종 전체가 열려 있고, 각 행이 해당 앱으로 이동합니다.
- 배포: **S3 + CloudFront** (운영) · GitHub Pages(`gh-pages`, 보조 · 네이티브 앱의 원격 JSON 기본 주소) — 방법은 아래 「배포」
  - 원본 JSON: <https://et993382-droid.github.io/care-app/remote-data/> · 네이티브 모노레포: `native/`
  - GitHub Pages: <https://et993382-droid.github.io/care-app/> · 갱신은 `main`에 push 한 뒤 `git push origin main:gh-pages`
- 기준 분기: **2026 Q4** (마지막 검수 2026-12-15 · 다음 검수 2027-03-15 · 3개월 주기)

## 13종 전체 목록

| # | 이름 | 폴더 | 대상 | 정책 | 체크리스트 |
|---|---|---|---|---|---|
| 01 | 늘품보물 | `bomul/` | 장애아동 · 발달지원 | 25 | 48 |
| 02 | 늘품아가 | `aga/` | 임신 · 출산 · 영유아 | 18 | 48 |
| 03 | 늘품아이 | `ai/` | 육아 · 아동 · 교육 | 20 | 41 |
| 04 | 늘품효 | `hyo/` | 부모님 · 어르신 돌봄 | 19 | 48 |
| 05 | 늘품건강 | `geongang/` | 의료비 · 질환 · 재활 | 18 | 36 |
| 06 | 늘품새길 | `saegil/` | 자립준비청년 · 은퇴전환 5060 | 18 | 60 |
| 07 | 늘품사장님 | `sajangnim/` | 소상공인 · 자영업자 · 폐업재기 | 18 | 60 |
| 08 | 늘품우리집 | `urijip/` | 전세사기 예방 · 피해지원 · 월세 | 18 | 48 |
| 09 | 늘품나라 | `nara/` | 입영 · 복무 · 전역 · 보훈 | 18 | 94 |
| 10 | 늘품일터 | `ilteo/` | 실직 · 산재 · 임금체불 · 생계위기 | 18 | 38 |
| 11 | 늘품배움 | `baeum/` | 교육비 · 훈련 · 평생교육 | 20 | 41 |
| 12 | 늘품청춘 | `cheongchun/` | 청년 취업 · 주거 · 금융 | 20 | 48 |
| 13 | 늘품동행 | `donghaeng/` | 성인 장애인 · 보호자 · 돌봄가족 | 24 | 47 |
| | **합계** | **13종** | | **254** | **657** |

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

## 배포

### 운영: S3 + CloudFront
정적 파일을 S3 버킷에 올리고 CloudFront가 서빙합니다. 올리기 전에 **`main`에 반영하고 로컬 폴더를 `main`과 같게** 맞춥니다(미커밋 변경이 그대로 올라갑니다).

```powershell
# 1) 올라갈 목록만 먼저 확인 (실제로는 올리지 않음)
aws s3 sync <저장소 폴더> s3://<버킷이름> --dryrun --exclude ".git" --exclude ".git/*" --exclude "native/*" --exclude "docs/*" --exclude "qa/*" --exclude "tools/*" --exclude ".gitignore" --exclude ".nojekyll" --exclude "cloudfront-config.json" --exclude "*.md"

# 2) 목록이 맞으면 --dryrun 을 빼고 같은 명령 실행
# 3) CloudFront 캐시 무효화 (하지 않으면 예전 파일이 한동안 보입니다)
aws cloudfront create-invalidation --distribution-id <배포ID> --paths "/*"
```

- **제외 항목의 이유**: `cloudfront-config.json`(배포 설정), `.git`(작업 폴더에서는 파일이라 `.git/*`로 안 걸립니다), `qa/`·`tools/`(점검 도구), `native/`·`docs/`·`*.md`(사이트에 불필요)는 공개 버킷에 올리지 않습니다.
- `--delete`를 쓰지 않으므로 저장소에서 지운 파일은 버킷에 남습니다. 지워야 하면 버킷에서 직접 확인 후 삭제하세요.
- 버킷 이름·배포 ID는 이 문서에 적지 않았습니다. 담당자에게 확인하세요(확인 필요).
- 배포 후 `https://<서비스 주소>/aga/` 등을 강력 새로고침(Ctrl+Shift+R)해 반영을 확인합니다.

### 보조: GitHub Pages
`main`에 push 한 뒤 `git push origin main:gh-pages`. 네이티브 앱의 원격 JSON 기본 주소(`remote-data/`)가 이쪽입니다. 앱이 S3 쪽 `remote-data`를 읽어야 하는지는 확인이 필요합니다.

### 이용 통계 (GA4)
`analytics.js`의 `MEASUREMENT_ID` 한 곳에서 설정하며 수집 항목·확인 방법은 `docs/analytics.md`를 봅니다. 배포 주소가 달라지면 GA4 웹 스트림 주소도 맞춰 두세요.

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

## 검색 최적화 (SEO)

13개 앱은 자바스크립트로 정책 목록을 그리기 때문에, JS를 실행하지 않는 검색로봇(네이버 서치어드바이저 Yeti 등)은 혜택명·금액을 읽지 못했습니다. 그래서 `data/policies.js`의 모든 정책을 정적 HTML로 미리 심어 둡니다.

- `node scripts/prerender-seo.mjs` — 각 `{app}/index.html`의 `<head>`(title·description·canonical·OG·twitter)와 `#policyList` 안쪽 정적 목록, `styles.css` 끝의 전용 스타일, 루트 `sitemap.xml`·`robots.txt`를 다시 만듭니다. 분기 데이터를 고친 뒤 이 명령만 돌리면 됩니다.
- `node scripts/prerender-seo.mjs --check` — 파일을 고치지 않고 생성 결과만 검증합니다(정책명·금액 키워드 누락, canonical·OG·사이트맵 URL 수).
- 정적 목록은 화면에 두 번 나오지 않습니다. `app.js`는 본문 끝에서 동기로 실행되어 첫 화면이 그려지기 전에 `renderList()`가 `#policyList.innerHTML`을 통째로 교체합니다. 그래서 JS를 끈 브라우저·검색로봇만 정적 목록을 봅니다.
- 배포 주소는 스크립트 상단 `BASE`(`https://d172syiy7pnzc5.cloudfront.net`)와 `LAST_MOD`로 관리합니다.
- 사이트맵은 포털 + 13종 = 14개 URL입니다. 앱을 더하거나 빼면 `scripts/prerender-seo.mjs`의 `APPS` 목록을 고쳐 다시 생성하세요.
- 점검: `python3 qa/tools/check_seo.py` (JS 끈 상태의 정적 노출, 중복 렌더링, 콘솔 에러, 모바일·PC 가로 스크롤, 메타 태그, 사이트맵·robots)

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
- 합계 확인: **정책 254개 · 체크리스트 657개**
- 최종 포털 스크린샷: `browser/neulpum-portal-final.png` (430×932, 전체 페이지)

## 검증 (2026-12-16 1차 QA · 11개 E2E 시나리오 · 헤드리스 Chromium)

`python3 qa/e2e/run_e2e.py` — 13개 앱 × 11개 시나리오 **432개 점검 전부 통과** (390×844 · 768×1024 · 1440×900).

- 지원 형태(현금·대출·바우처·감면·현물)와 모집 상태(상시·모집 중·모집 예정·종료·확인 필요)를 카드·상세에 표시하고, 히어로 합계에서는 대출 한도를 뺀다(QA-001·003).
- 공식 신청 링크: 열기 전에는 `#` 링크가 없고, 상세를 열 때 실제 주소로 바뀐다. 주소가 없으면 문의처 안내로 대신한다(QA-002).
- 터치 영역 44px 이상, 보조 문구 대비 4.5:1 이상(#5F6B76), 포커스 표시·포커스 트랩·Tab/Enter/Escape, 200% 확대에서 가로 넘침 0(QA-004·005).
- 기본 지역은 `전국 공통`, 나이 경계값은 앱별 허용 범위로 검증하고 범위 밖 입력은 안내 후 시트를 열어 둔다(QA-006).
- PC(1024px 이상)에서는 목록(좌)·상세(우) 2단, 포털은 카드형 그리드(QA-007).
- GA4로 나이·소득·지역·검색어·메모가 나가지 않는다(이벤트·파라미터 화이트리스트 + 네트워크 가로채기 테스트, QA-008).
- 공식 링크 185개 실시간 확인: 404/410 0건, 봇 차단·시간 초과 13건은 공식 사이트 정책상 확인 필요(QA-002).

자세한 실행 방법은 `qa/README.md`.

## 검증 (2026-12-16 SEO 정적 프리렌더링 · 헤드리스 Chromium)

`node scripts/prerender-seo.mjs --check` — 13개 앱 **정책 254개 전부**가 정적 HTML에 들어갔고(앱마다 18~25개 항목), 금액 키워드 누락 0건.

`python3 qa/tools/check_seo.py` — **240개 점검 전부 통과**.

- JS를 끈 상태(=검색로봇이 보는 원시 HTML)에서 13개 앱 모두 정책명·금액이 본문에 노출
- JS를 켠 390×844·1440×900에서 정적 블록 0개·`.prow` 목록은 앱이 표시한 건수와 일치, 콘솔 에러 0건, 가로 스크롤 0px
- 13개 앱 전부 title·description(60자 이상)·canonical·og:type/title/description/url/image·twitter:card, 태그 중복 없음
- `sitemap.xml` 14개 URL(포털 + 13종, lastmod 2026-12-16), `robots.txt` Allow + Sitemap

`python3 qa/e2e/run_e2e.py` — 11개 시나리오 **436개 점검 전부 통과**(정적 블록이 기존 UI·E2E를 깨지 않음).

### 이전 버전 기록

- v0.4 (2026-12-15): Pretendard 로컬 폰트 · 도톰한 듀오톤 면 아이콘 · 한국 앱식 자간/행간 적용
- v0.3 (2026-12-15): 크림·테라코타·세이지 색감 제거 → 버터옐로우 · 딥차콜 · 순백 팔레트
- v0.2 (2026-12-15): 카드 박스 제거 → 플랫 리스트 UI (8px 구분띠 · 헤어라인 행)
- v0.1: 늘품보물 첫 프로토타입 (디자인 시스템 · 데이터 구조 확정)
