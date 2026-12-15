# 3개월 주기 업데이트 가이드

든든케어는 **분기마다(1·4·7·10월 중순)** 정책 수치와 일정을 다시 확인하고 갱신합니다.
한 번에 2~3시간이면 끝나도록 순서를 고정했습니다.

---

## 0. 준비 (10분)

1. `node tests/validate-data.mjs` 로 현재 상태가 통과하는지 먼저 확인합니다.
2. 지난 분기 제보 목록을 봅니다.
   - 앱 → **분기알림** 탭 → "내 제보 내역" (기기 저장)
   - 저장 위치: 브라우저 localStorage `dundeuncare.v1` → `reports`
3. 검수 기준일을 정합니다(예: 2027-03-15).

## 1. 기준 분기 먼저 바꾸기 (5분)

`data/meta.js`

```js
currentQuarter: '2027 Q1',
currentQuarterLabel: '2027년 1분기',
lastReviewedAt: '2027-03-15',
nextReviewAt: '2027-06-15',
```

- `tests/validate-data.mjs`는 **모든 정책의 `verifiedQuarter`가 `currentQuarter`와 같은지** 검사합니다.
  → 정책을 손보지 않아도 `verifiedQuarter`는 새 분기로 바꿔야 테스트가 통과합니다(다시 확인했다는 뜻).
- `medianIncome2026`도 새해 고시로 갱신합니다(아래 표).

## 2. 반드시 다시 확인하는 수치 (60~90분)

| 확인 대상 | 어디서 | 바뀌면 고칠 파일 |
| --- | --- | --- |
| 기준중위소득(가구원별) | 보건복지부 고시·복지로 | `data/meta.js` `medianIncome2026`, `index.html` 힌트 문구 |
| 발달재활서비스 총 구매력·본인부담·기준단가 | 보건복지부 장애아동가족지원 사업안내 | `policies.js` `dev_rehab` (benefit/table/localOverrides) |
| 언어발달지원 바우처액 | 보건복지부 언어발달지원 | `lang_dev` |
| 장애아동수당·장애수당·장애인연금 | 보건복지부 장애인연금 사업안내 | `child_allowance`, `adult_transition` |
| 장애아 보육료·방과후 보육료 단가 | 보육사업안내·중앙육아종합지원센터 | `childcare_fee`, `afterschool_childcare` |
| 활동지원 단가·구간 한도·본인부담 상한 | 보건복지부 고시 | `activity_support` (table 포함) |
| 방과후활동서비스 시간·단가 | 보건복지부 사업안내 | `afterschool_activity` |
| 장애아가족 양육지원 시간·본인부담 | 중앙장애아동·발달장애인지원센터 | `family_care_support` |
| 긴급돌봄 이용일수·이용료(2027.3.30 법 시행) | 보건복지부 고시·지역센터 | `emergency_care` |
| 부모상담 바우처·부모교육 과정 | 보건복지부·지역발달장애인지원센터 | `parent_counseling`, `parent_education` |
| 보조기기 교부 품목·한도 / 건강보험 급여 | 복지부 보도자료·공단 | `assistive_device` |
| 신변처리용품 지원 한도(서울) | 서울복지포털 | `incontinence_supplies` |
| 입학준비금 금액·신청기간 | 서울시교육청·제로페이 | `school_entry_fund` |
| 공공요금 감면율·연말정산 공제 | 복지부 공공요금 감면·국세청 | `utility_relief` |
| 공공후견 지원 단가 | 복지부 사업안내 | `public_guardianship` |
| 특수교육대상자 접수·결과 일정 | 관할 교육지원청 공고 | `special_edu_placement` `localOverrides` |

## 3. 일정·절차 바뀐 곳 반영 (30분)

- `data/checklists.js`: 접수 시기·서류가 바뀐 달의 항목을 고칩니다. 항목 ID(`m12-3`)는 유지하면 사용자의 체크 상태가 보존됩니다.
  - 새 항목은 새 ID(`m3-5`)로 추가하고, 없어진 항목은 삭제합니다.
