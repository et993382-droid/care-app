/**
 * 늘품동행 — 월별 체크리스트 (47개)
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
      { id: 'd1-1', text: '장애인연금·장애수당 소득·재산 변동 있으면 신고 (매월 20일 지급)', type: '신청', policyIds: ['disability_pension', 'disability_allowance'] },
      { id: 'd1-2', text: '4분기분 장애인 고용장려금 신청 (사업주, 월·분기·연 단위 신청 가능)', type: '신청', policyIds: ['employment_incentive'] },
      { id: 'd1-3', text: '올해 활동지원 이용계획(시간·활동지원사) 확인하고 조정 요청', type: '점검', policyIds: ['activity_support'] },
      { id: 'd1-4', text: '통신·전기·도시가스 감면이 계속 적용되는지 고지서로 확인', type: '점검', policyIds: ['telecom_discount', 'utility_discount'] }
    ],
    2: [
      { id: 'd2-1', text: '장애인등록증(복지카드) 유효기간 확인, 만료 전 재발급', type: '서류' },
      { id: 'd2-2', text: '활동지원 종합조사 결과·갱신 일정 확인', type: '점검', policyIds: ['activity_support'] },
      { id: 'd2-3', text: '새 학기 주간활동 배정·이용 시간 확인', type: '점검', policyIds: ['daytime_activity'] },
      { id: 'd2-4', text: '출산·유산 예정이면 여성장애인 출산비용 지원 신청 준비', type: '신청', policyIds: ['women_childbirth'] }
    ],
    3: [
      { id: 'd3-1', text: '장애인 평생교육이용권 신청 (시·도별 3월 접수)', type: '신청', policyIds: ['disability_lifelong'] },
      { id: 'd3-2', text: '보조기기 교부 신청 (연 200만 원 한도, 복지로)', type: '신청', policyIds: ['device_allowance'] },
      { id: 'd3-3', text: '장애인 고용 현황 신고 (사업주, 3월 말까지)', type: '신청', policyIds: ['employment_incentive'] },
      { id: 'd3-4', text: '주택개조사업 접수 (예산 소진 전, 임대인 동의서 준비)', type: '신청', policyIds: ['housing_renovation'] }
    ],
    4: [
      { id: 'd4-1', text: '활동지원 본인부담 상한(월 216,200원) 초과 청구 없는지 확인', type: '점검', policyIds: ['activity_support'] },
      { id: 'd4-2', text: '장애인 건강주치의 등록·방문진료 상담', type: '신청', policyIds: ['health_doctor'] },
      { id: 'd4-3', text: '고속도로 통행료·철도 운임 감면 등록(하이패스 지문 인증, 코레일 감면 권종)', type: '신청', policyIds: ['highway_discount', 'rail_discount'] },
      { id: 'd4-4', text: '자립자금 대여 계획 세우기(차량 개조·창업·주거)', type: '점검', policyIds: ['self_reliance_fund'] }
    ],
    5: [
      { id: 'd5-1', text: '가족돌봄청년 자기돌봄비 서울형 접수 (5.6.~5.26.)', type: '신청', policyIds: ['family_youth_selfcare'] },
      { id: 'd5-2', text: '활동지원사 교체·추가 배정 요청 (기관 상담)', type: '점검', policyIds: ['activity_support'] },
      { id: 'd5-3', text: '보조기기 수리·재교부 신청 (내구연한 확인)', type: '신청', policyIds: ['device_allowance'] }
    ],
    6: [
      { id: 'd6-1', text: '주간활동 확장형(176시간) 전환 상담', type: '점검', policyIds: ['daytime_activity'] },
      { id: 'd6-2', text: '건강보험 보조기기 급여 사전승인·처방전 준비', type: '서류', policyIds: ['device_insurance'] },
      { id: 'd6-3', text: '차량 감면 등록 상태 점검 (여름 휴가 전)', type: '점검', policyIds: ['vehicle_local_tax'] },
      { id: 'd6-4', text: '응급안전안심 댁내장비 작동 확인(응급호출 시험)', type: '점검', policyIds: ['emergency_safety'] }
    ],
    7: [
      { id: 'd7-1', text: '건강주치의 방문진료·방문재활 이용 상담 (방문재활은 12.1. 시범 도입, 지체·뇌병변 중증)', type: '신청', policyIds: ['health_doctor'] },
      { id: 'd7-2', text: '여름철 전기요금 감면 상향(6~8월 2만 원) 적용 확인', type: '점검', policyIds: ['utility_discount'] },
      { id: 'd7-3', text: '방학 기간 주간활동·돌봄 시간 조정', type: '점검', policyIds: ['daytime_activity'] },
      { id: 'd7-4', text: '긴급 상황 대비 발달장애인 긴급돌봄·사회서비스원 긴급돌봄 예약 절차 숙지', type: '점검', policyIds: ['developmental_emergency', 'emergency_care_service'] }
    ],
    8: [
      { id: 'd8-1', text: '하반기 활동지원 추가 신청·변경 신청', type: '신청', policyIds: ['activity_support'] },
      { id: 'd8-2', text: '최중증 발달장애인 통합돌봄 신규 신청 (선정점수 확인)', type: '신청', policyIds: ['total_care'] },
      { id: 'd8-3', text: '자동차세 2기분 감면 반영 확인', type: '점검', policyIds: ['vehicle_local_tax'] },
      { id: 'd8-4', text: '발달장애인 긴급돌봄 연간 잔여일(30일) 확인', type: '점검', policyIds: ['developmental_emergency'] }
    ],
    9: [
      { id: 'd9-1', text: '주간활동 하반기 프로그램·기관 변경 상담', type: '점검', policyIds: ['daytime_activity'] },
      { id: 'd9-2', text: '가족돌봄휴가·휴직 사용 계획 세우기(연 10일)', type: '점검', policyIds: ['family_care_leave'] },
      { id: 'd9-3', text: '보조기기 내구연한 지났는지 확인하고 재교부 준비', type: '점검', policyIds: ['device_allowance'] },
      { id: 'd9-4', text: '장애인 평생교육이용권 2차 접수 확인', type: '신청', policyIds: ['disability_lifelong'] }
    ],
    10: [
      { id: 'd10-1', text: '가족돌봄청년 자기돌봄비 청년미래센터형 신청 (10.1.부터 상시)', type: '신청', policyIds: ['family_youth_selfcare'] },
      { id: 'd10-2', text: '도시가스·전기 동절기 감면 신청 상태 확인', type: '점검', policyIds: ['utility_discount'] },
      { id: 'd10-3', text: '장애인 자립자금 대여 실행 (승인 후 은행 방문)', type: '신청', policyIds: ['self_reliance_fund'] },
      { id: 'd10-4', text: '활동지원 급여 정산서 확인(초과·미사용 시간)', type: '점검', policyIds: ['activity_support'] }
    ],
    11: [
      { id: 'd11-1', text: '장애인연금 부가급여 변동(수급·차상위) 확인', type: '점검', policyIds: ['disability_pension'] },
      { id: 'd11-2', text: '연말정산 장애인 공제·의료비·보조기기 영수증 모으기', type: '서류', policyIds: ['device_insurance'] },
      { id: 'd11-3', text: '가족돌봄휴가·휴직 잔여 일수 확인', type: '점검', policyIds: ['family_care_leave'] },
      { id: 'd11-4', text: '주택개조 지자체 잔여 예산·추가 모집 확인', type: '점검', policyIds: ['housing_renovation'] }
    ],
    12: [
      { id: 'd12-1', text: '보조기기 교부 연간 한도(200만 원) 소진 전 신청', type: '신청', policyIds: ['device_allowance'] },
      { id: 'd12-2', text: '응급안전안심 장비 점검 요청, 연말 방문 확인', type: '점검', policyIds: ['emergency_safety'] },
      { id: 'd12-3', text: '차량 감면 적용 기한(2027.12.31.)과 1년 내 처분 제한 확인', type: '점검', policyIds: ['vehicle_local_tax', 'vehicle_excise'] },
      { id: 'd12-4', text: '내년 활동지원·주간활동·통합돌봄 이용계획 정리', type: '업데이트', policyIds: ['activity_support', 'daytime_activity'] }
    ]
  };

  return { CHECKLISTS: CHECKLISTS };
});
