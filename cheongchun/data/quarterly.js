/**
 * 늘품청춘 — 분기 갱신 내역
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
      title: '1분기 — 구직촉진수당 인상과 청년월세·서울 청년수당 접수',
      updates: [
        { text: '국민취업지원제도 구직촉진수당이 월 50만 원에서 60만 원으로 인상(2026.1.1.)된 내용 반영', policyIds: ['kua_1'] },
        { text: '청년월세 2026년 신청(3.30.~5.29.) 일정과 월 20만 원·24회 지급 기준 반영', policyIds: ['youth_rent'] },
        { text: '서울 청년수당 1차 신청(3.6.~3.13.) 일정 반영', policyIds: ['seoul_allowance'] },
        { text: '2026년 기준중위소득(1인 256만 4,238원) 적용으로 소득 요건 문구 갱신', policyIds: ['youth_tomorrow_account', 'youth_rent'] }
      ],
      pushes: [
        { target: '서울 청년', title: '서울 청년수당 1차, 3월 6일부터예요', body: '3월 13일 마감이라 서류를 미리 준비하세요. 재학·휴학생은 대상이 아니에요.' }
      ]
    },
    {
      quarter: '2026 Q2',
      label: '2026년 2분기',
      status: 'past',
      reviewedAt: '2026-06-15',
      title: '청년월세·내일저축계좌·청년수당 2차 접수',
      updates: [
        { text: '2026년 청년월세 신규 접수(3.30.~5.29.)와 원가구 기준 반영', policyIds: ['youth_rent'] },
        { text: '청년내일저축계좌 모집(5.4.~5.20.) 및 차상위 초과 신규 중단 반영', policyIds: ['youth_tomorrow_account'] },
        { text: '서울 청년수당 1·2차 모집 일정 반영', policyIds: ['seoul_allowance'] },
        { text: '청년미래적금 6월 출시·1차 모집 반영', policyIds: ['youth_future_saving'] }
      ],
      pushes: [
        { target: '서울 거주', title: '청년수당 2차, 5월 27일부터 사흘간이에요', body: '1차를 놓쳤다면 이번이 마지막 기회예요.' }
      ]
    },
    {
      quarter: '2026 Q3',
      label: '2026년 3분기',
      status: 'past',
      reviewedAt: '2026-09-14',
      title: '여름 문화패스 추가발급과 2학기 준비',
      updates: [
        { text: '청년문화예술패스 추가 발급(8.10.)과 사용처 확대 반영', policyIds: ['culture_pass'] },
        { text: 'K-패스 출퇴근 시차 환급(당초 4.1.~9.30.) 12월까지 연장 안내', policyIds: ['kpass'] },
        { text: '미래내일 일경험 2026년 사업 종료 일정(2027.2.28.) 반영', policyIds: ['work_experience'] }
      ],
      pushes: [
        { target: '19~20세', title: '문화예술패스, 12월 31일 전에 다 쓰세요', body: '결제는 12월 31일, 관람은 2027년 2월 28일까지 가능해요.' }
      ]
    },
    {
      quarter: '2026 Q4',
      label: '2026년 4분기',
      status: 'current',
      reviewedAt: '2026-12-15',
      title: '청년미래적금 2차 가입과 연말 정리',
      updates: [
        { text: '청년미래적금 2차 모집(10.7.~10.16.)·계좌개설(11.16.~11.27.) 반영', policyIds: ['youth_future_saving'] },
        { text: '청년 주택드림 청약통장 소득요건 완화(2026.11.30.부터 연 7,000만 원) 반영', policyIds: ['housing_dream_account'] },
        { text: '청년 전세임대 1순위 수시 접수 마감(12.31. 18시) 안내', policyIds: ['youth_jeonse_rental'] },
        { text: '2027년 청년문화예술패스 19~34세 확대 추진(국회 논의 중, 확정 아님) 표시', policyIds: ['culture_pass'] },
        { text: '반값 모두의카드(정액형 기준금액 50% 인하)가 2026년 9월 이용분으로 종료되고 10월 이용분부터 기준금액이 원래대로 돌아간 점, 시차시간 30%p 혜택은 12월 31일 이용분까지인 점 반영', policyIds: ['kpass'] }
      ],
      pushes: [
        { target: '19~20세', title: '문화예술패스 잔액, 12월 31일에 사라져요', body: '공연·영화·도서 예매로 남은 금액을 쓰세요.' },
        { target: '적금 가입자', title: '청년미래적금 계좌개설, 11월 27일 마감이었어요', body: '신청만 하고 계좌를 안 만들면 가입이 취소돼요.' }
      ]
    },
    {
      quarter: '2027 Q1',
      label: '2027년 1분기 (예정)',
      status: 'next',
      reviewedAt: null,
      title: '2027년 청년 예산과 문화패스 확대',
      updates: [
        { text: '2027년 청년월세·청년수당 모집 일정 반영 예정', policyIds: ['youth_rent', 'seoul_allowance'] },
        { text: '청년문화예술패스 19~34세 확대 시행 여부 확정치 반영 예정', policyIds: ['culture_pass'] },
        { text: '청년미래적금 2027년 1차 모집 일정 반영 예정', policyIds: ['youth_future_saving'] }
      ],
      pushes: [
        { target: '전체', title: '2027년 청년 지원, 이렇게 바뀌어요', body: '예산 확정되면 조건에 맞춰 다시 정리해 드릴게요.' }
      ]
    }
  ];

  return { QUARTERS: QUARTERS };
});
