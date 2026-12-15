/**
 * 늘품 · 우리집 — 월별 체크리스트
 * 각 항목: { id, text, type: '신청'|'서류'|'점검'|'업데이트', stages: ['prep','living','victim','single'], policyIds: [] }
 * stages에 든 단계에서만 보입니다. policyIds는 data/policies.js의 id와 일치해야 합니다(테스트로 검증).
 */
(function (root, factory) {
  var data = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = data;
  }
  if (root) {
    root.NEULPUM_APP = root.NEULPUM_APP || {};
    Object.keys(data).forEach(function (key) {
      root.NEULPUM_APP[key] = data[key];
    });
  }
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null, function () {
  'use strict';

  var CHECKLISTS = {
    1: [
      { id: 'm1-1', text: '올해 계약 예정이면 안심전세앱에서 주소·보증금으로 위험도 진단', type: '점검', stages: ['prep'], policyIds: ['prevent-checkup'] },
      { id: 'm1-2', text: '보증·전세대출 만기일을 달력에 표시하고 갱신 서류 미리 확인', type: '점검', stages: ['living'], policyIds: ['deposit-guarantee', 'contract-renewal'] },
      { id: 'm1-3', text: '피해를 알게 됐다면 결정 신청서·계약서 사본부터 준비', type: '서류', stages: ['victim'], policyIds: ['fraud-victim-decision'] },
      { id: 'm1-4', text: '주거급여 수급자는 소득·재산 변동을 1월 안에 신고', type: '신청', stages: ['single'], policyIds: ['housing-benefit'] }
    ],
    2: [
      { id: 'm2-1', text: '잔금일과 전입신고일을 같은 날로 확정하고 확정일자 계획 세우기', type: '점검', stages: ['prep'], policyIds: ['move-in-fixed-date'] },
      { id: 'm2-2', text: '계약만료 6개월 전이면 갱신거절·조건변경 통지 창이 열렸는지 확인', type: '점검', stages: ['living'], policyIds: ['contract-renewal'] },
      { id: 'm2-3', text: '경매 통지서에서 배당요구 종기일을 찾아 달력에 표시', type: '점검', stages: ['victim'], policyIds: ['lease-registration', 'small-tenant-priority'] },
      { id: 'm2-4', text: '청년월세 모집(3월 말 예정)과 LH 청년 매입임대 1분기 공고를 함께 확인', type: '점검', stages: ['single'], policyIds: ['youth-monthly-rent', 'youth-housing-lh'] }
    ],
    3: [
      { id: 'm3-1', text: '잔금 전 안심전세앱 사전한도심사로 반환보증 가입 가능 여부 확인', type: '신청', stages: ['prep'], policyIds: ['deposit-guarantee', 'prevent-checkup'] },
      { id: 'm3-2', text: '보증을 갱신했다면 보증서·납부 영수증으로 보증료 지원 신청', type: '신청', stages: ['living'], policyIds: ['guarantee-fee-support'] },
      { id: 'm3-3', text: '계약이 끝났는데 보증금을 못 받았다면 전자소송으로 임차권등기명령 접수', type: '신청', stages: ['victim'], policyIds: ['lease-registration'] },
      { id: 'm3-4', text: '청년월세 신청(3월 30일 시작) — 소득·재산 서류 준비', type: '신청', stages: ['single'], policyIds: ['youth-monthly-rent'] }
    ],
    4: [
      { id: 'm4-1', text: '버팀목 대출 한도·금리를 수탁은행에서 사전 상담', type: '신청', stages: ['prep'], policyIds: ['beotimmok'] },
      { id: 'm4-2', text: '이사했다면 전입신고·확정일자·임대차신고를 모두 마쳤는지 확인', type: '점검', stages: ['living'], policyIds: ['move-in-fixed-date'] },
      { id: 'm4-3', text: '경·공매 유예·정지를 법원·세무서에 신청하고 접수증 보관', type: '신청', stages: ['victim'], policyIds: ['fraud-victim-decision'] },
      { id: 'm4-4', text: '공동주택 공시가격이 새로 공시되면 보증 가입 한도(공시가 126%) 다시 계산', type: '점검', stages: ['single'], policyIds: ['deposit-guarantee'] }
    ],
    5: [
      { id: 'm5-1', text: '계약서에 "반환보증 가입 불가 시 계약 해제" 특약을 넣었는지 확인', type: '서류', stages: ['prep'], policyIds: ['prevent-checkup', 'deposit-guarantee'] },
      { id: 'm5-2', text: '계약일부터 30일 안에 주택임대차 신고를 했는지 확인', type: '신청', stages: ['living'], policyIds: ['move-in-fixed-date'] },
      { id: 'm5-3', text: '특별법 유효기간(2027-05-31) 전에 피해자 결정 신청을 접수', type: '신청', stages: ['victim'], policyIds: ['fraud-victim-decision'] },
      { id: 'm5-4', text: '청년월세 접수 마감(5월 29일) 전에 복지로에서 신청', type: '신청', stages: ['single'], policyIds: ['youth-monthly-rent'] }
    ],
    6: [
      { id: 'm6-1', text: '이사 일정이 있으면 새 집 등기부등본·건축물대장부터 확인', type: '점검', stages: ['prep'], policyIds: ['prevent-checkup'] },
      { id: 'm6-2', text: '만료 2개월 전이면 갱신·해지 통지를 내용증명으로 발송', type: '신청', stages: ['living'], policyIds: ['contract-renewal', 'lease-registration'] },
      { id: 'm6-3', text: '피해자 결정 후 LH에 주택매입 사전협의를 신청', type: '신청', stages: ['victim'], policyIds: ['lh-buyback'] },
      { id: 'm6-4', text: '이사 후 새 주소지에서 주거급여를 다시 신청했는지 확인', type: '신청', stages: ['single'], policyIds: ['housing-benefit'] }
    ],
    7: [
      { id: 'm7-1', text: '보증에 가입했다면 보증료 납부 영수증을 챙겨 지원 신청', type: '신청', stages: ['prep'], policyIds: ['guarantee-fee-support'] },
      { id: 'm7-2', text: '보증금 반환 청구 내용증명을 보내고 배달증명 보관', type: '서류', stages: ['living'], policyIds: ['contract-renewal', 'lease-registration'] },
      { id: 'm7-3', text: '피해자 결정일부터 3년 안에 지원(금융·주거) 신청 시점 정리', type: '점검', stages: ['victim'], policyIds: ['fraud-victim-decision', 'victim-finance'] },
      { id: 'm7-4', text: '1인가구 안심홈세트(초인종·홈캠) 신청', type: '신청', stages: ['single'], policyIds: ['single-household-seoul'] }
    ],
    8: [
      { id: 'm8-1', text: '하반기 이사·계약 예정이면 자금 계획(버팀목·이자지원) 다시 계산', type: '점검', stages: ['prep'], policyIds: ['beotimmok', 'seoul-youth-interest'] },
      { id: 'm8-2', text: '묵시적 갱신 상태라면 해지통지 후 3개월 규칙 확인 — 다툼이 있으면 분쟁조정 검토', type: '점검', stages: ['living'], policyIds: ['contract-renewal', 'lease-registration', 'lease-dispute'] },
      { id: 'm8-3', text: '경매 매각기일이 잡혔는지 법원 사건 조회로 확인', type: '점검', stages: ['victim'], policyIds: ['fraud-victim-decision'] },
      { id: 'm8-4', text: '전월세 안심계약 도움서비스(주거안심매니저) 예약', type: '신청', stages: ['single'], policyIds: ['single-household-seoul'] }
    ],
    9: [
      { id: 'm9-1', text: '안심전세앱 개편 내용(전세가율 3단계·임대인 동의) 확인', type: '업데이트', stages: ['prep'], policyIds: ['prevent-checkup'] },
      { id: 'm9-2', text: '만기 6개월 전 알림을 걸고 갱신거절 통지 여부 결정', type: '점검', stages: ['living'], policyIds: ['contract-renewal'] },
      { id: 'm9-3', text: '퇴거가 급하면 전세피해지원센터에 긴급주거지원 신청', type: '신청', stages: ['victim'], policyIds: ['emergency-housing'] },
      { id: 'm9-4', text: '청년월세 선정자 발표(9월 14일) 확인 — 5월분부터 소급 지급', type: '점검', stages: ['single'], policyIds: ['youth-monthly-rent'] }
    ],
    10: [
      { id: 'm10-1', text: '겨울 이사 예정이면 난방·수리 상태와 관리비를 계약 전 확인', type: '점검', stages: ['prep'], policyIds: ['prevent-checkup'] },
      { id: 'm10-2', text: '보증 갱신 서류(계약서·전입세대확인서) 미리 발급', type: '서류', stages: ['living'], policyIds: ['deposit-guarantee'] },
      { id: 'm10-3', text: '2026년 11월 13일 시행 최소보장제도·피해주택 직접 매입 내용 확인', type: '업데이트', stages: ['victim'], policyIds: ['fraud-victim-decision', 'lh-buyback'] },
      { id: 'm10-4', text: '동절기 긴급복지 연료비(월 15만 원) 대상인지 확인', type: '점검', stages: ['single'], policyIds: ['emergency-housing'] }
    ],
    11: [
      { id: 'm11-1', text: '연말 잔금·이사 일정과 자금 인출일을 맞춰 확인', type: '점검', stages: ['prep'], policyIds: ['beotimmok', 'move-in-fixed-date'] },
      { id: 'm11-2', text: '계약만료가 다가오면 갱신요구권 행사 여부를 서면으로 결정', type: '신청', stages: ['living'], policyIds: ['contract-renewal'] },
      { id: 'm11-3', text: '임차권등기 등록면허세 면제가 12월 31일까지이니 연내 신청', type: '신청', stages: ['victim'], policyIds: ['lease-registration'] },
      { id: 'm11-4', text: '주거급여 동절기 점검·수선유지 신청 여부 확인', type: '점검', stages: ['single'], policyIds: ['housing-benefit'] }
    ],
    12: [
      { id: 'm12-1', text: '늘품 · 우리집 2027 Q1 갱신 내용 확인(3개월 주기 검수)', type: '업데이트', stages: ['prep', 'living', 'victim', 'single'], policyIds: [] },
      { id: 'm12-2', text: '연말 계약 만기·보증 만기·보증료 지원 기한을 한 번에 점검', type: '점검', stages: ['prep', 'living'], policyIds: ['deposit-guarantee', 'guarantee-fee-support', 'contract-renewal'] },
      { id: 'm12-3', text: '피해자 결정 신청 마감(2027-05-31)까지 남은 기간 확인', type: '점검', stages: ['victim'], policyIds: ['fraud-victim-decision'] },
      { id: 'm12-4', text: '2027년 청년월세 모집 공고·주거급여 기준 변경 대비', type: '점검', stages: ['single'], policyIds: ['youth-monthly-rent', 'housing-benefit'] }
    ]
  };

  return { CHECKLISTS: CHECKLISTS };
});