- `data/policies.js` `docs`: 서류가 새로 생기거나 없어지면 목록을 고칩니다. `type`은 `required`(필수)/`conditional`(해당 시)/`check`(기관 확인) 중 하나입니다.
- `data/policies.js` `localOverrides`: 지역 창구·접수일이 바뀌면 해당 지역 키만 고칩니다. 키는 `meta.js`의 지역 ID와 일치해야 합니다.

## 4. 분기 데이터 추가 (20분)

`data/quarterly.js`

1. 지난 분기 `status: 'current'` → `'past'`로 변경
2. 새 분기 객체를 추가하고 `status: 'current'`
3. 다음 분기 미리보기 객체를 `status: 'next'`로 추가(선택)
4. `updates[]`에는 실제로 바뀐 것만, `pushes[]`에는 사용자에게 보낼 알림 문구를 2~3개

```js
{
  quarter: '2027 Q1',
  label: '2027년 1분기',
  status: 'current',
  reviewedAt: '2027-03-15',
  title: '2027년 개편 단가·입학준비금 신청 개시',
  updates: [{ text: '...', policyIds: ['dev_rehab'] }],
  pushes: [{ target: '전체 부모', title: '...', body: '...' }]
}
```

> 테스트는 "현재 분기 1개"와 "해당 연도 Q1~Q4 존재"를 검사합니다.

## 5. 정책 추가·삭제 (필요 시)

새 정책을 넣을 때 `policies.js`에 필요한 필드:

```js
{
  id: '영문_스네이크', name, categories: [], stages: [], stageLabel,
  ageMin, ageMax, regTypes, incomeTypes, regionType: 'welfare'|'edu'|'national',
  timing, timingType: 'always'|'urgent'|'deadline'|'transition',
  summary, benefit, highlights: ['한 줄 요약'],
  channel, officialUrl, urlLabel,
  docs: [{ label, type, note }], overlapTags: [], ageRules: [],
  caution, table: { title, head, rows } | 생략,
  verifiedQuarter: META.currentQuarter,
  localOverrides: { default: '...', ...지역키 }
}
```

- 정책 수는 **18~20개**를 유지합니다(테스트가 검사). 늘리려면 테스트의 범위도 함께 조정하세요.
- 새 정책은 `checklists.js` 또는 `quarterly.js`에서 최소 한 번 참조되게 넣으면 사용자가 발견하기 쉽습니다.

## 6. 검증 (15분)

```bash
node tests/validate-data.mjs
python3 -m http.server 8080   # 확인 후 Ctrl+C로 반드시 종료
```

브라우저 콘솔 에러 0건 + README의 수동 체크 6개를 확인합니다.
스크린샷을 남기려면 `browser/` 폴더에 저장합니다(48시간 후 정리되므로 오래 보관할 것은 다른 경로로).

## 7. 커밋·배포

```bash
git add -A
git commit -m "data: 2027 Q1 분기 검수 (기준중위소득·바우처 단가 반영)"
git tag -a v2027.1 -m "2027 Q1 데이터"
git push origin main --tags
```

GitHub Pages를 쓰면 `main` 푸시만으로 반영됩니다(1~2분).

---

## 분기별로 특히 달라지는 것

| 분기 | 주요 변동 |
| --- | --- |
| 1분기(1~3월) | 새해 기준중위소득·바우처 단가·연금액, 발달재활 집중모집, 3월 학교 관련서비스 신청, 연말정산 |
| 2분기(4~6월) | 추경 추가모집, 여름방학 돌봄·방과후 보육료, 긴급돌봄 예약 |
| 3분기(7~9월) | 7월 시행 제도, 차기 학년도 특수교육 접수(교육청별 6~9월), 내년 예산안 |
| 4분기(10~12월) | 초등 입학 마감·배치 결과, 만 9·18세 전환, 연말 바우처 소멸, 입학준비금 사용 마감 |

## 자주 하는 실수

- `verifiedQuarter`를 안 바꿔 테스트 실패 → 모든 정책을 다시 확인하지 않았어도 새 분기로 표기.
- 지역 키 오타(`seoul_dongjak` → `seoul_dongjak_gu`) → 테스트가 잡습니다.
- `checklists.js` 항목 ID를 바꿔 사용자의 체크가 초기화됨 → 기존 ID 유지.
- 공식 URL이 개편으로 404 → `docs/SOURCES.md`의 대체 URL(복지로·정부24)로 교체.
