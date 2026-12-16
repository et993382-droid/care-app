/**
 * 늘품 · 사장님 — 앱 메타데이터와 화면 설정 (늘품 시리즈 07 · 소상공인·자영업자)
 * 정책 18건은 work/sajangnimcare/data/ 의 2026 Q4 검증본을 그대로 씁니다.
 * 분기(3개월)마다 이 파일의 기준 분기·검수일·다음 검수 예정일을 먼저 갱신합니다.
 * 로딩 방식: 브라우저(file:// 포함)는 window.NEULPUM_APP, Node(테스트)는 module.exports.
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

  var REGIONS = [
    { id: 'national', label: '전국 공통', short: '전국 공통', group: 'national' },
    { id: 'seoul', label: '서울', short: '서울', group: 'seoul' },
    { id: 'gyeonggi', label: '경기', short: '경기', group: 'gyeonggi' },
    { id: 'incheon', label: '인천', short: '인천', group: 'gyeonggi' },
    { id: 'busan', label: '부산', short: '부산', group: 'noncap' },
    { id: 'daegu', label: '대구', short: '대구', group: 'noncap' },
    { id: 'daejeon', label: '대전', short: '대전', group: 'noncap' },
    { id: 'ulsan', label: '울산', short: '울산', group: 'noncap' },
    { id: 'sejong', label: '세종', short: '세종', group: 'noncap' },
    { id: 'gangwon', label: '강원', short: '강원', group: 'noncap' },
    { id: 'chungbuk', label: '충북', short: '충북', group: 'noncap' },
    { id: 'chungnam', label: '충남', short: '충남', group: 'noncap' },
    { id: 'jeonbuk', label: '전북', short: '전북', group: 'noncap' },
    { id: 'gwangju_jeonnam', label: '전남광주통합특별시', short: '전남광주', group: 'noncap' },
    { id: 'gyeongbuk', label: '경북', short: '경북', group: 'noncap' },
    { id: 'gyeongnam', label: '경남', short: '경남', group: 'noncap' },
    { id: 'jeju', label: '제주', short: '제주', group: 'noncap' }
  ];

  var REVENUE = [
    { id: 'all', label: '전체·모르면 그대로', max: null, short: '' },
    { id: 'lt1040', label: '1억 400만 원 미만', max: 104000000, short: '1억 400만↓' },
    { id: 'lt3eok', label: '3억 원 미만', max: 300000000, short: '3억↓' },
    { id: 'lt10eok', label: '10억 원 미만', max: 1000000000, short: '10억↓' },
    { id: 'lt30eok', label: '30억 원 미만', max: 3000000000, short: '30억↓' },
    { id: 'gte30eok', label: '30억 원 이상', max: null, short: '30억↑' }
  ];

  var STAGES = [
    { id: 'pre', label: '예비창업', sub: '사업자등록 전' },
    { id: 'run', label: '영업중', sub: '정상 영업 중' },
    { id: 'crisis', label: '경영위기', sub: '매출 감소·연체' },
    { id: 'close', label: '폐업·재기', sub: '폐업 준비·재창업' }
  ];

  function regionGroup(id) {
    // 2026.7.1 전남광주통합특별시 출범 전 저장값(광주·전남)도 비수도권 안내로 이어 줍니다.
    if (id === 'gwangju' || id === 'jeonnam') return 'noncap';
    for (var i = 0; i < REGIONS.length; i += 1) {
      if (REGIONS[i].id === id) return REGIONS[i].group;
    }
    return 'national';
  }

  var META = {
    appName: '늘품 · 사장님',
    wordmark: '늘품 · 사장님',
    seriesNo: 7,
    tagline: '소상공인 · 자영업자 · 폐업재기 정책 길잡이',
    description:
      '소상공인과 자영업자가 매출·고정비·위기·폐업 국면마다 쓸 수 있는 2026년 제도를, 신청 시기 순서대로 안내합니다.',
    dataVersion: '2026.4.0',
    // ↓ 3개월마다 이 세 값을 먼저 바꿉니다.
    currentQuarter: '2026 Q4',
    currentQuarterLabel: '2026년 4분기',
    lastReviewedAt: '2026-12-15',
    nextReviewAt: '2027-03-15',
    reviewCycleMonths: 3,

    stages: STAGES,
    regions: REGIONS,
    revenueBands: REVENUE,

    // 날짜가 고정된 신청 창 (매년 반복되는 것은 월·일로 계산합니다)
    deadlines: [
      { monthDay: '12-23', label: '2026년분 대환대출 확인서 효력 마감', policyId: 'refinance' },
      { monthDay: '12-31', label: '경영안정 바우처 신청 마감 (18시)', policyId: 'voucher' },
      { monthDay: '02-26', label: '경영안정 바우처 사용 기한', policyId: 'voucher' },
      { monthDay: '01-05', label: '소상공인 정책자금 접수 개시 (2026년 대리대출 기준, 2027년 일정 공고 확인)', policyId: 'policy_loan_general' },
      { monthDay: '02-01', label: '혁신 소상공인 창업지원 접수 (1~2월)', policyId: 'startup_support' },
      { monthDay: '03-13', label: '스마트상점 1차 모집 (3월 중순)', policyId: 'digital_store' }
    ],
    rules: [],

    contacts: [
      { name: '소상공인 통합콜센터', phone: '1533-0100', note: '정책자금·재기지원·희망리턴패키지(4번)' },
      { name: '중소기업 통합콜센터', phone: '1357', note: '소상공인 지원사업 전반' },
      { name: '경영안정 바우처 전용', phone: '1533-0600', note: '바우처 신청·사용처' },
      { name: '근로복지공단', phone: '1588-0075', note: '자영업자 고용보험 가입·두루누리' },
      { name: '국민연금공단', phone: '1355', note: '두루누리 국민연금 보험료 지원' },
      { name: '장려금 상담센터', phone: '1566-3636', note: '근로·자녀장려금 신청·상담' },
      { name: '새출발기금 콜센터', phone: '1660-1378', note: '채무조정·원금감면' },
      { name: '신용보증재단중앙회', phone: '1588-7365', note: '지역신보 보증 상담' },
      { name: '국세청', phone: '126', note: '부가세·종소세·폐업신고' },
      { name: '스마트상점 전문기관', phone: '1600-6185', note: '스마트상점 기술보급' },
      { name: '대한법률구조공단', phone: '132', note: '소상공인 무료법률구조' }
    ],

    reporting: {
      storageHint: '제보는 이 기기에만 저장되며 분기 검수 때 반영됩니다.'
    },

    /* ── 화면 설정 ─────────────────────────────────────────── */
    config: {
      storeKey: 'neulpum-sajangnim:v1',
      allLabel: '전체',
      regionKey: 'region',
      regionOptions: function () {
        return REGIONS;
      },
      fields: [
        {
          key: 'revenue',
          type: 'select',
          label: '연매출 구간 (2025년 귀속)',
          def: 'all',
          options: REVENUE.map(function (band) {
            return { v: band.id, l: band.label };
          }),
          hint: '바우처처럼 매출 상한이 있는 사업을 가려냅니다.'
        },
        {
          key: 'employees',
          type: 'seg',
          label: '직원',
          def: 'all',
          options: [
            { v: 'all', l: '전체' },
            { v: 'solo', l: '1인 사장님' },
            { v: 'with', l: '직원 있음' }
          ]
        },
        {
          key: 'region',
          type: 'select',
          label: '가게 위치 (시·도)',
          def: 'national',
          metaKey: 'regions'
        }
      ],
      matchPill: function (p, pill) {
        return (p.stages || []).indexOf(pill) !== -1;
      },
      matchProfile: function (p, prof) {
        if (prof.revenue && prof.revenue !== 'all') {
          var band = null;
          for (var i = 0; i < REVENUE.length; i += 1) {
            if (REVENUE[i].id === prof.revenue) band = REVENUE[i];
          }
          if (p.revenueMax != null) {
            if (!band || band.max == null || band.max > p.revenueMax) return false;
          }
        }
        if (p.employees === 'with' && prof.employees === 'solo') return false;
        return true;
      },
      condition: function (prof, pill) {
        var parts = [];
        var label = '내 조건 전체';
        for (var i = 0; i < STAGES.length; i += 1) {
          if (STAGES[i].id === pill) label = STAGES[i].label;
        }
        parts.push(label);
        if (prof.revenue && prof.revenue !== 'all') {
          for (var j = 0; j < REVENUE.length; j += 1) {
            if (REVENUE[j].id === prof.revenue) parts.push('연매출 ' + REVENUE[j].short);
          }
        }
        return parts.join(' · ');
      },
      target: function (p) {
        return p.eligibility || p.timing;
      },
      local: function (p, prof) {
        var notes = p.regionNotes || {};
        return notes[regionGroup(prof.region)] || notes.default || '';
      },
      listTitle: function (label) {
        return label + ' 단계 혜택';
      },
      catLook: {
        '창업': ['sprout', 'mint'],
        '교육': ['education', 'butter'],
        '사업화자금': ['cash', 'peach'],
        '자금': ['cash', 'peach'],
        '운전자금': ['cash', 'peach'],
        '성장': ['chart', 'sky'],
        '시설': ['home', 'sky'],
        '위기': ['shield', 'peach'],
        '채무': ['shield', 'peach'],
        '보증': ['shield', 'mint'],
        '고정비': ['voucher', 'butter'],
        '현금성': ['voucher', 'butter'],
        '디지털': ['device', 'sky'],
        '컨설팅': ['counsel', 'lavender'],
        '자산형성': ['piggy', 'butter'],
        '세제': ['receipt', 'lavender'],
        '사회보험': ['shield', 'mint'],
        '실업급여': ['briefcase', 'sky'],
        '인건비': ['family', 'mint'],
        '현금지원': ['cash', 'peach'],
        '채무조정': ['shield', 'peach'],
        '원금감면': ['shield', 'peach'],
        '폐업': ['transition', 'lavender'],
        '비용지원': ['receipt', 'lavender'],
        '재취업': ['briefcase', 'sky'],
        '재기': ['transition', 'lavender'],
        '재창업': ['sprout', 'mint']
      },
      catDefault: ['voucher', 'mint'],
      heroLabel: '한 건 최대',
      heroMode: 'max',
      heroNote: '제도별 최대 금액이에요. 정책자금은 대출 한도 기준이에요',
      heroAmounts: {
        voucher: 250000,
        digital_store: 7000000,
        eitc: 3300000,
        oneshot_close: 6000000,
        hope_job: 1000000,
        hope_rebiz: 20000000,
        startup_support: 40000000
      }
    }
  };

  return { META: META };
});
