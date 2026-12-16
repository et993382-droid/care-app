# 우리가족케어 (wooricare)

한부모·조손·다문화·다자녀 가구가 **2026년에 실제로 받을 수 있는 지원**을 한 화면에서 찾고, 신청 서류와 시기를 놓치지 않도록 만든 모바일 웹앱입니다. 빌드 도구 없이 `index.html`을 열면 바로 동작합니다.

- 기준 분기: **2026 Q4** (검수 2026-12-15, 다음 검수 2027-03-15)
- 정책 18개 · 월별 체크리스트 36항목 · 분기 업데이트 4개
- 430px 모바일 셸, 앰버 테마, 외부 CDN 없음

## 화면

| 맞춤 혜택 | 정책 상세 |
| --- | --- |
| ![맞춤 혜택 화면](docs/screenshots/roadmap.png) | ![정책 상세 화면](docs/screenshots/detail.png) |

## 실행

```bash
# 방법 1: 파일로 바로 열기
open index.html            # macOS
xdg-open index.html        # Linux
# Windows는 index.html 더블클릭 (file:// 에서도 동작)

# 방법 2: 정적 서버
python3 -m http.server 4173
# http://localhost:4173
```

`file://`과 HTTP 서버 양쪽에서 같은 화면이 나옵니다. Tailwind·Lucide 같은 CDN을 쓰지 않고 아이콘은 HTML 안의 SVG 스프라이트, 스타일은 `src/styles.css`에 있습니다.

## 폴더 구조

```
wooricare/
  index.html                 # 화면 뼈대 (앱바·탭·시트·아이콘 스프라이트)
  src/
    styles.css               # 430px 모바일 셸 · 앰버 테마
    app.js                   # 상태·필터·요약 계산·렌더·이벤트
  data/
    meta.js                  # 분기·검수일·가구유형·지역·2026년 수치·전환 포인트·연락처
    policies.js              # 정책 18개 (지원 내용·서류·주의·지역 기준·URL)
    checklists.js            # 1~12월 체크리스트
    quarterly.js             # 2026 Q1~Q4 업데이트와 알림 문구
  tests/
    validate-data.mjs        # 데이터 구조·수치 검증 (node)
  docs/
    SOURCES.md               # 정책별 공식 출처와 확인일
  assets/favicon.svg
  QUARTERLY_UPDATE_GUIDE.md  # 3개월 주기 갱신 절차
```

## 기능

### 1. 우리 가족 조건 → 맞춤 혜택
- **가구 유형 다중 선택**: 한부모 / 조손 / 다문화 / 다자녀. 한 집이 한부모이면서 다자녀인 경우처럼 여러 유형을 동시에 고를 수 있습니다.
- **자녀 수·가장 어린 자녀 나이·부모 나이·소득 구간·지역**을 넣으면 해당 정책만 남습니다.
- 조건은 `localStorage`(`wooricare:v1:profile`)에 저장되어 다시 열어도 유지됩니다.

### 2. 조건별 예상 지원 요약 바
- 해당 혜택 수, **월 예상**, **연 예상**을 보여 줍니다.
- 현금성 지원만 단순 합산한 **추정치**입니다. 양육비 선지급·시설 생활보조금처럼 해당해야 받는 금액은 `해당 시 +월 …`으로 따로 표시하고, 취득세처럼 1회성 감면은 `1회성`으로 분리합니다.
- 가족 유형을 설정하지 않으면 금액 대신 `—`를 보여 주고 계산하지 않습니다.

### 3. 전환 포인트 배너
자녀 나이와 부모 나이로 지금 챙길 것을 자동 계산합니다.
- 초1 입학(입학준비금·교육급여·자유수강권)
- 만 12세(언어발달지원·아이돌봄 시간제 종료)
- 만 18세(아동양육비·다자녀 기준 제외)
- 만 9세(자녀세액공제 대상 — 2026년 귀속부터 9세 이상, 2017년생 제외)
- 만 25세(청소년한부모 → 일반 한부모 전환)
- 매년 1월(기준중위소득 변경에 따른 자격 재판정)

### 4. 관심 혜택 진행 상태·메모
- 카드 북마크로 저장하고 `준비중 / 신청완료 / 대기중 / 수급중` 상태를 토글합니다.
- 한 줄 메모(예: “12월 20일 센터 방문”)를 남길 수 있고, 모두 `localStorage`(`wooricare:v1:saved`)에만 저장됩니다. 서버로 보내지 않습니다.

