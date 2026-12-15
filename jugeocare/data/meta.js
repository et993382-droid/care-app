/**
 * 주거안심케어 — 앱 메타데이터
 * 분기(3개월)마다 이 파일의 기준 분기·검수일·다음 검수 예정일과 날짜 고정 기한을 먼저 갱신합니다.
 * 로딩 방식: 브라우저(file:// 포함)는 window.JUGEOCARE, Node(테스트)는 module.exports.
 */
(function (root, factory) {
  var data = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = data;
  }
  if (root) {
    root.JUGEOCARE = root.JUGEOCARE || {};
    Object.keys(data).forEach(function (key) {
      root.JUGEOCARE[key] = data[key];
    });
  }
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null, function () {
  'use strict';

  var META = {
    appName: '주거안심케어',
    tagline: '전세사기 예방 · 피해지원 · 1인가구 주거 길잡이',
    dataVersion: '2026.4.0',
    // ↓ 3개월마다 이 세 값을 먼저 바꿉니다.
    currentQuarter: '2026 Q4',
    currentQuarterLabel: '2026년 4분기',
    lastReviewedAt: '2026-12-15',
    nextReviewAt: '2027-03-15',
    reviewCycleMonths: 3,

    /**
     * 내 주거 상태 4단계. 정책 카드의 stages 배열에 이 id가 들어 있습니다.
     * 카드가 여러 단계에 걸치면(예: 전입신고) 배열에 두 개 이상을 적습니다.
     */
    statuses: [
      {
        id: 'prep',
        label: '계약 준비',
        sub: '계약 전·잔금 전',
        desc: '등기부등본과 위험진단부터 보증 가입까지, 계약 전에 끝내야 하는 순서를 모았습니다.'
      },
      {
        id: 'living',
        label: '거주·예방',
        sub: '살고 있는 중',
        desc: '전입신고·확정일자를 지키고, 만기 통지와 보증 갱신 시점을 챙깁니다.'
      },
      {
        id: 'victim',
        label: '피해·경매',
        sub: '보증금 미반환',
        desc: '임차권등기·배당요구부터 피해자 결정, LH 매입, 긴급주거까지 순서대로 정리했습니다.'
      },
      {
        id: 'single',
        label: '1인가구 월세',
        sub: '월세 거주',
        desc: '주거급여·청년월세·LH 청년주택과 서울 1인가구 동행서비스를 모았습니다.'
      }
    ],

    /** 정책 목록 위 단계 필터 (전체 + 4단계) */
    stages: [
      { id: 'all', label: '전체' },
      { id: 'prep', label: '계약 전' },
      { id: 'living', label: '거주 중' },
      { id: 'victim', label: '피해·경매' },
      { id: 'single', label: '월세·1인가구' }
    ],

    /** 보증금 구간 — 소액임차인·보증 가입·지원 한도를 가늠하는 값 */
    depositBands: [
      { id: 'low', label: '5천만 원 이하', value: 30000000 },
      { id: 'under1', label: '5천만~1억 원', value: 70000000 },
      { id: '1to2', label: '1억~2억 원', value: 150000000 },
      { id: '2to3', label: '2억~3억 원', value: 250000000 },
      { id: '3to5', label: '3억~5억 원', value: 400000000 },
      { id: 'over5', label: '5억 원 초과', value: 600000000 }
    ],

    /** 청년·신혼 구분 — 보증료 지원 비율과 청년 사업 자격에 씁니다. */
    youthTypes: [
      { id: 'youth', label: '청년 (만 19~39세)' },
      { id: 'newlywed', label: '신혼부부 (혼인 7년 이내)' },
      { id: 'general', label: '일반' }
    ],

    /**
     * 17개 시·도. zone은 소액임차인 최우선변제 기준을 고를 때 씁니다.
     * seoul | overpop(과밀억제권역·세종) | metro(광역시) | other
     * ※ 경기·인천은 과밀억제권역 기준으로 계산합니다. 군 지역 등은 실제 기준이 다를 수 있습니다.
     */
    regions: [
      { id: 'seoul', label: '서울', zone: 'seoul' },
      { id: 'gyeonggi', label: '경기', zone: 'overpop' },
      { id: 'incheon', label: '인천', zone: 'overpop' },
      { id: 'busan', label: '부산', zone: 'metro' },
      { id: 'daegu', label: '대구', zone: 'metro' },
      { id: 'gwangju', label: '광주', zone: 'metro' },
      { id: 'daejeon', label: '대전', zone: 'metro' },
      { id: 'ulsan', label: '울산', zone: 'metro' },
      { id: 'sejong', label: '세종', zone: 'overpop' },
      { id: 'gangwon', label: '강원', zone: 'other' },
      { id: 'chungbuk', label: '충북', zone: 'other' },
      { id: 'chungnam', label: '충남', zone: 'other' },
      { id: 'jeonbuk', label: '전북', zone: 'other' },
      { id: 'jeonnam', label: '전남', zone: 'other' },
      { id: 'gyeongbuk', label: '경북', zone: 'other' },
      { id: 'gyeongnam', label: '경남', zone: 'other' },
      { id: 'jeju', label: '제주', zone: 'other' }
    ],

    /**
     * 소액임차인 최우선변제 — 주택임대차보호법 시행령 제10조·제11조(2023.2.21 개정).
     * depositMax: 우선변제 대상이 되는 보증금 상한, priority: 보증금 중 먼저 변제받는 금액.
     */
    smallTenant: {
      seoul: { depositMax: 165000000, priority: 55000000, label: '서울' },
      overpop: { depositMax: 145000000, priority: 48000000, label: '과밀억제권역·세종·용인·화성·김포' },
      metro: { depositMax: 85000000, priority: 28000000, label: '광역시·안산·광주·파주·이천·평택' },
      other: { depositMax: 75000000, priority: 25000000, label: '그 밖의 지역' }
    },

    /** 2026년 주거급여 기준임대료(원/월). 1인 가구 기준으로 요약 바에 표시합니다. */
    housingBenefit2026: {
      year: 2026,
      standard: { seoul: 1230834, '2': 2015660, '4': 3117474 },
      rent: {
        seoul: { 1: 369000, 2: 414000, 4: 571000 },
        overpop: { 1: 300000, 2: 335000, 4: 463000 },
        metro: { 1: 247000, 2: 275000, 4: 381000 },
        other: { 1: 212000, 2: 238000, 4: 329000 }
      }
    },

    incomeLevels: [
      { id: 'basic', label: '기초수급·차상위' },
      { id: 'median48', label: '기준중위 48% 이하' },
      { id: 'median60', label: '기준중위 60% 이하' },
      { id: 'median100', label: '기준중위 100% 이하' },
      { id: 'over', label: '그 이상·소득 무관' }
    ],

    /**
     * 골든타임 — 놓치면 되돌리기 어려운 기한.
     * anchor: 'moveIn'(전입·잔금일) | 'contractEnd'(계약 만료 연월) | 'auctionEnd'(배당요구 종기일)
     *         | 'fixed'(법령·사업 고정일) | 'none'(날짜 없이 순서만 안내)
     * offsetMonths/offsetDays: 기준일에서 앞(-)·뒤(+)로 옮긴 날.
     */
    goldenTimes: [
      {
        id: 'g_prep_check',
        status: 'prep',
        anchor: 'none',
        title: '계약서에 도장 찍기 전 — 위험진단 한 번',
        detail:
          '안심전세앱에 주소와 보증금을 넣으면 등기·확정일자·전입세대·체납 정보를 묶어 위험도를 3단계로 보여 줍니다. 결과가 위험이면 계약을 다시 생각하고, 주의면 이유를 확인하세요.',
        policyIds: ['prevent-checkup']
      },
      {
        id: 'g_prep_movein',
        status: 'prep',
        anchor: 'moveIn',
        title: '잔금일 = 전입신고 + 확정일자',
        detail:
          '대항력은 전입신고에서, 우선변제권은 확정일자에서 시작합니다. 같은 날 처리하지 않으면 그사이 설정된 근저당에 밀릴 수 있습니다.',
        policyIds: ['move-in-fixed-date', 'deposit-guarantee']
      },
      {
        id: 'g_prep_guarantee',
        status: 'prep',
        anchor: 'moveIn',
        offsetMonths: 12,
        title: '반환보증 가입 기한(2년 계약이면 1년)',
        detail:
          '신규 계약은 잔금지급일과 전입신고일 중 늦은 날부터 계약기간의 1/2이 지나기 전까지만 가입할 수 있습니다. 기한을 넘기면 보증금을 지킬 장치가 사라집니다.',
        policyIds: ['deposit-guarantee', 'guarantee-fee-support']
      },
      {
        id: 'g_living_notice',
        status: 'living',
        anchor: 'contractEnd',
        offsetMonths: -2,
        title: '계약만료 2개월 전 — 갱신·해지 통지 마감',
        detail:
          '갱신거절·조건변경 통지는 만료 6개월 전부터 2개월 전까지입니다. 이 기간을 넘기면 같은 조건으로 묵시적 갱신되고, 그때는 해지통지 후 3개월이 지나야 효력이 생깁니다.',
        policyIds: ['contract-renewal', 'lease-registration']
      },
      {
        id: 'g_living_window',
        status: 'living',
        anchor: 'contractEnd',
        offsetMonths: -6,
        title: '갱신거절 통지가 열리는 시점(만료 6개월 전)',
        detail:
          '만료 6개월 전부터 임대인·임차인 모두 갱신거절과 조건변경을 통지할 수 있습니다. 집주인이 "나가 달라"고 구두로 말해도 이 기간과 서면이 아니면 효력이 약합니다.',
        policyIds: ['contract-renewal']
      },
      {
        id: 'g_living_fee',
        status: 'living',
        anchor: 'none',
        title: '보증 가입 직후 — 보증료 지원 신청',
        detail:
          '보증료를 낸 뒤 영수증(보증서)을 챙겨 정부24·구청에 신청하면 청년·신혼은 전액, 그 외는 90%를 최대 40만 원까지 돌려받습니다. 예산이 차면 조기 마감됩니다.',
        policyIds: ['guarantee-fee-support']
      },
      {
        id: 'g_victim_auction',
        status: 'victim',
        anchor: 'auctionEnd',
        title: '배당요구 종기일 — 배당요구서 제출',
        detail:
          '배당요구 종기일을 넘기면 경매 배당에서 제외됩니다. 임차권등기를 마쳤더라도 배당요구는 따로 해야 하고, 종기일은 법원 매각공고에 나옵니다.',
        policyIds: ['lease-registration', 'small-tenant-priority']
      },
      {
        id: 'g_victim_decision',
        status: 'victim',
        anchor: 'fixed',
        fixedDate: '2027-05-31',
        title: '전세사기피해자 결정 신청 마감',
        detail:
          '특별법 유효기간이 2027년 5월 31일까지입니다(2025년 5월 31일 이전 최초 계약자 대상). 결정 전에는 경·공매 유예와 우선매수권을 쓸 수 없으니 피해를 알게 된 즉시 접수하세요.',
        policyIds: ['fraud-victim-decision']
      },
      {
        id: 'g_victim_register_fee',
        status: 'victim',
        anchor: 'fixed',
        fixedDate: '2026-12-31',
        title: '임차권등기 등록면허세 면제 종료',
        detail:
          '전세사기피해자는 임차권등기 등록면허세와 등기신청수수료가 면제되는데, 등록면허세 면제는 2026년 12월 31일까지입니다. 연내에 신청하면 비용 부담이 없습니다.',
        policyIds: ['lease-registration']
      },
      {
        id: 'g_victim_defer',
        status: 'victim',
        anchor: 'none',
        title: '경·공매 유예·우선매수는 결정 직후',
        detail:
          '피해자 결정을 받으면 법원·세무서에 경·공매 유예·정지를 직접 신청하고, LH에 매입을 요청해 우선매수권을 넘길 수 있습니다. 매각기일이 잡히기 전에 움직여야 합니다.',
        policyIds: ['fraud-victim-decision', 'lh-buyback']
      },
      {
        id: 'g_single_movein',
        status: 'single',
        anchor: 'moveIn',
        title: '이사 당일 — 전입신고·확정일자·임대차신고',
        detail:
          '월세도 보증금이 있으면 전입신고와 확정일자를 챙겨야 합니다. 보증금 6천만 원 초과 또는 월세 30만 원 초과 계약은 30일 안에 임대차신고도 해야 합니다.',
        policyIds: ['move-in-fixed-date', 'small-tenant-priority']
      },
      {
        id: 'g_single_monthly',
        status: 'single',
        anchor: 'none',
        title: '청년월세 — 다음 모집 공고 확인',
        detail:
          '2026년 접수는 3월 30일~5월 29일이었고 9월 14일 선정자를 발표했습니다. 2027년 모집 일정은 복지로 공고에서 확인하고, 그 전에 소득·재산 서류를 준비해 두세요.',
        policyIds: ['youth-monthly-rent']
      }
    ],

    /** 날짜와 무관하게 늘 확인해야 하는 기준 (요약·상세에 표시) */
    fixedFacts: [
      { label: '특별법 유효기간', value: '2027-05-31' },
      { label: '소액임차인 기준', value: '2023-02-21 개정' },
      { label: '기준중위소득', value: '2026년 고시' }
    ],

    // 2026년 기준중위소득 (보건복지부 고시 제2025-135호)
    medianIncome2026: {
      year: 2026,
      households: { 1: 2564238, 2: 4199292, 3: 5359036, 4: 6494738, 5: 7556719, 6: 8555952 }
    },

    contacts: [
      { name: 'HUG 안심전세포털', phone: '1566-9009', note: '전세보증·피해확인서·경공매 지원' },
      { name: '전세피해지원센터', phone: '1533-8119', note: '피해 상담·경공매 대행·긴급주거' },
      { name: 'LH 콜센터', phone: '1600-1004', note: '피해주택 매입·청년 매입임대' },
      { name: '주택도시기금', phone: '1599-0001', note: '버팀목·전세피해 대환·디딤돌' },
      { name: '보건복지상담센터', phone: '129', note: '주거급여·긴급복지·청년월세' },
      { name: '서울 다산콜센터', phone: '02-120', note: '청년 임차보증금·1인가구' },
      { name: '일인친구 콜센터', phone: '1533-1179', note: '서울 1인가구 동행서비스' },
      { name: '대법원 전자소송', phone: '1877-2192', note: '임차권등기명령 접수' },
      { name: '인터넷등기소', phone: '1544-0770', note: '등기사항전부증명서 발급' }
    ],

    reporting: {
      storageHint: '제보는 이 기기에만 저장되며 분기 검수 때 반영됩니다.'
    }
  };

  return { META: META };
});
