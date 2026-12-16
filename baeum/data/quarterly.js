/**
 * 늘품배움 — 분기 갱신 내역과 알림 문구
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
      title: '1분기 — 새해 학자금·평생교육이용권 접수 시작',
      updates: [
        { text: '2026학년도 1학기 국가장학금 2차 신청(2.3.~3.17.)과 학자금 지원구간 확정 일정 반영', policyIds: ['scholarship1'] },
        { text: '평생교육이용권 2026년 35만 원(일반 8.5만·장애인 1.2만·노인 0.8만·AI디지털 1만 명), 3.9. 접수 시작 반영', policyIds: ['lifelong_voucher'] },
        { text: '2026년 국민내일배움카드 지원한도 300만 원(추가 200만 원, 상한 500만 원) 기준 확인', policyIds: ['naeil_card'] },
        { text: '1분기 평생학습관·문해교실 모집 일정과 사용기관 검색 방법 안내', policyIds: ['local_lifelong', 'adult_literacy'] }
      ],
      pushes: [
        { target: '전체', title: '2026년 배움 지원, 3월에 평생교육이용권부터 챙기세요', body: '35만 원 이용권은 3월 9일부터 접수해요. 국가장학금 1학기 2차는 3월 17일 마감이에요.' }
      ]
    },
    {
      quarter: '2026 Q2',
      label: '2026년 2분기',
      status: 'past',
      reviewedAt: '2026-06-15',
      title: '평생교육이용권 2차 접수와 2학기 학자금 준비',
      updates: [
        { text: '평생교육이용권 2차 접수(6월)와 사용기관 목록 갱신', policyIds: ['lifelong_voucher'] },
        { text: '2학기 국가근로장학금 1차 신청 기간(5.22.~6.22.) 반영', policyIds: ['work_scholarship'] },
        { text: 'K-디지털 기초역량훈련 여름 과정 개설 현황 반영', policyIds: ['kdc'] }
      ],
      pushes: [
        { target: '전체', title: '2학기 학자금, 7월에 신청 시작해요', body: '등록 마감 8주 전에 신청해야 구간 산정을 기다리지 않아요.' }
      ]
    },
    {
      quarter: '2026 Q3',
      label: '2026년 3분기',
      status: 'past',
      reviewedAt: '2026-09-14',
      title: '2학기 장학금·학자금 실행과 하반기 훈련',
      updates: [
        { text: '2학기 국가장학금 2차(8.12.~9.9.)·학자금대출 실행 일정 반영', policyIds: ['scholarship1', 'icl'] },
        { text: '서울런 2026년 7월 대상 확대(중위 80% 이하·다자녀·지역아동센터) 반영', policyIds: ['seoulrun'] },
        { text: 'K-디지털 트레이닝 훈련장려금 월 20만 원, AI 캠퍼스 수당 반영', policyIds: ['kdt'] }
      ],
      pushes: [
        { target: '대학생', title: '2학기 국가장학금 2차 신청 중이에요', body: '가구원 동의까지 마쳐야 심사가 시작돼요.' }
      ]
    },
    {
      quarter: '2026 Q4',
      label: '2026년 4분기',
      status: 'current',
      reviewedAt: '2026-12-15',
      title: '2027학년도 장학금 1차 신청과 연말 정리',
      updates: [
        { text: '2027학년도 1학기 국가장학금 1차 신청(11.24.~1.7.) 안내', policyIds: ['scholarship1'] },
        { text: '2027년 1학기부터 학자금 지원구간 10구간 → 5구간(가~마) 개편 예고', policyIds: ['scholarship1', 'multi_child'] },
        { text: '2026년 국가장학금 단가 유지(기초·차상위 전액, 1~3구간 600만 원) 확인', policyIds: ['scholarship1', 'scholarship2'] },
        { text: '청년 국가기술자격 응시료 지원 2026년 예산 소진 현황 안내', policyIds: ['cert_fee'] }
      ],
      pushes: [
        { target: '대학생', title: '국가장학금 1차 신청, 1월 7일 마감이에요', body: '1차를 놓치면 2차로 밀려 등록금을 먼저 내야 할 수 있어요.' },
        { target: '훈련 중', title: '올해 남은 훈련 크레딧, 12월 안에 쓰세요', body: '카드 유효기간과 K-디지털 크레딧(1년)은 지나면 사라져요.' }
      ]
    },
    {
      quarter: '2027 Q1',
      label: '2027년 1분기 (예정)',
      status: 'next',
      reviewedAt: null,
      title: '2027년 단가·구간 개편과 평생교육이용권 신청',
      updates: [
        { text: '2027년 기준중위소득·국가장학금 5구간 개편 확정치 반영 예정', policyIds: ['scholarship1'] },
        { text: '2027년 평생교육이용권 규모·신청 일정 반영 예정', policyIds: ['lifelong_voucher'] },
        { text: '2027년 국민내일배움카드·KDT 예산·수당 변경 반영 예정', policyIds: ['naeil_card', 'kdt'] }
      ],
      pushes: [
        { target: '전체', title: '2027년 배움 지원, 이렇게 바뀌어요', body: '새해 단가와 신청 일정이 확정되면 조건에 맞춰 다시 정리해 드릴게요.' }
      ]
    }
  ];

  return { QUARTERS: QUARTERS };
});
