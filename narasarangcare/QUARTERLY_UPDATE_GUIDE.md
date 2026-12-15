# 나라사랑케어 3개월 갱신 가이드

이 앱은 **분기(3개월)마다** 금액·기한·신청 창구를 다시 확인합니다. 기준 분기는 `data/meta.js`의 `currentQuarter`이고, 갱신일은 `lastReviewedAt`, 다음 예정일은 `nextReviewAt`입니다.

| 항목 | 현재 값 |
|---|---|
| 기준 분기 | 2026 Q4 |
| 마지막 검수 | 2026-12-15 |
| 다음 검수 예정 | 2027-03-15 |
| 검수 주기 | 3개월 |

## 0. 갱신 전에 확인할 것

1. 새 분기 표기(`2027 Q1`)와 검수일·다음 검수일을 정합니다.
2. 바뀐 제도가 있는지 아래 **감시 목록**을 훑습니다.
3. 앱의 제보 내역(`분기알림` 탭)에 사용자가 남긴 내용이 있으면 반영 대상에 넣습니다. (제보는 기기 localStorage에만 있어 자동 수집되지 않습니다.)

## 1. 감시 목록 — 분기마다 반드시 다시 보는 값

### 장병·복무
- **병 봉급**: 매년 1월 초 `공무원보수규정` 별표 13 개정으로 확정. 2026년은 2025년과 동결(이병 75만·일병 90만·상병 120만·병장 150만).
  - e-나라지표 「계급별 병사봉급 추이」 https://www.index.go.kr/unity/potal/main/EachDtlPageDetail.do?idx_cd=1700
  - 국가법령정보센터 공무원보수규정 별표 13 https://law.go.kr
- **장병내일준비적금**: 월 한도(개인 55만·은행 30만), 매칭 비율(2024년 이후 100%), 기본금리(15개월 이상 5.0%), 가입 최소 잔여 복무(1개월).
  - 국방부 https://www.mnd.go.kr/mnd/288/subview.do
  - 병무청 사회복무요원 안내 https://mma.go.kr/board/boardView.do?gesipan_id=2&gsgeul_no=1518779
- **나라사랑카드**: 발급사(2026~2033 신한·하나·IBK), 카드별 PX·교통·통신 혜택과 전월 실적 조건. 카드사 공시가 1년에 여러 번 바뀝니다.
  - 군인공제회C&C https://www.mmaacnc.or.kr/user/content/view.do?sn=17
- **자기개발**: 2026년은 맞춤형 e북(연 64,000원, 자기부담 20%)으로 개편. 사업 기간(2026년 2.4~11.30)과 2027년 한도를 확인.
  - 국방부 자기개발 https://mnd.go.kr/mnd/292/subview.do
  - 장병e음 https://mosp.mnd.go.kr
- **학자금대출 이자면제**: 대상(현역병·상근·사회복무·대체복무, 장교·부사관 제외), 자동 처리 여부.
  - 한국장학재단 https://www.kosaf.go.kr/ko/tuition.do?pg=tuition05_05_01
- **건강보험료 면제**: 현역병 급여정지 기간(입대일 다음 날~전역일 다음 날), 상근·사회복무·대체복무 국가 지원.
  - 국민건강보험 https://www.nhis.or.kr/nhis/minwon/wbhapa01000m01.do
- **국민연금 군복무 크레딧**: 2026.1.1 이후 전역자는 실제 복무기간 최대 12개월, 이전 전역자는 6개월. 6개월 미만 복무 제외.
  - 국민연금공단 https://www.nps.or.kr (2026 국민연금 100문 100답)

### 전역·제대군인
- **전직지원금**: 중기 월 58만·장기 월 81만, 최장 6개월, 전역 후 6개월 내 신청, 군인연금 비대상.
  - 제대군인지원센터 https://www.vnet.go.kr/gud/GudCv002.do
  - 정부24 https://www.gov.kr/portal/service/serviceInfo/GPV000000110
- **직업교육훈련**: 위탁교육 120만(4차산업 180만)·평생 3과정·90% 환급, 직업능력개발 교육비 150만·전역 후 3년·80% 환급.
  - 국가보훈부 https://www.mpva.go.kr/mpva/contents.do?key=138
  - 안내서 PDF https://www.vnet.go.kr/uploadfiles/2026/2026dssl.pdf
- **국민내일배움카드**: 5년 300만(+200만), 자부담 15~55%, 특화훈련 자부담 상한 60만, 발급 제외 대상.
  - 고용24 https://www.work24.go.kr
  - 운영규정 https://www.law.go.kr (국민내일배움카드 운영규정)
- **예비군 훈련 참가비**: 동원Ⅰ형 9.5만·Ⅱ형 5만·지역 기본·작계 각 1만·5~6년차 2만·대학생 1만, 급식 9천, 교통비 산식(유가·연비).
  - 병무청 FAQ https://www.mma.go.kr/contents.do?mc=mma0003404
