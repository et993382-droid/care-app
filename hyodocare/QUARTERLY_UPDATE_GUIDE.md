# 분기 업데이트 가이드 (3개월 주기)

효도케어는 **3개월마다 데이터만 갈아 끼우는 구조**입니다. 코드는 건드릴 일이 거의 없고, 아래 순서만 지키면 됩니다.

| 단계 | 언제 | 하는 일 | 소요 |
|---|---|---|---|
| 0 | 검수일 D-7 | 바뀐 제도 뉴스·공단 공지 수집 | 30분 |
| 1 | D-1 | `data/meta.js` 분기·날짜·버전 갱신 | 10분 |
| 2 | D | 정책 수치 재확인 → `data/policies.js` | 2~3시간 |
| 3 | D | 체크리스트·분기 내역 → `checklists.js`, `quarterly.js` | 1시간 |
| 4 | D | `node tests/validate-data.mjs` 통과 | 2분 |
| 5 | D | 브라우저 확인 + 스크린샷 | 20분 |
| 6 | D+1 | 커밋·태그·배포 | 10분 |

---

## 0. 무엇이 바뀌는지 먼저 찾기

분기마다 거의 항상 바뀌는 것:

- **매년 1월**: 장기요양 수가·월 한도액 고시, 기초연금 선정기준액·기준연금액, 기준중위소득, 장기요양보험료율, 건강보험 본인부담상한액
- **매년 3월**: 치매정책 사업안내(검사비·치료관리비 소득기준), 노인보건복지사업안내(노인맞춤돌봄·응급안전안심)
- **매년 7월**: 재난적 의료비 기준 개정, 하반기 건강보험 보장성 변경
- **매년 11~12월**: 다음 해 장기요양위원회 의결(보험료율·수가), 연말정산 개정, 산정특례 본인부담률
- **수시**: 지자체 자체 사업(치매안심센터 조호물품·쉼터), 복지로 신규 서비스, 법 개정(노인장기요양보험법·치매관리법)

확인 채널:

- 보건복지부 고시·보도자료: <https://www.mohw.go.kr> (정보 → 법령 → 훈령/예규/고시/지침)
- 노인장기요양보험: <https://www.longtermcare.or.kr> (월 한도액·수가, 인정절차)
- 국민건강보험공단: <https://www.nhis.or.kr> (본인부담상한제·재난적의료비·감경)
- 중앙치매센터: <https://www.nid.or.kr> / <https://www.nmc.or.kr> (치매정책 사업안내, 시설정보)
- 복지로 보조금24: <https://www.gov.kr/portal/rcvfvrSvc/dtlEx/…> (서비스별 대상·서류)
- 국가법령정보센터: <https://www.law.go.kr> (고시 원문, 법 개정 시행일)

---

## 1. `data/meta.js` — 먼저 이 다섯 줄

```js
dataVersion: '2027.1.0',        // 연도.분기.수정
currentQuarter: '2027 Q1',
currentQuarterLabel: '2027년 1분기',
lastReviewedAt: '2027-03-15',
nextReviewAt: '2027-06-15',     // lastReviewedAt + 3개월 (테스트가 검사)
```

같은 파일에서 함께 손볼 것:

- `ltc2026` → `ltc2027`로 이름을 바꾸고 **모든 참조를 수정** (`src/app.js`의 `homeLimitForGrade` 1곳, `tests/validate-data.mjs`의 수치 검사 3곳). 이름을 유지하고 값만 바꿔도 동작하지만, 연도를 이름에 남기면 틀린 값이 굳기 쉽습니다.
  - 확인: `grep -rn "ltc2026" src tests data` — 결과가 0건이어야 깔끔합니다.
  - `homeMonthlyLimit`, `homeLimitRows`, `welfareEquipYearLimit`, `facilityDaily`, `dayNightDaily`, `visitCare`, `insuranceRate`
- `copay2026` (감경률은 고시 개정이 드물어 대부분 그대로)
- `medianIncome` (새해 고시 금액), `incomeTable` (120%·140% 환산액)
- `benefitCaps` (치매치료관리비·기초연금·상한제 등 대표 금액)
- `transitionPoints` (만 60·65세 문구에 금액이 들어 있으면 함께 수정)
- `contacts` (번호가 바뀌면)

> `incomeTable`은 `medianIncome`에서 계산해도 되지만, 사업안내에 적힌 **반올림된 금액**을 그대로 쓰는 편이 현장 안내와 일치합니다.

---

## 2. `data/policies.js` — 정책별로 이 순서

1. **`benefit`**: 대표 수치(한도·본인부담률·지원액). 여기부터 고칩니다.
2. **`table`**: 등급별·구간별 표. `head` 열 수와 각 `rows` 열 수가 같아야 합니다(테스트).
3. **`docs`**: 서류가 바뀌면 `type`도 함께 조정 (`required` / `conditional` / `check`).
4. **`caution`**: 폐지·변경된 함정을 지우고 새 함정을 넣습니다. **작년 주의사항이 남아 있으면 사용자가 잘못된 판단을 합니다.**
5. **`overlapTags`**: 중복 지원 제한이 풀리거나 생기면 수정.
6. **`localOverrides`**: 지역 안내. 금액을 쓰지 말고 "어디에 물어볼지"로 유지합니다.
7. **`verifiedQuarter`**: `META.currentQuarter`와 같아야 합니다(테스트).

