# 효도케어 — 치매·장기요양 시기별 정책 앱

부모님이 치매 진단을 받았거나 장기요양 등급을 앞두고 있을 때, **"지금 무엇을 신청하고 무엇을 준비해야 하는지"**를 한 화면에서 확인하는 모바일 웹앱입니다. 발달장애 부모용 앱 [든든케어](../dundeuncare)와 같은 구조로 만들어 3개월마다 데이터만 갈아 끼우면 되도록 설계했습니다.

- 정책 **19개** (장기요양 6 · 치매 6 · 의료비 2 · 현금·돌봄 3 · 세제·보호자 2)
- **2026 Q4 검수** (2026-12-15), 다음 검수 **2027-03-15**
- 빌드 도구·외부 CDN 없음 → `file://`로 열어도, GitHub Pages에 올려도 그대로 동작
- 모든 수치는 2026년 고시·사업안내에서 확인 (출처: [`docs/SOURCES.md`](docs/SOURCES.md))

## 빠르게 열기

```bash
# ① 그냥 파일로 열기
open index.html            # macOS
start index.html           # Windows

# ② 로컬 서버로 열기 (권장: 브라우저 저장소·링크 동작이 동일)
python3 -m http.server 4173
# → http://localhost:4173

# ③ GitHub Pages
#   Settings → Pages → Branch: main / root → Save
```

`index.html`이 `data/*.js`를 `<script src>`로 읽는 방식이라 CORS·모듈 문제가 없습니다. 서버가 없어도 동작합니다.

## 화면 구성

| 탭 | 내용 |
|---|---|
| 로드맵 | 어르신 상태(만 나이·등급) 배너 → 조건 요약 바 → 단계 필 → 정책 카드 → 상세 시트 |
| 체크리스트 | 1~12월 48개 항목, 이번 달 자동 선택, 월별 완료율·진행 점 |
| 분기알림 | 2026 Q1~2027 Q1 갱신 내역과 가족 알림 문구 미리보기 |
| 관심정책 | 저장한 정책의 진행 상태(준비중/신청완료/대기중/수급중)와 한 줄 메모 |

### 디테일 기능

- **어르신 상태 프로필**: 만 나이 + 등급을 넣으면 단계가 자동으로 맞춰지고, 상단에 *지금/곧 챙길 전환 포인트*가 뜹니다.
  - 만 60세 → 치매 선별·검사비 지원 대상 (D-개월 표시)
  - 만 65세 → 기초연금 생일 1개월 전 사전 신청
  - 등급 보유 → 유효기간 만료 90~30일 전 갱신, 상태 변화 시 등급 변경
  - 2년 주기 → 치매치료관리비 소득조사
- **조건별 지원 요약 바**: 해당 정책 수 + 등급별 재가 월 한도 + 소득별 본인부담률(15/9/6/0%).
- **현재 월·분기 자동 인식**: 오늘 날짜로 월과 분기를 기본 선택(오늘이 속한 달은 테두리로 표시).
- **관심정책 실용화**: 진행 상태 토글 + 메모를 `localStorage`에 저장, 새로고침해도 유지.
- **제보 & 분기 배지**: 마지막 검수 분기·다음 검수 예정일을 상단에 표시하고, 지역 기준 제보를 기기에 저장·열람.
- **안전장치**: 모든 동적 문자열 HTML 이스케이프(XSS 방지), 시트 포커스 트랩·ESC 닫기·`aria-*` 속성, 44px 터치 영역.

## 폴더 구조

```
hyodocare/
├── index.html                  # 앱 셸(마크업만, 인라인 스크립트 없음)
├── src/
│   ├── app.js                  # 상태·렌더링·이벤트 (vanilla JS)
│   └── styles.css              # 인디고 테마, 430px 모바일 셸
├── data/
│   ├── meta.js                 # 기준 분기·검수일, 단계·등급·지역, 2026년 수치, 전환 포인트
│   ├── policies.js             # 정책 19개 (수가·서류·주의·지역별 안내)
│   ├── checklists.js           # 월별 체크리스트 48항목
│   └── quarterly.js            # 분기별 갱신 내역 + 알림 문구
├── tests/
│   └── validate-data.mjs       # 데이터 무결성 테스트 (의존성 0)
├── package.json                # npm test → 데이터 검증
├── docs/
│   └── SOURCES.md              # 정책별 출처·확인값·확인일
├── assets/
│   └── favicon.svg
├── README.md
└── QUARTERLY_UPDATE_GUIDE.md   # 3개월 갱신 절차
```

