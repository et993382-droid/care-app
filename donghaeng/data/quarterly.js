/**
 * 늘품동행 — 분기 갱신 내역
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

  var QUARTERS = [
    {
      quarter: '2026 Q1',
      label: '2026년 1분기',
      status: 'past',
      reviewedAt: '2026-03-16',
      title: '1분기 — 2026년 장애인연금·활동지원 단가 적용',
      updates: [
        { text: '2026년 장애인연금 기초급여 349,700원, 부가급여 3만·8만·9만 원(최대 439,700원) 기준 반영', policyIds: ['disability_pension'] },
        { text: '2026년 활동지원 시간당 단가 17,270원(야간·공휴일 25,900원), 본인부담 상한 216,200원 반영', policyIds: ['activity_support'] },
        { text: '장애인 평생교육이용권(35만 원) 3월 접수와 장애인 고용장려금 2026년 단가 안내', policyIds: ['disability_lifelong', 'employment_incentive'] },
        { text: '건강보험 보조기기 아동용 3종 급여 신설(2026.3.25. 시행) 안내', policyIds: ['device_insurance'] }
      ],
      pushes: [
        { target: '당사자·보호자', title: '2026년 장애인연금·활동지원 금액이 바뀌었어요', body: '기초급여 34만 9,700원, 활동지원 시간당 17,270원이에요. 1월 급여명세서에서 확인하세요.' }
      ]
    },
    {
      quarter: '2026 Q2',
      label: '2026년 2분기',
      status: 'past',
      reviewedAt: '2026-06-15',
      title: '장애인연금 인상과 최중증 통합돌봄 확대',
      updates: [
        { text: '2026년 장애인연금 기초급여 349,700원(전년 대비 7,190원 인상) 반영', policyIds: ['disability_pension'] },
        { text: '활동지원 본인부담 상한 216,200원·가산급여 258시간 반영', policyIds: ['activity_support'] },
        { text: '최중증 발달장애인 통합돌봄 2,340명 규모 반영', policyIds: ['total_care'] }
      ],
      pushes: [
        { target: '보호자', title: '장애인연금 4월분부터 인상액이 반영돼요', body: '기초급여가 월 349,700원으로 올랐어요.' }
      ]
    },
    {
      quarter: '2026 Q3',
      label: '2026년 3분기',
      status: 'past',
      reviewedAt: '2026-09-14',
      title: '건강주치의와 보조기기 확대',
      updates: [
        { text: '장애인 건강주치의 방문재활 시행일을 2026.12.1.(시범사업, 지체·뇌병변 중증장애인 대상)으로 정정', policyIds: ['health_doctor'] },
        { text: '건강보험 보조기기 아동용 전동휠체어 등 3종 신설(2026.3.25.) 반영', policyIds: ['device_insurance'] },
        { text: '발달장애인 긴급돌봄 이용료·연 30일 기준 재확인', policyIds: ['developmental_emergency'] }
      ],
      pushes: [
        { target: '당사자', title: '건강주치의로 집에서 진료받을 수 있어요', body: '참여 의료기관에 등록하면 방문 진료·간호를 이용할 수 있어요. 방문재활은 12월 1일부터 지체·뇌병변 중증장애인 대상 시범사업으로 추가돼요.' }
      ]
    },
    {
      quarter: '2026 Q4',
      label: '2026년 4분기',
      status: 'current',
      reviewedAt: '2026-12-15',
      title: '연말 한도 정리와 내년 이용계획',
      updates: [
        { text: '보조기기 교부 연간 한도(200만 원·3품목) 연말 정리 안내', policyIds: ['device_allowance'] },
        { text: '차량 취득세·자동차세 감면 적용 기한 2027.12.31. 확인', policyIds: ['vehicle_local_tax'] },
        { text: '가족돌봄청년 자기돌봄비 청년미래센터형 상시 접수(10.1.~) 반영', policyIds: ['family_youth_selfcare'] },
        { text: '2026년 장애인 고용장려금 단가(경증 35·50만, 중증 70·90만) 확인', policyIds: ['employment_incentive'] }
      ],
      pushes: [
        { target: '당사자', title: '보조기기 한도, 12월에 몰리면 늦어요', body: '올해 200만 원 한도는 해가 바뀌면 다시 계산되지만, 예산은 먼저 소진될 수 있어요.' },
        { target: '보호자', title: '내년 활동지원·주간활동 계획을 지금 정하세요', body: '연초에 조사·배정이 몰리면 시작이 늦어져요.' }
      ]
    },
    {
      quarter: '2027 Q1',
      label: '2027년 1분기 (예정)',
      status: 'next',
      reviewedAt: null,
      title: '2027년 예산과 서비스 개편',
      updates: [
        { text: '2027년 장애인연금·장애수당 단가 반영 예정', policyIds: ['disability_pension', 'disability_allowance'] },
        { text: '2027년 활동지원·주간활동 인원·단가 반영 예정', policyIds: ['activity_support', 'daytime_activity'] },
        { text: '차량 감면 일몰(2027.12.31.) 연장 여부 반영 예정', policyIds: ['vehicle_local_tax'] }
      ],
      pushes: [
        { target: '전체', title: '2027년 장애인 지원, 이렇게 바뀌어요', body: '예산 확정되면 서비스별로 다시 정리해 드릴게요.' }
      ]
    }
  ];

  return { QUARTERS: QUARTERS };
});
