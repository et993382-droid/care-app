# 3개월 주기 갱신 가이드

이 앱은 **분기마다(3개월)** 제도 수치와 기한을 다시 확인해 갱신합니다. 한 분기 작업은 1~2시간이면 끝나도록 순서를 정리했습니다.

- 최근 검수: **2026-12-15 (2026 Q4)**
- 다음 검수: **2027-03-15 (2027 Q1)**

---

## 1. 갱신 순서 (이 순서를 지키면 검증에서 실패가 안 납니다)

```
① data/meta.js        → currentQuarter / currentQuarterLabel / lastReviewedAt / nextReviewAt / dataVersion
② data/policies.js    → 바뀐 제도의 benefit·table·caution·docs·localOverrides·verifiedQuarter
③ data/checklists.js  → 새 달·새 일정 반영
④ data/quarterly.js   → 새 분기 추가 + 지난 분기 status 변경 + REVIEW_LOG 맨 앞에 기록
⑤ qa: node tests/validate-data.mjs
⑥ 브라우저 확인 + 스크린샷
```

### ① meta.js

```js
currentQuarter: '2027 Q1',
currentQuarterLabel: '2027년 1분기',
lastReviewedAt: '2027-03-15',
nextReviewAt: '2027-06-15',
dataVersion: '2027.1.0',
```

`lastReviewedAt` 은 `REVIEW_LOG[0].date` 와 같아야 하고, `nextReviewAt` 과의 차이는 정확히 3개월이어야 합니다(테스트가 검사).

### ② policies.js

제도별로 아래 필드만 보면 됩니다.

| 필드 | 갱신할 때 |
| --- | --- |
| `benefit`, `summary` | 금액·본인부담률·대상 질환 수가 바뀐 경우 |
| `table`, `table2` | 소득 구간표, 상한액 표, 보험료 기준표 |
| `timing`, `timingType` | 신청 기한(예: 30일·180일)이 바뀐 경우 |
| `docs` | 서류 간소화·추가 서류 |
| `caution`, `overlap` | 제외 항목, 중복 수혜 제한 |
| `localOverrides` | 4개 지역(seoul·metro·small·online) 문구 |
| `verifiedQuarter` | 반드시 `META.currentQuarter` 와 동일하게 |

> **규칙**: 모든 문구는 **평문**으로만 씁니다(HTML 태그 금지). 화면에서 `esc()`로 이스케이프하므로 태그를 넣으면 글자로 보입니다. 테스트가 태그를 발견하면 실패합니다.

### ③ checklists.js

- 매년 1월: 기준중위소득·보험료 기준 갱신 항목을 맨 위로
- 새로 생긴 기한(예: 2027년 부양의무자 기준 폐지 신청)은 해당 월에 추가
- 각 항목의 `policyId` 는 `policies.js` 의 id와 일치해야 합니다(테스트 검사)

### ④ quarterly.js

```js
{
  quarter: '2027 Q1',
  label: '2027년 1분기',
  period: '1~3월',
  status: 'current',        // 지난 분기는 'past', 다음 분기는 'next'
  title: '1분기 — 한 줄 요약',
  updates: ['바뀐 점 1', '바뀐 점 2'],
  pushes: [
    { target: '대상 독자', title: '알림 제목', body: '알림 본문(2~3문장)' }
  ]
}
```

- 이전 `current` 는 `past`, 새 분기는 `current`, 그다음 분기를 `next` 로 추가합니다.
- `status: 'current'` 는 **정확히 1개**여야 합니다.
- `REVIEW_LOG` 맨 앞에 `{ date, version, scope, note }` 를 추가합니다.
- `NEXT_CANDIDATES`: 본문에 넣지 않은 제도(지역 제한·확정 전)를 다음 검수 때 재검토합니다.
  - 현재 후보: 상병수당 시범사업(8개 지역), 요양병원 간병비 급여화(2027 시범), 지자체 희귀질환 교통비

---

## 2. 분기마다 반드시 확인할 공식 출처

| 제도 | 확인할 곳 |
| --- | --- |
| 산정특례 | 국민건강보험 「본인일부부담금 산정특례에 관한 기준」 고시 개정, 공단 리플릿 |
| 재난적 의료비 | 공단 사업안내(지원 제외 항목 변경), 정부24 서비스 페이지 |
| 희귀질환 의료비 | 질병관리청 희귀질환 헬프라인 공지(연도별 소득재산기준 일람표) |
| 암환자 의료비 | e보건소 사업안내, 국립암센터 |
| 본인부담상한제 | 공단 「연도별 본인부담상한액」 고시·안내문 |
| 의료급여·차상위 | 보건복지부 사업안내(매년 1월 개정) |
| 긴급복지 | 보건복지부 「긴급복지지원사업 안내」 |
| 호스피스 | 중앙호스피스센터, 공단 호스피스 급여 안내 |
| 간병 | 보건복지부 보도자료(요양병원 간병지원·급여화), 간호·간병통합서비스 지침 |
| 일·돌봄 | 고용노동부 1350 상담, 남녀고용평등법 |
| 세제 | 국세청 연말정산 안내, 소득세법 제59조의4 |
| 실손 | 실손24(보험개발원), 금융위 보도자료 |
| 장애·재택의료 | 복지로, 보건복지부 보도자료 |

새 값을 넣을 때는 **어느 페이지에서, 언제 확인했는지** `docs/SOURCES.md` 에 함께 적습니다.

---

## 3. 검증과 배포

```bash
node tests/validate-data.mjs      # 데이터·구성 검증 (실패 시 원인 메시지 출력)
python3 -m http.server 8080       # 브라우저 확인
```

브라우저에서 확인할 것:

1. 콘솔 에러 0건
2. 조건 설정 → 카드 수·요약 금액이 바뀌는지
3. 확진일을 오늘로 넣으면 `D-30` 배너, 40일 전으로 넣으면 `D+10 지남`(소급 불가 안내)
4. 진행 상태 토글·메모가 새로고침 후에도 남는지(`localStorage`)
5. 탭 5개, 바텀시트 Esc 닫기, Tab 키가 시트 안에서만 도는지
6. 430px 화면에서 가로 스크롤이 생기지 않는지

---

## 4. 자주 하는 실수

- `verifiedQuarter` 를 한 제도만 빠뜨림 → 테스트 실패(전 제도 동일 분기 요구)
- 지난 분기 `status` 를 `current` 로 남겨 둠 → "현재 분기는 정확히 1개" 실패
- `localOverrides` 한 지역 키 누락 → 4개 키 모두 필요
- 숫자에 콤마를 넣어 문자열로 저장 → `estimate.max` 는 숫자, 표 셀은 문자열(콤마 허용)
- 확정 전 제도를 확정된 것처럼 서술 → `caution` 에 "확정 전"을 반드시 명시