- **병역명문가**: 요건(2대 3명 이상), 보훈병원 30% 감면, 협약 예우시설.
  - 병무청 명예의 전당 https://www.mma.go.kr/hall/index.do

### 국가보훈
- **보훈급여금**: 2026년 보상금 5% 이상 인상, 매월 15일 지급(휴일이면 전날). 매년 1월 초 「보훈급여금 월지급액」 공고를 확인.
  - 국가보훈부 보훈급여금 https://www.mpva.go.kr/mpva/selectBbsNttView.do?bbsNo=28&key=141&nttNo=269708
- **참전명예수당·무공영예수당**: 2026년 참전 49만, 무공 55만~57만, 4·19 50.1만. 배우자 생계지원금 15만(2026.3.17 시행).
  - 참전유공자(배우자) 등록 https://www.mpva.go.kr/mpva/contents.do?key=121
- **의료 감면**: 보훈병원 감면율(참전 90·유족 60·장기복무 50·국가사회기여자 30), 위탁병원 60~90%, 입원 감면 한도 200만, 6개 보훈병원 소재지.
  - 보훈병원 이용안내 https://www.bohun.or.kr/main/cm/cntnts/cntntsView.do?cntntsId=1207
  - 정부24 의료지원 https://www.gov.kr/portal/service/serviceInfo/WII000000040
- **교육·취업**: 수업료 면제·학습보조비, 채용 가점 5·10%, 특별채용 3회, 취업수강료 300만/150만.
  - 취업정보시스템 https://job.mpva.go.kr/jobSptPly/content06.do?menuKey=241
- **대부·주택**: 2026년 이율(주택구입·임차 2.5·생활안정 2.0·개량·사업 3.5%), 한도(광역시 8천만·시 5,500만·군 4,000만), 2027년 우선공급 공고(2026.12.1).
  - 대부지원 https://www.mpva.go.kr/mpva/selectBbsNttList.do?bbsNo=30&key=143
  - 이율 고시(매년 12.31) 국가보훈부 훈령·예규

## 2. 고치는 순서

1. **`data/meta.js`**
   - `currentQuarter`, `currentQuarterLabel`, `lastReviewedAt`, `nextReviewAt`를 새 분기로.
   - 구분·복무 형태·보훈 유형·군종·지역에 바뀐 것이 있으면 수정.
   - 기한(`goldenTimes`)의 `limit`·`target`·문구를 새 기준에 맞춤.
2. **`data/policies.js`**
   - 수치(`benefit`, `table`) → `docs` → `rules` → `overlap` → `caution` 순으로 확인.
   - 각 정책 `verifiedQuarter`를 새 분기로 바꿉니다(빠뜨리면 테스트가 잡습니다).
   - 정책을 새로 넣으면 `support`(요약 바 금액)와 `stages`(보이는 구분)를 반드시 채웁니다.
3. **`data/checklists.js`**
   - 그 분기에 실제로 해야 할 일(신청·서류·점검)로 교체. 12개월 × 4~6항목, 네 구분이 매달 최소 1개씩 보이도록.
4. **`data/quarterly.js`**
   - 지난 `current`를 `past`로, 새 분기를 `current`로 추가(또는 새 항목 추가).
   - `updates`에는 실제로 확인한 변경만, `pushes`에는 사용자에게 보낼 알림 문구를 씁니다.
5. **`docs/SOURCES.md`**
   - 새로 확인한 출처와 확인일을 추가합니다.
6. **스크린샷**(선택)
   - 화면이 크게 바뀌었으면 `docs/screenshots/`의 두 장을 다시 찍습니다.

## 3. 검증

```bash
node tests/validate-data.mjs
```

- 오류 0이 아니면 커밋하지 않습니다.
- 경고(참조되지 않는 정책)는 내용을 확인해 기한·체크리스트·분기 중 한 곳에 연결합니다.
- 브라우저에서 `index.html`을 열어 ① 4구분 전환 ② 기한 D-day ③ 상세 시트 ④ 저장·메모 ⑤ 콘솔 오류 0을 확인합니다.

## 4. 커밋 메시지 예

```
feat(narasarangcare): 2027 Q1 기준 갱신 — 보훈급여금·병 봉급·예비군 참가비
```

## 5. 자주 하는 실수

- `currentQuarter`만 바꾸고 정책 `verifiedQuarter`를 그대로 두면 테스트 실패.
- 표(`table`)의 열 수를 늘리고 `head`를 안 늘리면 렌더가 어긋납니다(테스트가 잡음).
- 기한 항목에 `limit` 없이 `sinceDischarge`를 쓰면 계산되지 않습니다.
- 개인정보(이름·전화·메일·계정 핸들)를 예시로 넣으면 공개 저장소 검사에서 막힙니다.
- 카드 혜택·금리는 카드사 공시일 기준입니다. 분기 중에 바뀌면 `caution`에 "공시일 기준"을 함께 적습니다.