정책을 **추가**할 때: `docs`, `overlapTags`, `localOverrides`(해당 regionType의 모든 키 + `default`), `verifiedQuarter`까지 채워야 테스트를 통과합니다. `localOverrides` 키는 `regionType`이 `nhis`면 `nhis_seoul`·`nhis_gyeonggi`·`nhis_other`, `welfare`면 `seoul_dongjak`·`seoul_gwanak`·`seoul_seocho`·`gyeonggi_yangpyeong`·`other`입니다.

정책을 **삭제**할 때: `data/checklists.js`·`data/quarterly.js`·`META.transitionPoints`에서 그 ID를 먼저 지워야 합니다(없는 ID를 참조하면 테스트 실패).

---

## 3. `data/checklists.js` — 계절성과 기한

- 월별 3~6개, 전체 항목 ID는 중복 금지.
- 새 정책을 넣었으면 **최소 한 달에 연결**합니다(연결 안 하면 경고).
- 매년 반복되는 고정 항목: 1월(새 수가·연말정산), 3월(통합돌봄·검진), 5월(가정의 달 검진), 6월(만 65세 기초연금), 9월(추석·갱신), 12월(산정특례·연말정산).
- 날짜가 걸린 항목은 "90일 전", "생일 1개월 전", "퇴원 후 180일"처럼 **상대 기한**으로 씁니다. 절대 날짜를 넣으면 다음 해에 틀립니다.

## 4. `data/quarterly.js` — 지난 분기 정리 + 다음 분기 예약

1. 직전 `next` 항목을 `current`로 바꾸고 `reviewedAt`을 채웁니다.
2. 기존 `current`는 `past`로 내립니다. **`current`는 항상 1개**(테스트).
3. `updates[]`는 실제로 바뀐 것만 3~5개. 각 항목에 `policyIds` 필수.
4. `pushes[]`는 사용자에게 보낼 알림 문구. `body`는 90자 이내 권장(경고).
5. 새 `next` 분기를 추가하고 `reviewedAt: null`로 둡니다.

---

## 5. 검증

```bash
node tests/validate-data.mjs
```

- **오류(errors)**는 반드시 0으로. 배포 금지.
- **경고(warnings)**는 판단해서 처리: 체크리스트 미연결 정책, 90자 초과 문장, 필수 서류 없음 등.

브라우저 확인 체크리스트:

- [ ] 로드맵: 카드 수·필터(단계/등급/소득)·검색이 정상
- [ ] 어르신 상태: 나이를 넣으면 만 60·65세 배너가 뜨고, 등급을 고르면 단계가 자동 선택
- [ ] 요약 바: 재가 월 한도·본인부담률이 등급/소득에 따라 바뀜
- [ ] 상세 시트: 공식 링크가 새 창으로 열리고, 서류·표·주의가 모두 보임
- [ ] 체크리스트: 오늘 달이 기본 선택, 체크 후 새로고침해도 유지, 완료율 반영
- [ ] 분기알림: 현재 분기에 '검수' 표시, 탭 전환 정상
- [ ] 관심정책: 저장 → 상태 토글 → 메모 입력 후 새로고침 유지
- [ ] 제보: 접수 → 제보 내역에 표시 → 새로고침 유지
- [ ] 콘솔 오류 0건 (개발자도구 Console)

스크린샷은 `browser/` 폴더 규칙(저장소에는 넣지 않음)에 따라 별도 보관합니다.

---

## 6. 커밋·버전

```bash
git add -A
git commit -m "data: 2027 Q1 검수 반영 (수가·기초연금·중위소득)"
git tag -a v2027.1.0 -m "2027 Q1 검수"
git push origin main --tags
```

- `dataVersion` 규칙: `연도.분기.수정` (예: `2026.4.0` → `2027.1.0`, 같은 분기 안 수정은 `.1`)
- 커밋 접두어: `data:`(데이터), `feat:`(기능), `fix:`(오류), `docs:`(문서)

---

## 자주 하는 실수

| 실수 | 결과 | 예방 |
|---|---|---|
| `verifiedQuarter`를 안 바꿈 | 테스트 실패 | 정책 전체 검색·바꾸기 |
| `nextReviewAt`을 손으로 어긋나게 씀 | 테스트 실패 | `lastReviewedAt + 3개월` 규칙 |
| 지역 키를 하나 빠뜨림 | 특정 지역에서 안내 문구가 빔 | 테스트가 잡아 줌 |
| 새 정책 ID를 체크리스트에 연결 안 함 | 경고, 노출 감소 | 추가 직후 체크리스트에 1건 |
| 지난 분기 `current`를 안 내림 | 테스트 실패(current 2개) | quarterly 맨 위부터 정리 |
| 절대 날짜를 체크리스트에 씀 | 다음 해에 틀린 안내 | 상대 기한으로 작성 |
| 지자체 금액을 단정해 씀 | 민원·오안내 | "센터 확인" 문구 유지 |
