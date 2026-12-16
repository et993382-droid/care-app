/**
 * 늘품효 — 분기 갱신 내역과 알림 문구
 * 분기마다: 새 분기 항목을 추가하고 status를 'current'로, 지난 분기는 'past'로 바꿉니다.
 * 로딩 방식: 브라우저(file:// 포함)는 window.NEULPUM, Node(테스트)는 module.exports.
 */
(function (root, factory) {
  var data = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = data;
  }
  if (root) {
    root.NEULPUM = root.NEULPUM || {};
    Object.keys(data).forEach(function (key) {
      root.NEULPUM[key] = data[key];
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
      title: '새해 수가·기초연금 개편, 통합돌봄 전국 시행 준비',
      updates: [
        {
          text: '2026년 장기요양 등급별 재가 월 한도액(676,320~2,512,900원)과 시설 1일당 수가 반영',
          policyIds: ['ltc_home', 'ltc_facility']
        },
        { text: '기초연금 선정기준액(단독 247만·부부 395.2만 원)과 최대 지급액(349,700원) 갱신', policyIds: ['basic_pension'] },
        { text: '장기요양보험료율 0.9448% 확정, 1·2등급 재가 한도 20만 원 이상 인상', policyIds: ['ltc_home'] },
        { text: '3월 27일 지역사회 통합돌봄 전국 시행(229개 시군구) 안내 추가', policyIds: ['family_caregiver'] }
      ],
      pushes: [
        { target: '전체 보호자', title: '올해 장기요양 한도가 올랐어요', body: '1등급 251만 원까지 늘었어요. 지금 쓰는 서비스 조합을 다시 계산해 보세요.' },
        { target: '만 65세 도래', title: '기초연금 신청 시기가 다가와요', body: '생일 속한 달 1개월 전에 신청해야 첫 달부터 받을 수 있어요.' },
        { target: '등급 외 어르신', title: '통합돌봄이 전국에서 시작됐어요', body: '의료·요양·돌봄을 한 창구에서 상담받을 수 있어요. 읍면동에 문의하세요.' }
      ]
    },
    {
      quarter: '2026 Q2',
      label: '2026년 2분기',
      status: 'past',
      reviewedAt: '2026-06-15',
      title: '가족휴가제 12일 확대, 상반기 한도·감경 점검',
      updates: [
        { text: '장기요양 가족휴가제 연 11일→12일(종일 방문요양 22→24회) 확대 반영', policyIds: ['family_vacation'] },
        { text: '건보료 변동에 따른 본인부담 감경(재가 9%·6%, 시설 12%·8%) 재확인 안내', policyIds: ['ltc_home', 'ltc_facility'] },
        { text: '치매안심센터 조호물품 12개월·쉼터 1년 기준과 지자체별 차이 정리', policyIds: ['dementia_center'] },
        { text: '복지용구 연 160만 원 한도(인정 개시일 기준) 사용 현황 점검 항목 추가', policyIds: ['welfare_equip'] }
      ],
      pushes: [
        { target: '재가 돌봄 가족', title: '돌봄이 지칠 땐 가족휴가제', body: '월 한도와 별도로 연 12일까지 단기보호·종일 방문요양을 쓸 수 있어요.' },
        { target: '복지용구 이용자', title: '복지용구 한도 확인하세요', body: '인정 유효기간 기준 1년, 160만 원이에요. 남은 금액과 품목을 확인해 보세요.' },
        { target: '치매 가족', title: '검사비 지원 대상인지 확인해 보세요', body: '선별검사는 무료, 진단·감별검사는 소득기준 120% 이하까지 지원돼요.' }
      ]
    },
    {
      quarter: '2026 Q3',
      label: '2026년 3분기',
      status: 'past',
      reviewedAt: '2026-09-15',
      title: '7월 재난적의료비 개정, 8월 본인부담상한제 확정',
      updates: [
        { text: '2026년 7월 1일 진료분부터 재난적 의료비에서 경증질환·10만 원 미만 진료비 제외 반영', policyIds: ['catastrophic'] },
        {
          text: '2026년 본인부담상한액(1분위 90만~10분위 843만 원, 요양병원 120일 초과 143만~1,096만 원) 안내',
          policyIds: ['copay_cap']
        },
        { text: '추석 연휴 대비 가족휴가제·단기보호 예약 안내 강화', policyIds: ['family_vacation'] },
        { text: '10월 1일부터 인지지원등급의 치매환자쉼터·주야간보호 병행 제한 폐지 예고', policyIds: ['dementia_center', 'ltc_home'] }
      ],
      pushes: [
        { target: '병원비가 많았던 가구', title: '본인부담상한제 환급 확인', body: '8월에 상한액이 확정됐어요. 공단 앱에서 환급 대상인지 조회해 보세요.' },
        {
          target: '장기입원 가족',
          title: '재난적 의료비 기준이 바뀌었어요',
          body: '7월 1일 진료분부터 경증질환과 10만 원 미만은 빠져요. 신청 전 확인하세요.'
        },
        { target: '등급 만료 예정', title: '갱신 신청 시기가 다가와요', body: '만료 90일 전부터 30일 전까지 신청해야 급여가 끊기지 않아요.' }
      ]
    },
    {
      quarter: '2026 Q4',
      label: '2026년 4분기',
      status: 'current',
      reviewedAt: '2026-12-15',
      title: '중증치매 산정특례 7% 시행, 연말정산·차년도 수가 준비',
      updates: [
<<<<<<< Updated upstream:hyo/data/quarterly.js
        {
          text: '2026년 12월 1일 진료분부터 중증치매 산정특례 본인부담률 10%→7% 인하 반영(2028년 상반기 5% 예정)',
          policyIds: ['dementia_hospital']
        },
=======
        { text: '2026년 12월 1일 진료분부터 중증치매 산정특례 본인부담률 10%→7% 인하 반영(2028년 상반기 5% 예정)', policyIds: ['dementia_hospital'] },
>>>>>>> Stashed changes:hyodocare/data/quarterly.js
        { text: '연말정산 장애인 추가공제 200만 원·65세 이상·장애인 의료비 한도 없음·장기요양 본인부담금 의료비 포함 정리', policyIds: ['tax_relief'] },
        { text: '치매안심센터 가족지원(가족교실 8회기·자조모임·돌봄부담분석 4종) 항목 보강', policyIds: ['dementia_family'] },
        { text: '2027년 기준중위소득(1인 2,736,042원)과 차년도 수가 개정 일정 예고', policyIds: ['ltc_home', 'dementia_med'] },
        { text: '노인장기요양 인정·갱신·이의신청 기한(90일·30일·180일) 표로 재정리', policyIds: ['ltc_renew'] }
      ],
      pushes: [
<<<<<<< Updated upstream:hyo/data/quarterly.js
        {
          target: '치매 입원 가족',
          title: '중증치매 본인부담 7%로 내려갔어요',
          body: '12월 1일 진료분부터 적용돼요. 산정특례 등록이 안 됐다면 병원에 요청하세요.'
        },
=======
        { target: '치매 입원 가족', title: '중증치매 본인부담 7%로 내려갔어요', body: '12월 1일 진료분부터 적용돼요. 산정특례 등록이 안 됐다면 병원에 요청하세요.' },
>>>>>>> Stashed changes:hyodocare/data/quarterly.js
        { target: '직장인 보호자', title: '장애인증명서 챙기셨나요?', body: '장애인 추가공제 200만 원은 증명서가 있어야 받을 수 있어요. 65세 이상 의료비는 증명서 없이도 한도가 없어요.' },
        { target: '등급 만료 예정', title: '내년 갱신 일정 미리 확인', body: '1등급은 갱신하면 5년, 2~4등급은 4년이에요. 만료일을 달력에 적어 두세요.' }
      ]
    },
    {
      quarter: '2027 Q1',
      label: '2027년 1분기',
      status: 'next',
      reviewedAt: null,
      title: '2027년 수가·기준 반영 (검수 예정 2027-03-15)',
      updates: [
        {
          text: '2027년 장기요양 수가·월 한도액 고시와 장기요양보험료율 반영',
          policyIds: ['ltc_home', 'ltc_facility', 'welfare_equip']
        },
        { text: '2027년 기초연금 선정기준액·기준연금액 갱신', policyIds: ['basic_pension'] },
        {
          text: '2027년 기준중위소득(1인 2,736,042원)으로 소득기준 환산표 전면 교체',
          policyIds: ['dementia_med', 'dementia_exam', 'catastrophic']
        },
        { text: '지역사회 통합돌봄 2년차 서비스 확대 내용 확인', policyIds: ['family_caregiver'] },
        { text: '2027년 치매정책 사업안내 개정 사항(검사비·치료관리비 기준) 확인', policyIds: ['dementia_exam', 'dementia_center'] }
      ],
      pushes: [
        {
          target: '전체 보호자',
          title: '2027년 지원 금액이 바뀌어요',
          body: '새해 첫날부터 적용되는 수가·기준을 정리했어요. 내 조건으로 다시 확인해 보세요.'
        },
        { target: '만 65세 도래', title: '기초연금 신청 준비하세요', body: '생일 1개월 전 신청이 원칙이에요. 필요한 서류를 미리 챙겨 두세요.' }
      ]
    }
  ];

  return { QUARTERS: QUARTERS };
});