## 데이터 모델 (정책 1건)

```js
{
  id: 'ltc_home',
  name: '재가급여 (방문요양·주야간보호)',
  categories: ['장기요양', '재가'],
  stageIds: ['stage2', 'stage3'],          // 로드맵 단계
  gradeTypes: ['cognitive', 'mild', 'severe'],
  stageLabel: '인지지원~1등급',
  incomeTypes: ['basic', 'discount', 'median140', 'none'],
  regionType: 'nhis',                       // 'nhis' | 'welfare'
  timing: '매월 1일~말일 한도',
  timingType: 'always',                     // urgent | deadline | transition | always
  summary, benefit, highlights[], channel,
  officialUrl, urlLabel,                    // 공식 안내 링크
  docs: [{ label, type, note }],            // required | conditional | check
  overlapTags: [],                          // 중복·제한
  caution,                                  // 함정·주의
  table: { title, head, rows },             // 선택
  verifiedQuarter: '2026 Q4',
  localOverrides: { seoul_dongjak, ..., nhis_other, default }
}
```

지역 키는 `regionType`에 따라 달라집니다.

- `nhis` → `nhis_seoul`, `nhis_gyeonggi`, `nhis_other` + `default`
- `welfare` → `seoul_dongjak`, `seoul_gwanak`, `seoul_seocho`, `gyeonggi_yangpyeong`, `other` + `default`

지역을 추가하려면 `data/meta.js`의 `welfareRegions`(또는 `nhisRegions`)에 한 줄 추가하고, 각 정책의 `localOverrides`에 같은 키를 넣으면 됩니다. **키가 없으면 테스트가 실패**하므로 빠뜨릴 수 없습니다.

## 검증

```bash
node tests/validate-data.mjs
# 또는
npm test
```

통과하면 아래처럼 출력됩니다.

```
✓ 데이터 검증 통과
  정책 19개 · 체크리스트 48항목 · 분기 5개 · 전환 포인트 5개
  현재 분기 2026 Q4 · 검수 2026-12-15 · 다음 검수 2027-03-15
```

검사 항목: 필수 필드·ID 중복·단계/등급/소득/지역 키 정합성·URL 형식·표 열 수·서류 유형·정책별 체크리스트 연결·분기 status(현재 1개)·분기 정렬·전환 포인트 정합성·메타 한도표와 정책 표 금액 일치.

## 데이터 갱신 (3개월마다)

[`QUARTERLY_UPDATE_GUIDE.md`](QUARTERLY_UPDATE_GUIDE.md)를 그대로 따라가면 됩니다. 요약하면:

1. `data/meta.js`의 `currentQuarter`·`lastReviewedAt`·`nextReviewAt`·`dataVersion` 수정
2. `docs/SOURCES.md`를 펴고 정책별 수치를 공식 사이트에서 재확인
3. `data/policies.js` → `data/checklists.js` → `data/quarterly.js` 순서로 수정
4. `node tests/validate-data.mjs` 통과
5. 브라우저 확인 후 커밋 (`data: 2027 Q1 검수 반영`)

## 주의

- 이 앱은 **정보 제공용 길잡이**입니다. 개별 수급 자격과 금액은 반드시 관할 **국민건강보험공단(1577-1000)**, **치매안심센터(1899-9988)**, **주민센터**에서 확인하세요.
- `localOverrides`의 지역 안내는 "어디에 문의하고 무엇을 확인할지" 수준입니다. 지자체 자체 사업·금액은 예산에 따라 자주 바뀌므로 분기 검수 때 관할 센터 공고를 확인해야 합니다.
- 저장 데이터는 브라우저 `localStorage`에만 남습니다(서버 없음). 기기를 바꾸면 관심정책·체크·제보가 따라가지 않습니다.
