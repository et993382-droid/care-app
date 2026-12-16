/**
 * 늘품 · 나라 — 분기 갱신 기록과 알림 문구
 * 분기마다 이 파일의 항목을 실제 확인한 내용으로 바꿉니다(3개월 주기).
 * status: 'past' | 'current' | 'next' — current는 반드시 1개.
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
      title: '보훈 수당 인상과 나라사랑카드 3기 개편',
      reviewedAt: '2026-01-10',
      updates: [
        { text: '참전명예수당 월 49만 원(4만 원↑), 무공영예수당 55만~57만 원, 4·19혁명공로수당 50만 1천 원으로 인상.', policyIds: ['merit_allowance'] },
        { text: '3월 17일부터 사망 참전유공자 배우자 등록·생계지원금 월 15만 원 시행(법 시행규칙 개정).', policyIds: ['merit_allowance'] },
        { text: '국가유공자 보상금 5% 이상 인상, 생존 애국지사 특별예우금 2배.', policyIds: ['merit_register'] },
        { text: '2026년 병 봉급은 2025년과 동결(이병 75만·일병 90만·상병 120만·병장 150만).', policyIds: ['soldier_pay'] },
        { text: '2026.1.1 이후 전역자는 국민연금 군복무 크레딧이 실제 복무기간 최대 12개월로 확대.', policyIds: ['soldier_costs'] },
        { text: '나라사랑카드 3기(신한·하나·IBK) 1월 5일 출범, KB국민은 2025.12.24 신규 발급 종료.', policyIds: ['nara_card'] },
        { text: '2026년 예비군 훈련비 신설 — 지역예비군 기본·작계훈련 각 1만 원, 동원Ⅰ형 9만 5천 원.', policyIds: ['veteran_reserve'] }
      ],
      pushes: [
        {
          target: '국가보훈 대상·가족',
          title: '참전명예수당 49만 원·보상금 5% 인상',
          body: '1월 15일 지급분부터 인상된 금액이 적용됩니다. 80세 이상 저소득 참전유공자 생계지원금은 15만 원으로 올랐습니다.'
        },
        {
          target: '현역 복무 중',
          title: '병 봉급 동결, 대신 적금으로',
          body: '2026년 병장 봉급은 150만 원으로 지난해와 같습니다. 장병내일준비적금 월 55만 원을 채우면 전역 때 원금의 100%를 더 받습니다.'
        }
      ]
    },
    {
      quarter: '2026 Q2',
      label: '2026년 2분기',
      status: 'past',
      title: '예비군 참가비 지급 시작, 자기개발은 e북으로',
      reviewedAt: '2026-04-10',
      updates: [
        { text: '숙박 없는 지역예비군훈련(기본·작계)에도 참가비 1만 원 지급 시작(2.27 국방부 발표).', policyIds: ['veteran_reserve'] },
        { text: '맞춤형 e북 지원 2월 4일~11월 30일 운영 — 전자책·구독·학습도서 연 64,000원(자기부담 20%).', policyIds: ['soldier_selfdev'] },
        { text: '국민내일배움카드 운영규정 5월 11일 개정 — 특화훈련 자부담 최대 60만 원, 훈련장려금 인상.', policyIds: ['veteran_baeum'] },
        { text: '군 복무 학자금 이자면제·건보료 면제는 신청 없이 자동 처리(변동 없음) 재확인.', policyIds: ['soldier_costs'] },
        { text: '병역명문가 예우 협약 병원 확대(지역 의료기관 건강검진 30% 등).', policyIds: ['myeongmun'] }
      ],
      pushes: [
        {
          target: '전역·제대군인',
          title: '예비군 훈련비, 계좌로 들어옵니다',
          body: '지역예비군 기본·작계훈련도 1만 원, 동원훈련Ⅰ형은 9만 5천 원. 훈련비가 입금될 통장이 휴면·압류 상태가 아닌지 확인하세요.'
        },
        {
          target: '현역 복무 중',
          title: '책값 연 6.4만 원, 장병e음에서',
          body: '자기개발비용이 e북 지원으로 바뀌었습니다. 전자책·구독권·학습도서를 장병e음에서 사면 80%를 지원합니다.'
        }
      ]
    },
    {
      quarter: '2026 Q3',
      label: '2026년 3분기',
      status: 'past',
      title: '전직지원금·사이버교육 단가 재확인',
      reviewedAt: '2026-07-10',
      updates: [
        { text: '전직지원금 중기 월 58만·장기 월 81만 원, 전역 후 6개월 내 신청·최장 6개월 재확인.', policyIds: ['veteran_job_fund'] },
        { text: '제대군인 사이버교육 월 3과목·연 12과목, 매월 10~20일 신청 유지.', policyIds: ['veteran_duty_job'] },
        { text: '취업맞춤특기병 기술직무 체험(반도체·식품·자동차) 확대 — 국방전직교육원 moti.or.kr.', policyIds: ['veteran_duty_job'] },
        { text: '2026년 보훈대부 이율 고시 적용(주택구입·임차 2.5%, 생활안정 2.0%, 사업 3.5%).', policyIds: ['merit_housing'] },
        { text: '5~6년차 지역예비군 참가비 2만 원, 대학생예비군 1만 원 적용.', policyIds: ['veteran_reserve'] }
      ],
      pushes: [
        {
          target: '전역·제대군인',
          title: '전역 6개월, 전직지원금 마지막 선',
          body: '5년 이상 복무하고 실업 상태라면 전역 후 6개월 안에 신청해야 합니다. 매월 구직활동 증빙도 필요합니다.'
        },
        {
          target: '국가보훈 대상·가족',
          title: '보훈 대부 이율 2.0~3.5%',
          body: '주택구입·임차는 연 2.5%, 생활안정은 2.0%입니다. 한도는 광역시 기준 주택구입 8천만 원입니다.'
        }
      ]
    },
    {
      quarter: '2026 Q4',
      label: '2026년 4분기',
      status: 'current',
      title: '2027년 예산·주택 우선공급 공고, 연말 정리',
      reviewedAt: '2026-12-15',
      updates: [
        { text: '2027년도 국가유공자 등 주택 우선 공급 계획이 12월 1일 공고 — 신청 기간을 보훈청에서 확인.', policyIds: ['merit_housing'] },
        { text: '2027년도 국가보훈부 예산 7조 2,941억 원 확정(12.3) — 국가유공자 보상금은 정부안 기준 5.0% 인상.', policyIds: ['merit_register'] },
        { text: '2026 Q4 검수(12.15): 정책 18개·수당 단가·한도 재확인, 장병내일준비적금 한도 월 55만 유지.', policyIds: ['soldier_savings'] },
        { text: '연말 국가유공자 신상변동(주소·계좌) 신고, 예비군 1년차 준비 안내.', policyIds: ['merit_register', 'veteran_reserve'] },
        { text: '2027년 병 봉급은 1월 초 공무원보수규정 개정으로 확정 — 1월에 재확인 필요.', policyIds: ['soldier_pay'] }
      ],
      pushes: [
        {
          target: '국가보훈 대상·가족',
          title: '2027년 주택 우선공급 공고 나왔습니다',
          body: '12월 1일 공고된 2027년도 국가유공자 등 주택 우선 공급 계획을 확인하세요. 대부 대상자만 신청할 수 있습니다.'
        },
        {
          target: '전역·제대군인',
          title: '연말, 내년 예비군 1년차 준비',
          body: '전역 다음 연도가 예비군 1년차입니다. 소집통지서와 훈련비 입금 계좌를 미리 정리해 두세요.'
        },
        {
          target: '입영예정',
          title: '겨울 입영, 3종 세팅은 입영 전에',
          body: '급여은행·나라사랑카드·적금 자격확인서를 입영 전에 준비하면 훈련소 첫 주가 가볍습니다.'
        }
      ]
    },
    {
      quarter: '2027 Q1',
      label: '2027년 1분기',
      status: 'next',
      title: '2027년 기준 반영 예정',
      reviewedAt: null,
      updates: [
        { text: '2027년 보훈급여금 인상분을 1월 15일 지급분부터 반영해 단가를 갱신합니다(정부안은 참전명예수당 월 54만 원·무공영예수당 60만~62만 원, 국회 확정액 확인 필요).', policyIds: ['merit_register', 'merit_allowance'] },
        { text: '2027년 병 봉급 확정치(공무원보수규정 개정)와 장병내일준비적금 한도를 반영합니다.', policyIds: ['soldier_pay', 'soldier_savings'] },
        { text: '2027년 예비군 훈련 계획·참가비 단가를 확인합니다.', policyIds: ['veteran_reserve'] },
        { text: '2027년 맞춤형 e북·군 자기개발 사업 기간과 한도를 확인합니다.', policyIds: ['soldier_selfdev'] },
        { text: '2027년 보훈대부 이율 고시(매년 12월 31일)와 전직지원금 단가를 확인합니다.', policyIds: ['merit_housing', 'veteran_job_fund'] }
      ],
      pushes: [
        {
          target: '전체',
          title: '2027년 1분기 기준으로 갱신했습니다',
          body: '보훈급여금·병 봉급·예비군 참가비·대부 이율을 새 기준으로 바꿨습니다. 내 조건을 다시 넣으면 기한을 다시 계산합니다.'
        }
      ]
    }
  ];

  return { QUARTERS: QUARTERS };
});
