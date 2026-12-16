/**
 * 아이봄케어 — 앱 메타데이터 (기준 분기·검수일·단계·지역·2026년 주요 수치·D-Day 규칙)
 *
 * 3개월마다 손볼 순서
 *  1) currentQuarter / lastReviewedAt / nextReviewAt / dataVersion
 *  2) caps 아래 2026년 수치(급여 상한·바우처 금액·보육료 단가)
 *  3) deadlines(D-Day 규칙)와 contacts(연락처)
 *
 * 로딩 방식: 브라우저(file:// 포함)는 window.IBOM, Node(테스트)는 module.exports.
 */
(function (root, factory) {
  var data = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = data;
  }
  if (root) {
    root.IBOM = root.IBOM || {};
    Object.keys(data).forEach(function (key) {
      root.IBOM[key] = data[key];
    });
  }
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null, function () {
  'use strict';

  var META = {
    appName: '아이봄케어',
    tagline: '임신부터 초등 입학까지, 놓치면 사라지는 지원금을 시기별로',
    // ↓ 3개월마다 이 다섯 값을 먼저 바꿉니다.
    dataVersion: '2026.4.0',
    currentQuarter: '2026 Q4',
    currentQuarterLabel: '2026년 4분기',
    lastReviewedAt: '2026-12-15',
    nextReviewAt: '2027-03-15',
    reviewCycleMonths: 3,

    // 단계(로드맵) — 부모의 시기 기준
    stages: [
      { id: 'stage1', label: '준비·임신', sub: '임신 준비~출산 전', desc: '난임 시술, 임신 확인, 산전검사, 임신 중 근로 보호' },
      { id: 'stage2', label: '출산·신생아', sub: '출산~생후 60일', desc: '출생신고와 함께 신청하는 일시금·바우처, 산후 회복 지원' },
      { id: 'stage3', label: '영아기', sub: '0~23개월', desc: '부모급여, 아동수당, 육아휴직, 돌봄 서비스' },
      { id: 'stage4', label: '유아·초등', sub: '2~8세', desc: '보육료·유아학비, 육아기 단축근무, 다자녀 혜택' }
    ],

    // 가구·근무 형태
    workTypes: [
      { id: 'dual', label: '맞벌이·직장인', short: '맞벌이' },
      { id: 'single', label: '외벌이·전업양육', short: '외벌이' }
    ],

    // 보육 형태
    careTypes: [
      { id: 'home', label: '가정양육', short: '가정양육' },
      { id: 'facility', label: '어린이집·유치원', short: '기관' }
    ],

    // 소득 구분
    incomeLevels: [
      { id: 'basic', label: '기초생활·차상위', short: '수급·차상위' },
      { id: 'median150', label: '기준중위소득 150% 이하', short: '중위 150%' },
      { id: 'general', label: '일반(소득 기준 없음 포함)', short: '일반' }
    ],

    // 거주 지역 — 모든 정책의 localOverrides 키와 1:1
    regions: [
      { id: 'seoul', label: '서울특별시', short: '서울' },
      { id: 'gyeonggi', label: '경기도', short: '경기' },
      { id: 'nonmetro', label: '비수도권 광역시·도', short: '비수도권' },
      { id: 'depop', label: '인구감소지역', short: '인구감소' }
    ],

    // 자녀 순위(첫째·둘째·셋째 이상) — 첫만남·산후조리금액 계산에 사용
    birthOrders: [
      { id: 1, label: '첫째', short: '첫째' },
      { id: 2, label: '둘째', short: '둘째' },
      { id: 3, label: '셋째 이상', short: '셋째+' }
    ],

    // ── 2026년 기준 수치 (고시·사업안내 확인값, 출처 docs/SOURCES.md) ──
    caps: {
      // 출생·영아 현금
      firstMeeting: { first: 2000000, second: 3000000 }, // 첫만남이용권 (2024.1.1 이후 출생아)
      parentBenefit: { age0: 1000000, age1: 500000 }, // 부모급여
      daycareFee: { age0: 584000, age1: 515000, age2: 426000, age35: 280000 }, // 2026 보육료 단가
      parentBenefitGap0: 416000, // 만 0세 어린이집 이용 시 부모급여 차액
      homeCareAllowance: 100000, // 가정양육수당 (24~86개월 미만)
      nuriExtra: 50000, // 2026 3~5세 유아학비·보육료 5만 원 추가지원
      childAllowance: 100000, // 아동수당 기본
      childAllowanceExtra: { nonmetro: 5000, depop: 10000, depopSpecial: 20000, giftCard: 10000 },
      // 임신·출산
      voucherSingle: 1000000,
      voucherMulti: 1400000,
      voucherRemote: 200000, // 분만취약지 추가
      prenatalMultiPerFetus: 1000000, // 다태아는 태아당 100만 원까지 추가
      infertilityFresh: 1100000,
      infertilityFrozen: 500000,
      infertilityIui: 300000,
      infertilityTry: 25, // 출산당 25회 (체외 20 + 인공 5)
      highRiskCap: 3000000,
      postpartumGov: { first: 1002000, firstSelf: 462000, second: 1794000, secondSelf: 402000 }, // 산모신생아 표준형(단태)
      seoulPostpartum: { first: 1000000, second: 1200000, third: 1500000 },
      seoulTransport: { first: 700000, second: 800000, third: 1000000 },
      // 의료비
      premature: { under1kg: 20000000, under15: 10000000, under20: 5000000, under25: 4000000 },
      congenital: 7000000,
      // 일·가정 양립
      birthLeave: { d90: 6600000, d100: 7333330, d120: 8800000 }, // 출산전후휴가 급여 상한
      spouseLeave: 1684210, // 배우자 출산휴가 급여 상한(20일)
      infertilityLeaveCap: 336840, // 난임치료휴가 급여 상한(4일분, 2026.11.27 시행)
      parentalLeave: { m1to3: 2500000, m4to6: 2000000, m7plus: 1600000, floor: 700000, singleParentM1to3: 3000000 },
      sixPlusSix: [2500000, 2500000, 3000000, 3500000, 4000000, 4500000],
      workReduction: { first10h: 2500000, rest: 1600000 },
      tenOClock: 300000, // 사업주 지원금(월)
      // 돌봄·다자녀
      idolbomHourly: 12790,
      idolbomComposite: 16620,
      diaper: 90000,
      formula: 110000,
      multiCarTax: { two: 700000, three: 1400000 },
      multiElectricCap: 16000,
      childTaxCredit: { one: 250000, two: 550000, threePlus: 950000, extraPerChild: 400000 }
    },

    // ── D-Day 규칙 — 프로필(임신 주차·아이 개월수)에 따라 자동 계산 ──
    // when.type
    //  week: 임신 N주가 되면(지금 기준) / dueMinus: 출산예정일 N일 전
    //  duePlus: 출산예정일(출산일) N일 후 / birthPlusMonths: 출생 N개월 후
    //  childYears: 만 N세 생일
    // need: pregnancy(임신 중에만) | child(양육 중에만) | any(양쪽 모두)
    deadlines: [
      {
        id: 'voucher',
        need: 'pregnancy',
        when: { type: 'week', value: 5 },
        title: '진료비 바우처 100만 원, 임신 확인 즉시',
        detail: '임신 확인서를 받은 날 바로 신청해야 산전검사 본인부담을 바우처로 낼 수 있어요. 신청 전 진료비는 소급되지 않습니다.',
        policyIds: ['maternity_voucher']
      },
      {
        id: 'supplement',
        need: 'pregnancy',
        when: { type: 'week', value: 8 },
        title: '보건소 임산부 등록 — 엽산제·철분제 무료',
        detail: '보건소에 등록하면 모자보건수첩과 엽산제(임신 전후 3개월분), 임신 16주부터 철분제(5개월분)를 무료로 받아요.',
        policyIds: ['preg_supplement']
      },
      {
        id: 'work_early',
        need: 'pregnancy',
        when: { type: 'week', value: 10 },
        title: '임신 12주 이내 — 근로시간 단축 신청 구간',
        detail: '임신 12주 이내에는 1일 2시간 단축을 신청할 수 있어요. 임금 삭감 없이, 3일 전 진단서를 붙여 회사에 내면 됩니다.',
        policyIds: ['preg_work']
      },
      {
        id: 'work_late',
        need: 'pregnancy',
        when: { type: 'week', value: 32 },
        title: '임신 32주 이후 — 단축근무 다시 신청 가능',
        detail: '32주부터 출산 전날까지 다시 1일 2시간 단축을 신청할 수 있어요. 고위험 임신이면 주수와 상관없이 전 기간 됩니다.',
        policyIds: ['preg_work']
      },
      {
        id: 'postpartum_care',
        need: 'pregnancy',
        when: { type: 'dueMinus', value: 40 },
        title: '출산 40일 전 — 산모·신생아 건강관리 신청 시작',
        detail: '출산예정일 40일 전부터 출생 후 60일까지 신청해요. 인기 지역은 바우처가 일찍 차니 미리 신청하세요.',
        policyIds: ['postpartum_care']
      },
      {
        id: 'birth60',
        need: 'any',
        when: { type: 'duePlus', value: 60 },
        title: '출생 60일 — 부모급여·아동수당·기저귀 소급 마감',
        detail: '출생일 포함 60일 안에 신청해야 출생한 달부터 소급돼요. 기저귀·조제분유도 60일 안이면 24개월분을 받습니다.',
        policyIds: ['parent_benefit', 'child_allowance', 'diaper_formula']
      },
      {
        id: 'birth180',
        need: 'any',
        when: { type: 'duePlus', value: 180 },
        title: '출생 180일 — 서울 산후조리경비·교통비 마감',
        detail: '서울 산후조리경비는 180일, 교통비는 6개월 안에 신청해야 해요. 신청일 기준 서울 90일 거주 요건이 있습니다.',
        policyIds: ['seoul_preg_postpartum']
      },
      {
        id: 'sixplus6',
        need: 'any',
        when: { type: 'birthPlusMonths', value: 18 },
        title: '생후 18개월 — 6+6 부모육아휴직제 마지막',
        detail: '부모가 모두 육아휴직을 쓰면 첫 6개월 급여가 최대 450만 원까지 올라가요. 자녀가 18개월이 되기 전에 시작해야 합니다.',
        policyIds: ['parental_leave']
      },
      {
        id: 'first24',
        need: 'any',
        when: { type: 'birthPlusMonths', value: 24 },
        title: '생후 24개월 — 첫만남이용권 잔액 소멸·부모급여 종료',
        detail: '첫만남이용권은 출생일부터 2년이 지나면 잔액이 사라져요. 같은 달에 부모급여가 끝나고 양육수당(월 10만 원)으로 바뀝니다.',
        policyIds: ['first_meeting', 'parent_benefit', 'childcare_fee']
      },
      {
        id: 'idolbom36',
        need: 'any',
        when: { type: 'birthPlusMonths', value: 36 },
        title: '생후 36개월 — 영아종일제 아이돌봄 종료',
        detail: '영아종일제는 생후 36개월까지만 쓸 수 있어요. 그 뒤로는 시간제로 바뀌니 3월 전에 다시 신청하세요.',
        policyIds: ['idolbom']
      },
      {
        id: 'child9',
        need: 'any',
        when: { type: 'childYears', value: 9 },
        title: '만 9세 — 아동수당 지급 마지막 해',
        detail: '2026년 아동수당은 만 9세 미만까지 나와요. 2027년 10세, 2030년 13세 미만으로 매년 한 살씩 늘어납니다.',
        policyIds: ['child_allowance']
      },
      {
        id: 'child12',
        need: 'any',
        when: { type: 'childYears', value: 12 },
        title: '만 12세 — 육아기 단축근무·아이돌봄 마지막',
        detail: '육아기 단축근무·아이돌봄(시간제)·10시 출근제는 만 12세 이하(초6)까지 쓸 수 있어요.',
        policyIds: ['work_reduction', 'idolbom']
      }
    ],

    contacts: [
      { name: '보건복지상담센터', phone: '129', note: '복지 서비스·바우처 전반' },
      { name: '아이사랑 헬프데스크', phone: '1566-3232', note: '보육료 결제·입소대기·국민행복카드(단축번호 1번)' },
      { name: '국민건강보험공단', phone: '1577-1000', note: '진료비 바우처·임신출산 진료비' },
      { name: '고용노동부 고객상담센터', phone: '1350', note: '육아휴직·출산휴가·단축근무 급여' },
      { name: '한국전력', phone: '123', note: '출산·다자녀 전기요금 할인' },
      { name: '한국사회보장정보원', phone: '1566-3232', note: '첫만남이용권·기저귀 바우처 잔액' }
    ],

    reporting: {
      storageHint: '제보는 이 기기에만 저장되고, 다음 분기 검수 때 목록을 확인해 반영합니다.'
    }
  };

  return { META: META };
});