### 5. 월별 체크리스트 · 분기 알림
- 1~12월 각 3개 항목, 체크 진행률과 이번 달 남은 항목 배지.
- 분기 탭에서 그 분기에 바뀐 금액·기준과 가구에 보낼 알림 문구 미리보기를 확인합니다. **앱은 실제 알림을 발송하지 않습니다.**

### 6. 지역 기준·제보
- 서울 동작·관악·서초·기타 자치구, 경기·인천, 광역시, 비수도권, 인구감소지역을 구분해 정책 카드에 지역 기준을 함께 보여 줍니다.
- 지역 혜택 제보는 이 기기에만 저장되고, 다음 분기 검수 때 `제보 내역`에서 확인합니다.

## 데이터 구조 (policies.js)

```js
{
  id: 'single_parent_allowance',
  name: '한부모·조손가족 아동양육비',
  categories: ['현금지원', '한부모', '조손'],
  familyTypes: ['single_parent', 'grandparent'], // 필수
  childAgeMax: 22,        // 대상 자녀 만 나이 상한 (없으면 제한 없음)
  childCountMin: 2,       // 다자녀 정책의 최소 자녀 수
  parentAgeMax: 24,       // 청소년한부모처럼 부모 나이 조건
  incomeMax: 65,          // 기준중위소득 % 상한 (null이면 소득 무관)
  incomeMin: 50,          // 하한이 있는 사업만
  timing: '상시 신청 · 매월 지급',
  timingType: 'always',   // always | urgent | deadline | transition
  summary, benefit, highlights[], channel,
  officialUrl, urlLabel,
  docs: [{ label, type, note }],   // type: required | conditional | check
  overlapTags: [], caution,
  table: { title, head[], rows[][] },   // 선택
  estimate: { unit, amount, note, conditional?, maxIncome? },
  localOverrides: { seoul, gyeonggi, metro, nonmetro, declining, default },
  verifiedQuarter: '2026 Q4'
}
```

`estimate.unit`은 `perChildMonthly | fixedMonthly | perChildAnnual | fixedAnnual | once | none` 중 하나입니다. 요약 바는 이 값으로만 계산하므로, 새 정책을 넣을 때 금액을 임의로 적지 말고 단위를 맞춰 주세요.

## 검증

```bash
node tests/validate-data.mjs
```

검사 항목: 분기·검수일 형식과 3개월 주기, 정책 ID·이름 중복, 가구유형/소득/지역 키, 필수 필드, 서류 유형, 예상 지원 단위, 정책 수 16~18개, 2026년 기준중위소득과 65%·72% 상한 계산 일치, 체크리스트 1~12월 연결, 분기 current 1개, 전환 포인트 정책 연결. 오류가 있으면 종료 코드 1로 실패합니다.

브라우저 검증은 `file://`에서 했습니다(HTTP 서버 경로는 이번 디자인 개편에서 다시 확인하지 않았습니다). `file://`에서는 크롬이 매니페스트 로드를 막아 콘솔에 오류 한 줄이 뜨지만 앱 동작에는 영향이 없고, HTTPS 배포에서는 없어집니다. 스크린샷은 `docs/screenshots/roadmap.png`, `docs/screenshots/detail.png`에 있습니다.

## 데이터 신뢰에 대해

- 모든 금액·소득 기준·연령 기준은 2026년 고시·사업안내·공식 안내 페이지에서 확인했습니다. 정책별 출처는 [`docs/SOURCES.md`](docs/SOURCES.md)에 정리했습니다.
- 지자체 사업은 같은 이름이라도 시·군·구 조례에 따라 금액과 대상이 다를 수 있습니다. 카드의 지역 기준과 신청처 안내를 먼저 확인하세요.
- 예상 지원 금액은 **참고용 추정치**입니다. 실제 수급 여부와 금액은 소득인정액 조사, 자녀 수·나이, 거주 지역에 따라 달라집니다.
- 앱은 개인정보를 수집하거나 전송하지 않습니다. 입력한 조건·메모·제보는 브라우저 저장소에만 남고, 브라우저 데이터를 지우면 함께 사라집니다.

## 배포

정적 파일만으로 동작하므로 GitHub Pages, Netlify, Cloudflare Pages 어디에나 올릴 수 있습니다. 저장소 루트를 그대로 배포하면 `index.html`이 첫 화면입니다.

## 3개월 주기 갱신

[`QUARTERLY_UPDATE_GUIDE.md`](QUARTERLY_UPDATE_GUIDE.md)를 따라 `data/meta.js` → `data/policies.js` → `data/checklists.js` → `data/quarterly.js` 순서로 고치고, `node tests/validate-data.mjs`를 통과시킨 뒤 스크린샷을 다시 찍습니다.
