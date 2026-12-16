/**
 * 늘품 · 새길 — 분기 갱신 내역과 알림 문구
 * 분기마다: 새 분기 항목을 추가하고 status를 'current'로, 지난 분기는 'past'로 바꿉니다.
 * status는 'past' | 'current' | 'next' 중 하나여야 합니다(테스트로 검증).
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
      title: '새해 고시 반영 — 중위소득·실업급여·국민연금이 한꺼번에 바뀌다',
      updates: [
        { text: '2026년 기준중위소득 6.51% 인상(4인 649만 4,738원) 반영, 소득·재산 기준 재계산', policyIds: ['kukchwi', 'basic_pension'] },
        { text: '국민연금 보험료율 9%(2025) → 9.5%(2026.1.1 시행), 40년 가입 명목 소득대체율 43% 반영', policyIds: ['nps_voluntary', 'nps_timing'] },
        { text: '실업급여 1일 상한 68,100원·하한 66,048원(2026.1.1 이후 이직자 기준)으로 갱신', policyIds: ['unemployment'] },
        { text: '국민취업지원제도 구직촉진수당 월 50만 원 → 60만 원(2026.1.1)', policyIds: ['kukchwi'] },
        { text: '기초연금 기준연금액 349,700원, 선정기준액 단독 247만·부부 395만 2,000원 확정', policyIds: ['basic_pension'] }
      ],
      pushes: [
        {
          target: '자립준비청년',
          title: '올해 자립수당·정착금 기준 확인하세요',
          body: '보호종료 5년 창이 남은 사람은 자립수당 60회차까지 몇 달 남았는지 확인해 보세요. 신청한 달부터 나옵니다.'
        },
        {
          target: '은퇴전환 5060',
          title: '실업급여 상한이 68,100원으로 올랐어요',
          body: '1월 1일 이후 이직자부터 적용됩니다. 퇴직 직후 12개월 안에 받아야 하니 구직신청부터 하세요.'
        }
      ]
    },
    {
      quarter: '2026 Q2',
      label: '2026년 2분기',
      status: 'past',
      reviewedAt: '2026-06-15',
      title: '자립정보북 2026 공개, 지자체 자립정착금·주거 경로 갱신',
      updates: [
        { text: '2026 자립정보북(2026년 3월 기준) 반영 — 자립정착금 지자체 조사(서울 2,000만 원 등)', policyIds: ['settlement_fund'] },
        { text: 'LH 자립준비청년 청약 경로가 「유스타트(자립 및 가정 밖 청소년)」로 이관', policyIds: ['lh_housing'] },
        { text: '자립수당 신청 서류의 교육·상담 이수증 4종 정리(금융감독원 e-금융교육센터 6월 도입)', policyIds: ['self_reliance_allowance'] },
        { text: '청년미래적금 1차 모집 진행, 청년도약계좌 신규 가입 종료(2025.12.31) 안내', policyIds: ['youth_future_savings'] }
      ],
      pushes: [
        {
          target: '자립준비청년',
          title: '자립정착금, 우리 지역은 얼마일까요',
          body: '서울 2,000만 원, 부산·대전·경기·경남·제주 1,500만 원, 나머지 1,000만 원입니다. 보호 종료한 해에 신청하는 게 원칙이에요.'
        },
        {
          target: '서울 거주 40세 이상',
          title: '가치동행일자리 기초교육 먼저 들으세요',
          body: '기초교육을 수료해야 지원할 수 있어요. 2차 공동모집 전에 미리 들어 두면 지원 폭이 넓어집니다.'
        }
      ]
    },
    {
      quarter: '2026 Q3',
      label: '2026년 3분기',
      status: 'past',
      reviewedAt: '2026-09-14',
      title: '여름 제도 개편 — 주택연금·내일배움카드·청년미래적금 2차',
      updates: [
        { text: '주택연금 2026년 개선방안 반영 — 3월 1일 신규신청분부터 월지급금 일람표·초기보증료 1.0%, 6월 1일부터 실거주 예외 적용', policyIds: ['housing_pension'] },
        { text: '국민내일배움카드 운영규정 개정(2026.5.11) — 45세 이상 대기업 재직자 발급 기준 정리', policyIds: ['tomorrow_card'] },
        { text: '청년미래적금 2차 모집 일정 확정(10월 7~16일 신청, 11월 16~27일 계좌개설)', policyIds: ['youth_future_savings'] },
        { text: '기초연금 고시 개정(2026.7.30 시행) — 2026년 선정기준액·기준연금액 재확인', policyIds: ['basic_pension'] }
      ],
      pushes: [
        {
          target: '청년',
          title: '청년미래적금 2차 모집, 10월 7일 시작',
          body: '3년 만기, 월 50만 원까지. 중소기업 재직자는 기여금이 12%로 두 배예요. 계좌개설 기간을 놓치면 가입이 취소됩니다.'
        },
        {
          target: '퇴직 예정 5060',
          title: '퇴직금, IRP로 옮기면 세금이 미뤄져요',
          body: '연금으로 나눠 받으면 퇴직소득세를 30~50% 줄일 수 있어요. 퇴직금 지급일로부터 14일 안에 계좌를 정해야 합니다.'
        }
      ]
    },
    {
      quarter: '2026 Q4',
      label: '2026년 4분기',
      status: 'current',
      reviewedAt: '2026-12-15',
      title: '연말 마감 점검과 2027년 예고 — 지금 정리해야 할 것들',
      updates: [
        { text: '2027년 청년미래적금 예산안 국회 제출 — 가입대상 확대, 우대형 기여금 12%→15%(지방 중소기업 25%) 소급 예정', policyIds: ['youth_future_savings'] },
        { text: '2027년부터 국가장학금 학자금 지원구간이 10구간 → 5구간(가~마)으로 개편 예정', policyIds: ['college_fund'] },
        { text: '2027년 최저임금 10,700원 → 실업급여 1일 하한 68,480원 예고(상한보다 커지면 하한이 상한 역할)', policyIds: ['unemployment'] },
        { text: '국민연금 2026년 A값 3,193,511원 — 조기수령 소득 기준·감액 계산에 반영', policyIds: ['nps_timing', 'nps_voluntary'] },
        { text: '연말 점검: 자립수당 60회차·의료비 60개월 종료 시점, IRP 900만 원 한도 납입 마감(12/31)', policyIds: ['self_reliance_allowance', 'medical_support', 'irp_tax'] }
      ],
      pushes: [
        {
          target: '자립준비청년',
          title: '보호종료 5년, 얼마나 남았나요',
          body: '자립수당·자립정착금·LH 주거·의료비는 모두 5년 창 안에서만 쓸 수 있어요. 남은 개월을 확인하고 못 받은 게 있는지 점검하세요.'
        },
        {
          target: '은퇴전환 5060',
          title: '연말 IRP 납입, 12월 31일까지',
          body: '연 900만 원까지 세액공제됩니다. 퇴직금을 IRP에 두고 있다면 연금수령 개시 시점도 함께 정리해 보세요.'
        },
        {
          target: '퇴직 1년차',
          title: '건보료·실업급여 기한 다시 확인',
          body: '임의계속가입은 첫 지역보험료 납부기한 2개월 안, 실업급여는 퇴직 다음 날부터 12개월입니다.'
        }
      ]
    },
    {
      quarter: '2027 Q1',
      label: '2027년 1분기',
      status: 'next',
      reviewedAt: null,
      title: '2027년 예산 확정분 반영 예정',
      updates: [
        { text: '2027년 예산·고시 확정 후 기준중위소득, 기초연금, 실업급여 하한액 순차 갱신', policyIds: ['unemployment', 'basic_pension', 'kukchwi'] },
        { text: '청년미래적금 3차 모집 일정과 확대된 가입대상·우대형 기여금 반영', policyIds: ['youth_future_savings'] },
        { text: '2027학년도 1학기 국가장학금 5구간 개편 적용 여부 확인', policyIds: ['college_fund'] },
        { text: '자립정착금·자립수당 지자체 조사 결과(2027년 1월) 반영', policyIds: ['settlement_fund', 'self_reliance_allowance'] }
      ],
      pushes: [
        {
          target: '전체',
          title: '2027년 기준으로 금액이 바뀝니다',
          body: '1분기 갱신에서 중위소득·연금·실업급여 금액을 2027년 기준으로 다시 확인해 반영합니다.'
        }
      ]
    }
  ];

  return { QUARTERS: QUARTERS };
});
