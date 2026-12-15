/**
 * 근로안심케어 — 앱 메타데이터 (기준 분기·검수일·상황 유형·지역·2026년 주요 수치·골든타임 규칙)
 *
 * 3개월마다 손볼 순서
 *  1) 아래 dataVersion / currentQuarter / lastReviewedAt / nextReviewAt
 *  2) numbers2026 묶음 — 최저임금·고시 금액이 바뀌면 여기부터 고칩니다.
 *  3) goldenTimes(골든타임 규칙)와 contacts(연락처)
 *
 * 로딩 방식: 브라우저(file:// 포함)는 window.GEUNROCARE, Node(테스트)는 module.exports.
 */
(function (root, factory) {
  var data = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = data;
  }
  if (root) {
    root.GEUNROCARE = root.GEUNROCARE || {};
    Object.keys(data).forEach(function (key) {
      root.GEUNROCARE[key] = data[key];
    });
  }
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null, function () {
  'use strict';

  var META = {
    appName: '근로안심케어',
    tagline: '실직·산재·임금체불·생계위기 근로자를 위한 2026년 정책 길잡이',
    // ↓ 3개월마다 이 다섯 값을 먼저 바꿉니다.
    dataVersion: '2026.4.0',
    currentQuarter: '2026 Q4',
    currentQuarterLabel: '2026년 4분기',
    lastReviewedAt: '2026-12-15',
    nextReviewAt: '2027-03-15',
    reviewCycleMonths: 3,

    // 내 상황 — 한 사람이 여러 상황에 동시에 놓일 수 있어 다중 선택합니다(예: 실직 + 생계위기).
    situations: [
      {
        id: 'unemployed',
        label: '실직·구직중',
        short: '실직',
        desc: '해고·계약만료·권고사직·폐업으로 일자리를 잃었거나 구직 중',
        dateLabel: '퇴직일',
        dateHint: '마지막 근로일(퇴직일)을 넣으면 실업급여 12개월 창과 건강보험 신청 시점을 계산합니다.'
      },
      {
        id: 'injury',
        label: '산재 요양중',
        short: '산재',
        desc: '업무상 부상·질병으로 요양·휴업 중이거나 산재 신청을 앞둔 상태(출퇴근 재해 포함)',
        dateLabel: '재해일',
        dateHint: '재해가 난 날(진단 확정일)을 넣으면 요양·휴업급여 소멸시효와 장해급여 기한을 계산합니다.'
      },
      {
        id: 'unpaid',
        label: '임금체불·분쟁',
        short: '체불',
        desc: '임금·퇴직금을 받지 못했거나 부당해고·징계로 다투는 상태',
        dateLabel: '체불·해고일',
        dateHint: '체불이 시작된 날 또는 해고를 통보받은 날을 넣으면 진정·구제신청 기한을 계산합니다.'
      },
      {
        id: 'emergency',
        label: '생계위기',
        short: '위기',
        desc: '실직·중병·휴폐업 등으로 당장 생활비·주거비가 막막한 상태',
        dateLabel: '위기 발생일',
        dateHint: '위기 상황이 생긴 날을 넣으면 긴급복지 선지원 신청 시점을 안내합니다.'
      }
    ],

    // 만 나이 구간 — 소정급여일수(50세 기준), 청년·중장년 사업 구분에 씁니다.
    ageBands: [
      { id: 'youth', label: '만 15~34세 (청년)', min: 15, max: 34 },
      { id: 'mid', label: '만 35~49세', min: 35, max: 49 },
      { id: 'senior50', label: '만 50~59세', min: 50, max: 59 },
      { id: 'senior60', label: '만 60~69세', min: 60, max: 69 },
      { id: 'over70', label: '만 70세 이상', min: 70, max: 120 },
      { id: 'unknown', label: '선택 안 함', min: 15, max: 120 }
    ],

    // 가구원 수 — 긴급복지 생계지원금·소득기준이 가구원 수별로 다릅니다.
    householdSizes: [
      { id: '1', label: '1인', n: 1 },
      { id: '2', label: '2인', n: 2 },
      { id: '3', label: '3인', n: 3 },
      { id: '4', label: '4인', n: 4 },
      { id: '5', label: '5인', n: 5 },
      { id: '6', label: '6인 이상', n: 6 }
    ],

    // 지역 — 서울은 자치구까지, 그 밖은 권역으로 묶어 지자체·지역본부 안내를 다르게 보여 줍니다.
    regions: [
      { id: 'seoul_dongjak', label: '서울 동작구', short: '동작구', group: 'seoul' },
      { id: 'seoul_gwanak', label: '서울 관악구', short: '관악구', group: 'seoul' },
      { id: 'seoul_seocho', label: '서울 서초구', short: '서초구', group: 'seoul' },
      { id: 'seoul_other', label: '서울 기타 자치구', short: '서울', group: 'seoul' },
      { id: 'gyeonggi', label: '경기·인천', short: '경기·인천', group: 'gyeonggi' },
      { id: 'metro', label: '광역시 (부산·대구·광주·대전·울산)', short: '광역시', group: 'metro' },
      { id: 'nonmetro', label: '비수도권 시·군', short: '비수도권', group: 'nonmetro' },
      { id: 'declining', label: '인구감소지역·고용위기지역', short: '인구감소지역', group: 'declining' }
    ],

    // ── 2026년 기준 수치(고시·사업안내 확인값) ──────────────────────────
    numbers2026: {
      // 최저임금(고용노동부 고시 제2025-47호) — 실업급여 하한·산재 최저보상의 기준
      minimumWage: { hourly: 10320, daily8h: 82560 },

      // 실업급여(구직급여) — 2026.1.1. 이후 이직자 기준
      unemployment: {
        upperDaily: 68100, // 기초일액 상한 113,500원 × 60%
        lowerDaily: 66048, // 최저임금 10,320원 × 8시간 × 80%
        baseCap: 113500,
        rate: 0.6,
        waitingDays: 7,
        periodMonths: 12,
        days: { under50: [120, 150, 180, 210, 240], over50: [120, 180, 210, 240, 270] },
        minDays: 120,
        maxDays: 270
      },

      // 국민취업지원제도 — 2026.1.1.부터 구직촉진수당 월 60만원
      kukchwi: {
        monthly: 600000,
        months: 6,
        familyPerPerson: 100000,
        familyCap: 400000,
        incomeType1: 60,
        incomeType1Youth: 120,
        incomeType2: 100,
        propertyCap: 400000000,
        propertyCapYouth: 500000000,
        participationAllowance: 150000,
        participationAllowanceMax: 250000,
        successMax: 1500000
      },

      // 국민내일배움카드
      naeil: {
        base: 3000000,
        extra: 2000000,
        cap: 5000000,
        validityYears: 5,
        allowanceDayHigh: 5800, // 5시간 이상 훈련일
        allowanceDayLow: 2500, // 5시간 미만 훈련일
        allowanceMonthCapHigh: 116000,
        allowanceMonthCapLow: 50000
      },

      // 산재보험 — 2026년 고시(고용노동부고시 제2025-84호·제2025-95호)
      injury: {
        highStandard: 268299,
        lowStandard: 82560,
        leaveRate: 70,
        lowIncomeRate: 90,
        nursingAlwaysPro: 53060,
        nursingOftenPro: 35370,
        nursingAlwaysFamily: 46250,
        nursingOftenFamily: 30830,
        decisionDays: 7,
        appealDays: 90,
        disabilityDays: {
          1: [329, 1474],
          2: [291, 1309],
          3: [257, 1155],
          4: [224, 1012],
          5: [193, 869],
          6: [164, 737],
          7: [138, 616],
          8: [0, 495],
          9: [0, 385],
          10: [0, 297],
          11: [0, 220],
          12: [0, 154],
          13: [0, 99],
          14: [0, 55]
        }
      },

      // 긴급복지지원 — 2026년 기준중위소득(보건복지부고시 제2025-135호)
      emergency: {
        median: { 1: 2564238, 2: 4199292, 3: 5359036, 4: 6494738, 5: 7556719, 6: 8555952 },
        p75: { 1: 1923179, 2: 3149469, 3: 4019277, 4: 4871054, 5: 5667539, 6: 6416964 },
        living: { 1: 783000, 2: 1286600, 3: 1644000, 4: 1994600, 5: 2324400, 6: 2636700 },
        livingExtra7: 301700,
        medical: 3000000,
        housing: { 1: 398900, 3: 662500, 5: 874100 },
        facility: { 1: 552000, 2: 941700, 3: 1218400, 4: 1494100, 5: 1770800, 6: 2047400 },
        education: { elementary: 127900, middle: 180000, high: 214000 },
        fuelMonthly: 150000,
        funeral: 800000,
        financeBase: 6000000,
        property: { metro: 241000000, small: 152000000, rural: 130000000 },
        livingMonths: 3,
        livingMaxMonths: 6
      },

      // 건강보험 임의계속가입
      nhis: { rate: 7.19, discount: 50, months: 36, priorWindowMonths: 18, priorNeedMonths: 12 },

      // 국민연금 실업크레딧
      pension: { rate: 9.5, supportRate: 75, months: 12, maxIncome: 700000, selfRate: 25 },

      // 임금채권보장(대지급금) — 2026.8.20. 개정 시행
      daejigeup: {
        simpleWage: 7000000,
        simpleRetire: 7000000,
        simpleTotal: 10000000,
        simpleWorking: 7000000,
        dissolvedTotal: 31500000,
        dissolvedWageMonths: 6,
        dissolvedRetireYears: 3
      },

      // 근로복지공단 생활안정자금 융자
      loan: {
        cap: 20000000,
        rate: 1.5,
        guarantee: 0.9,
        medical: 10000000,
        wedding: 12500000,
        funeral: 10000000,
        parent: 20000000,
        child: 20000000,
        small: 2000000,
        incomeLimit: 2680000
      },

      // 체불근로자 생계비 융자
      unpaidLoan: { cap: 10000000, crisisCap: 20000000, rate: 1.5, guarantee: 1.0 }
    },

    // 골든타임 규칙 — 내 상황의 기준일에서 offset만큼 지난 날이 기한입니다.
    //  kind: 'days' | 'months'
    //  tone: 'urgent'(놓치면 소멸) | 'soon'(곧 도래) | 'info'(안내)
    goldenTimes: [
      {
        id: 'gt_ui_window',
        situation: 'unemployed',
        kind: 'months',
        offset: 12,
        tone: 'urgent',
        title: '실업급여 12개월 창이 닫힙니다',
        detail:
          '퇴직 다음 날부터 12개월입니다. 소정급여일수가 남아 있어도 이 기간이 지나면 지급되지 않습니다. 270일을 배정받아도 12개월 안에 다 받아야 합니다.',
        policyIds: ['unemployment_benefit']
      },
      {
        id: 'gt_nhis',
        situation: 'unemployed',
        kind: 'months',
        offset: 2,
        tone: 'soon',
        title: '건강보험 임의계속가입 신청 시기',
        detail:
          '지역가입자 첫 고지서의 납부기한에서 2개월이 지나기 전에 신청해야 합니다(보통 퇴직 2~4개월). 신청해도 첫 임의계속 보험료를 납부기한+2개월 안에 내지 않으면 자격이 취소됩니다.',
        policyIds: ['nhis_continue']
      },
      {
        id: 'gt_early_reemploy',
        situation: 'unemployed',
        kind: 'months',
        offset: 3,
        tone: 'info',
        title: '이르게 재취업하면 조기재취업수당',
        detail:
          '실업 신고일부터 14일이 지난 뒤, 소정급여일수를 1/2 이상 남기고 재취업해 12개월 이상 계속 일하면 남은 급여의 절반을 한 번에 받습니다. 빨리 취업할수록 금액이 커집니다.',
        policyIds: ['early_reemployment']
      },
      {
        id: 'gt_injury_now',
        situation: 'injury',
        kind: 'days',
        offset: 0,
        tone: 'urgent',
        title: '산재 요양급여는 지금 청구하세요',
        detail:
          '산재는 신고 기한이 따로 없지만, 회사가 산재 처리를 미루면 요양비를 먼저 본인이 부담하게 됩니다. 지정병원 원무과 대행이나 근로복지공단 토탈서비스로 바로 접수하고, 공단은 7일 안에 결정합니다.',
        policyIds: ['injury_medical']
      },
      {
        id: 'gt_injury_3y',
        situation: 'injury',
        kind: 'months',
        offset: 36,
        tone: 'info',
        title: '요양·휴업급여 소멸시효 3년',
        detail:
          '요양급여·휴업급여·간병급여를 받을 권리는 3년간 행사하지 않으면 소멸합니다. 한 번이라도 청구하면 업무상 재해 판단이 필요한 첫 청구의 효력이 다른 급여의 시효도 멈춥니다.',
        policyIds: ['injury_medical', 'injury_leave']
      },
      {
        id: 'gt_injury_5y',
        situation: 'injury',
        kind: 'months',
        offset: 60,
        tone: 'info',
        title: '장해급여·유족급여 소멸시효 5년',
        detail:
          '장해급여·유족급여·장례비를 받을 권리는 5년입니다. 증상이 고정(치유)된 날부터 세므로, 수술이나 재요양이 끝난 시점을 기준으로 확인하세요.',
        policyIds: ['injury_disability']
      },
      {
        id: 'gt_unpaid_jinjeong',
        situation: 'unpaid',
        kind: 'months',
        offset: 12,
        tone: 'urgent',
        title: '간이대지급금 진정 기한 1년',
        detail:
          '퇴직 다음 날부터 1년 안에 노동청에 진정을 제기해야 체불임금등 사업주확인서가 나오고, 그 확인서로 간이대지급금을 청구할 수 있습니다. 소송으로 가면 2년입니다.',
        policyIds: ['unpaid_guarantee']
      },
      {
        id: 'gt_unpaid_3y',
        situation: 'unpaid',
        kind: 'months',
        offset: 36,
        tone: 'info',
        title: '임금채권 소멸시효 3년',
        detail:
          '임금·퇴직금을 받을 권리는 3년입니다. 대지급금 한도를 넘는 금액은 민사소송으로 받아야 하므로, 3년이 지나기 전에 내용증명·소송 등으로 시효를 끊어 두세요.',
        policyIds: ['unpaid_guarantee', 'legal_aid']
      },
      {
        id: 'gt_unfair_3m',
        situation: 'unpaid',
        kind: 'months',
        offset: 3,
        tone: 'urgent',
        title: '부당해고 구제신청 3개월',
        detail:
          '부당해고·징계를 당한 날부터 3개월 안에 관할 지방노동위원회에 구제신청을 해야 합니다. 이 기간이 지나면 노동위원회 구제를 받을 수 없고 민사소송만 남습니다.',
        policyIds: ['unfair_dismissal']
      },
      {
        id: 'gt_emergency_now',
        situation: 'emergency',
        kind: 'days',
        offset: 0,
        tone: 'urgent',
        title: '긴급복지 생계비는 오늘 신청할 수 있습니다',
        detail:
          '위기사유와 소득·재산 기준만 맞으면 선지원 후 사후조사로 먼저 지급합니다. 주민센터 방문이 어려우면 보건복지상담센터(129)에 전화해도 접수됩니다.',
        policyIds: ['emergency_welfare']
      },
      {
        id: 'gt_emergency_extend',
        situation: 'emergency',
        kind: 'months',
        offset: 3,
        tone: 'info',
        title: '긴급복지 생계지원 3개월 뒤 연장 심사',
        detail:
          '생계지원은 우선 3개월 지급하고, 위기가 계속되면 긴급지원심의위원회 심의를 거쳐 연장합니다(총 6개월). 3개월이 끝나기 전에 담당자에게 연장 상담을 요청하세요.',
        policyIds: ['emergency_welfare']
      }
    ],

    contacts: [
      { name: '고용노동부 고객상담센터', phone: '1350', note: '실업급여·국민취업지원·내일배움카드·임금체불' },
      { name: '근로복지공단', phone: '1588-0075', note: '산재보험 급여·생활안정자금·체불 생계비 융자' },
      { name: '국민건강보험공단', phone: '1577-1000', note: '임의계속가입·건강보험료' },
      { name: '국민연금공단', phone: '1355', note: '실업크레딧·연금보험료' },
      { name: '보건복지상담센터', phone: '129', note: '긴급복지·생계·의료·주거 지원' },
      { name: '대한법률구조공단', phone: '132', note: '무료 법률상담·소송대리(임금체불)' },
      { name: '중앙노동위원회', phone: '1544-1114', note: '부당해고·부당노동행위 구제신청' },
      { name: '고용24', phone: '1577-7114', note: '고용24 사이트 이용 문의(한국고용정보원)' }
    ],

    reporting: {
      // 제보는 브라우저 localStorage에만 저장됩니다(서버 없음).
      storageHint: '제보는 이 기기에만 저장되고, 다음 분기 검수 때 목록을 확인해 반영합니다.'
    }
  };

  return { META: META };
});
