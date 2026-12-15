/**
 * 새출발케어 — 월별 체크리스트
 * 각 항목: { id, text, type: '신청'|'서류'|'점검'|'업데이트', track: 'youth'|'senior'|'both', policyIds: [] }
 * track이 'both'인 항목은 어느 트랙에서든 보입니다.
 * policyIds는 data/policies.js의 id와 일치해야 합니다(테스트로 검증).
 */
(function (root, factory) {
  var data = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = data;
  }
  if (root) {
    root.SAECHULBAL = root.SAECHULBAL || {};
    Object.keys(data).forEach(function (key) {
      root.SAECHULBAL[key] = data[key];
    });
  }
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null, function () {
  'use strict';

  var CHECKLISTS = {
    1: [
      { id: 'm1-1', text: '작년 소득으로 올해 기준중위소득·학자금 구간이 바뀌었는지 확인', type: '점검', track: 'both', policyIds: ['college_fund', 'kukchwi'] },
      { id: 'm1-2', text: '국민내일배움카드 발급(5년 300만 원) 또는 올해 훈련과정 계획 세우기', type: '신청', track: 'both', policyIds: ['tomorrow_card'] },
      { id: 'm1-3', text: '보호종료 당해연도라면 자립정착금 사용계획서·통장사본 준비', type: '서류', track: 'youth', policyIds: ['settlement_fund'] },
      { id: 'm1-4', text: '연말정산용 IRP·연금저축 납입증명서 회사 제출, 900만 원 한도 확인', type: '서류', track: 'senior', policyIds: ['irp_tax'] },
      { id: 'm1-5', text: '올해 퇴직 예정이면 생애경력설계·전직스쿨 일정 확인', type: '신청', track: 'senior', policyIds: ['senior_center'] }
    ],
    2: [
      { id: 'm2-1', text: '국가장학금 1학기 2차 신청(2월 3일~3월 17일) — 재학생은 1차 원칙, 2차는 재학 중 2회', type: '신청', track: 'youth', policyIds: ['college_fund'] },
      { id: 'm2-2', text: '자립수당 신규 신청(보호종료 예정이면 종료 전 30일 이내)', type: '신청', track: 'youth', policyIds: ['self_reliance_allowance'] },
      { id: 'm2-3', text: '서울 거주자라면 가치동행일자리 기초교육 이수·1차 공동모집 지원', type: '신청', track: 'senior', policyIds: ['seoul_50plus'] },
      { id: 'm2-4', text: '퇴직했다면 이직확인서 제출 요청하고 고용24에서 구직신청', type: '신청', track: 'senior', policyIds: ['unemployment'] },
      { id: 'm2-5', text: '첫 지역보험료 고지서가 왔는지 확인 — 임의계속가입 신청기한은 납부기한+2개월', type: '점검', track: 'senior', policyIds: ['nhis_continue'] }
    ],
    3: [
      { id: 'm3-1', text: '새 학기 등록금 고지서와 국가장학금 반영액 대조', type: '점검', track: 'youth', policyIds: ['college_fund'] },
      { id: 'm3-2', text: '디딤씨앗통장 잔액과 사용 용도(학자금·주거) 충족 여부 확인', type: '점검', track: 'youth', policyIds: ['didim_seed'] },
      { id: 'm3-3', text: '퇴직금 IRP 이체가 끝났는지, 원천징수영수증 보관 확인', type: '서류', track: 'senior', policyIds: ['irp_tax'] },
      { id: 'm3-4', text: '실업급여 실업인정일 지키고 재취업 활동 기록하기', type: '점검', track: 'senior', policyIds: ['unemployment'] },
      { id: 'm3-5', text: '중장년내일센터 1:1 상담 신청, 경력기술서 초안 만들기', type: '신청', track: 'senior', policyIds: ['senior_center'] }
    ],
    4: [
      { id: 'm4-1', text: '분기 데이터 검수 확인 — 새출발케어 2026 Q2 갱신 전 점검', type: '업데이트', track: 'both', policyIds: [] },
      { id: 'm4-2', text: '의료비 지원(60개월) 신청을 자립수당과 함께 넣었는지 확인', type: '신청', track: 'youth', policyIds: ['medical_support'] },
      { id: 'm4-3', text: 'LH 유스타트 수시모집 공고 확인 — 물량 차면 조기 마감', type: '신청', track: 'youth', policyIds: ['lh_housing'] },
      { id: 'm4-4', text: '서울 가치동행일자리 2차 공동모집(4월) 지원', type: '신청', track: 'senior', policyIds: ['seoul_50plus'] },
      { id: 'm4-5', text: '조기재취업수당 청구 시점(재취업 12개월 뒤) 계산해 두기', type: '점검', track: 'senior', policyIds: ['unemployment'] }
    ],
    5: [
      { id: 'm5-1', text: '2학기 국가장학금 1차 신청(5월 말~6월 말) 알림 맞춰 두기', type: '신청', track: 'youth', policyIds: ['college_fund'] },
      { id: 'm5-2', text: '자립수당 60회차까지 몇 달 남았는지 확인(소급 없음)', type: '점검', track: 'youth', policyIds: ['self_reliance_allowance'] },
      { id: 'm5-3', text: '청년미래적금 3차 모집 공지 확인 — 2027년 예산 확정 후', type: '점검', track: 'youth', policyIds: ['youth_future_savings'] },
      { id: 'm5-4', text: '국민연금 예상연금 조회하고 조기·연기 손익분기 계산해 보기', type: '점검', track: 'senior', policyIds: ['nps_timing'] },
      { id: 'm5-5', text: '내일배움카드로 수강할 훈련과정 고용24에서 검색·수강신청', type: '신청', track: 'both', policyIds: ['tomorrow_card'] }
    ],
    6: [
      { id: 'm6-1', text: '2학기 등록 예정이면 학자금대출·장학금 중복 여부 확인', type: '점검', track: 'youth', policyIds: ['college_fund'] },
      { id: 'm6-2', text: '보호종료 5년이 다가오면 자립수당·주거·의료비 잔여 기간 정리', type: '점검', track: 'youth', policyIds: ['self_reliance_allowance', 'lh_housing', 'medical_support'] },
      { id: 'm6-3', text: '65세가 되는 해라면 기초연금 모의계산(소득인정액) 해 보기', type: '점검', track: 'senior', policyIds: ['basic_pension'] },
      { id: 'm6-4', text: '퇴직 1년이 지났다면 실업급여 남은 일수·조기재취업수당 정리', type: '점검', track: 'senior', policyIds: ['unemployment'] },
      { id: 'm6-5', text: '주택연금 예상연금 조회(부부 연소자 나이·공시가 기준)', type: '점검', track: 'senior', policyIds: ['housing_pension'] }
    ],
    7: [
      { id: 'm7-1', text: '하반기 훈련과정 개강 일정 확인, K-디지털 트레이닝 지원 여부 보기', type: '신청', track: 'both', policyIds: ['tomorrow_card'] },
      { id: 'm7-2', text: '여름방학 동안 자립정착금 사용계획(주거·학자금) 점검', type: '점검', track: 'youth', policyIds: ['settlement_fund'] },
      { id: 'm7-3', text: '국민취업지원제도 참여 중이면 취업활동계획 이행 보고', type: '점검', track: 'both', policyIds: ['kukchwi'] },
      { id: 'm7-4', text: '건강보험 임의계속가입 36개월이 끝나가는지 확인', type: '점검', track: 'senior', policyIds: ['nhis_continue'] },
      { id: 'm7-5', text: '기초연금 우대형 주택연금 대상(기초연금 수급+1주택 2.5억 미만)인지 확인', type: '점검', track: 'senior', policyIds: ['housing_pension', 'basic_pension'] }
    ],
    8: [
      { id: 'm8-1', text: '2학기 국가장학금 2차 신청(8월 중순~9월 중순)', type: '신청', track: 'youth', policyIds: ['college_fund'] },
      { id: 'm8-2', text: '2학기 등록금 납부 전 장학금 반영 확인', type: '서류', track: 'youth', policyIds: ['college_fund'] },
      { id: 'm8-3', text: '60세 전이라면 60세 이후 임의계속가입·조기수령 순서 미리 정하기', type: '점검', track: 'senior', policyIds: ['nps_voluntary', 'nps_timing'] },
      { id: 'm8-4', text: '서울 50플러스 하반기 일자리·교육 공고 확인', type: '신청', track: 'senior', policyIds: ['seoul_50plus'] },
      { id: 'm8-5', text: 'IRP 추가납입 시작해 연 900만 원 세액공제 채우기', type: '신청', track: 'senior', policyIds: ['irp_tax'] }
    ],
    9: [
      { id: 'm9-1', text: '국가장학금 2학기 2차 마감 전 서류완료·가구원 동의 확인', type: '서류', track: 'youth', policyIds: ['college_fund'] },
      { id: 'm9-2', text: '만 24세 도달 전 디딤씨앗통장 전액 인출 계획 세우기', type: '점검', track: 'youth', policyIds: ['didim_seed'] },
      { id: 'm9-3', text: '65세 생일 두 달 전이면 기초연금 신청 일정 잡기(한 달 전부터)', type: '신청', track: 'senior', policyIds: ['basic_pension'] },
      { id: 'm9-4', text: '국민연금 연기·조기 신청서 제출 시점 확정', type: '신청', track: 'senior', policyIds: ['nps_timing'] },
      { id: 'm9-5', text: '내일배움카드 잔액과 유효기간(발급 5년) 확인', type: '점검', track: 'both', policyIds: ['tomorrow_card'] }
    ],
    10: [
      { id: 'm10-1', text: '청년미래적금 다음 모집 공지 확인(3차는 2027년 예산 확정 후)', type: '점검', track: 'youth', policyIds: ['youth_future_savings'] },
      { id: 'm10-2', text: '자립정착금 사용계획서 집행 내역 정리해 두기', type: '서류', track: 'youth', policyIds: ['settlement_fund'] },
      { id: 'm10-3', text: '연말까지 IRP·연금저축 900만 원 한도 채우기', type: '신청', track: 'senior', policyIds: ['irp_tax'] },
      { id: 'm10-4', text: '퇴직연금·IRP 수령 방식(연금 vs 일시금) 상담', type: '점검', track: 'senior', policyIds: ['irp_tax'] },
      { id: 'm10-5', text: '실업급여 12개월 창이 끝나기 전 남은 일수 확인', type: '점검', track: 'senior', policyIds: ['unemployment'] }
    ],
    11: [
      { id: 'm11-1', text: '국가장학금 1학기 1차 신청(11월 말~12월 말) — 재학생은 이때가 원칙', type: '신청', track: 'youth', policyIds: ['college_fund'] },
      { id: 'm11-2', text: '자립수당 60회차·의료비 60개월 종료 시점 확인', type: '점검', track: 'youth', policyIds: ['self_reliance_allowance', 'medical_support'] },
      { id: 'm11-3', text: '건강보험 임의계속가입 36개월 만료 시 지역보험료 예상액 확인', type: '점검', track: 'senior', policyIds: ['nhis_continue'] },
      { id: 'm11-4', text: '주택연금·기초연금 신청 서류 미리 준비(등기부·가족관계증명서)', type: '서류', track: 'senior', policyIds: ['housing_pension', 'basic_pension'] },
      { id: 'm11-5', text: '중장년내일센터 재도약 프로그램·채용 연계 신청', type: '신청', track: 'senior', policyIds: ['senior_center'] }
    ],
    12: [
      { id: 'm12-1', text: '새출발케어 2027 Q1 갱신 내용 확인(3개월 주기 검수)', type: '업데이트', track: 'both', policyIds: [] },
      { id: 'm12-2', text: 'IRP·연금저축 납입 12월 31일 마감 전 이체', type: '신청', track: 'both', policyIds: ['irp_tax'] },
      { id: 'm12-3', text: '내년도 국가장학금·자립지원 사업 공고 미리 확인', type: '점검', track: 'youth', policyIds: ['college_fund', 'self_reliance_allowance'] },
      { id: 'm12-4', text: '올해 받은 지원(자립수당·구직촉진수당 등) 정산·증빙 보관', type: '서류', track: 'both', policyIds: ['self_reliance_allowance', 'kukchwi'] },
      { id: 'm12-5', text: '내년 소득·재산 변동으로 기초연금·건보료가 바뀔 수 있는지 점검', type: '점검', track: 'senior', policyIds: ['basic_pension', 'nhis_continue'] }
    ]
  };

  return { CHECKLISTS: CHECKLISTS };
});
