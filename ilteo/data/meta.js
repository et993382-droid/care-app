/**
 * 늘품 · 일터 — 앱 메타데이터와 화면 설정 (늘품 시리즈 10 · 근로자·실직·산재·고용)
 * 정책 18건은 work/geunrocare/data/ 의 2026 Q4 검증본을 그대로 씁니다.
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
    { id: 'seoul_dongjak', label: '서울 동작구', short: '동작구', group: 'seoul' },
    { id: 'seoul_gwanak', label: '서울 관악구', short: '관악구', group: 'seoul' },
    { id: 'seoul_seocho', label: '서울 서초구', short: '서초구', group: 'seoul' },
    { id: 'seoul_other', label: '서울 기타 자치구', short: '서울', group: 'seoul' },
    { id: 'gyeonggi', label: '경기·인천', short: '경기·인천', group: 'gyeonggi' },
    { id: 'metro', label: '광역시 (부산·대구·광주·대전·울산)', short: '광역시', group: 'metro' },
    { id: 'nonmetro', label: '비수도권 시·군', short: '비수도권', group: 'nonmetro' },
    { id: 'declining', label: '인구감소지역·고용위기지역', short: '인구감소지역', group: 'declining' }
  ];

  var AGES = [
    { id: 'all', label: '전체 연령', min: 15, max: 120 },
    { id: 'youth', label: '만 15~34세 (청년)', min: 15, max: 34 },
    { id: 'mid', label: '만 35~49세', min: 35, max: 49 },
    { id: 'senior50', label: '만 50~59세', min: 50, max: 59 },
    { id: 'senior60', label: '만 60~69세', min: 60, max: 69 },
    { id: 'over70', label: '만 70세 이상', min: 70, max: 120 }
  ];

  var STAGES = [
    { id: 'unemployed', label: '실직', sub: '실직·구직중' },
    { id: 'injury', label: '산재', sub: '산재 요양중' },
    { id: 'unpaid', label: '체불', sub: '임금체불·분쟁' },
    { id: 'emergency', label: '생계위기', sub: '생활비가 막막할 때' }
  ];

  // 근로자 연령 상한이 문서에 명시된 제도만 구조화했습니다.
  var HINTS = {
    kukchwi_1: { ageMax: 69 },
    kukchwi_2: { ageMax: 69 }
  };

  function groupOf(id) {
    for (var i = 0; i < REGIONS.length; i += 1) {
      if (REGIONS[i].id === id) return REGIONS[i].group;
    }
    return 'seoul';
  }

  function ageBand(id) {
    for (var i = 0; i < AGES.length; i += 1) {
      if (AGES[i].id === id) return AGES[i];
    }
    return AGES[0];
  }

  var META = {
    appName: '늘품 · 일터',
    wordmark: '늘품 · 일터',
    seriesNo: 10,
    tagline: '실직·산재·임금체불·생계위기 근로자 정책 길잡이',
    description:
      '실직·산재·임금체불·생계위기 상황에서 2026년에 쓸 수 있는 지원을 순서대로 안내합니다.',
    dataVersion: '2026.4.0',
    // ↓ 3개월마다 이 세 값을 먼저 바꿉니다.
    currentQuarter: '2026 Q4',
    currentQuarterLabel: '2026년 4분기',
    lastReviewedAt: '2026-12-15',
    nextReviewAt: '2027-03-15',
    reviewCycleMonths: 3,

    stages: STAGES,
    regions: REGIONS,
    ageBands: AGES,

    deadlines: [],
    rules: [
      { label: '실업급여는 퇴직 다음 날부터 12개월 창이에요', policyId: 'unemployment_benefit', pill: 'unemployed' },
      { label: '산재 요양급여는 미루지 말고 지금 청구하세요', policyId: 'injury_medical', pill: 'injury' },
      { label: '부당해고 구제신청은 3개월 안에 해야 해요', policyId: 'unfair_dismissal', pill: 'unpaid' },
      { label: '긴급복지 생계비는 오늘 신청할 수 있어요', policyId: 'emergency_welfare', pill: 'emergency' }
    ],

    contacts: [
      { name: '고용노동부 고객상담센터', phone: '1350', note: '실업급여·국민취업지원·내일배움카드·임금체불' },
      { name: '근로복지공단', phone: '1588-0075', note: '산재보험 급여·생활안정자금·체불 생계비 융자' },
      { name: '국민건강보험공단', phone: '1577-1000', note: '임의계속가입·건강보험료' },
      { name: '국민연금공단', phone: '1355', note: '실업크레딧·연금보험료' },
      { name: '보건복지상담센터', phone: '129', note: '긴급복지·생계·의료·주거 지원' },
      { name: '대한법률구조공단', phone: '132', note: '무료 법률상담·소송대리(임금체불)' },
      { name: '중앙노동위원회', phone: '1544-1114', note: '부당해고·부당노동행위 구제신청' },
      { name: '고용24', phone: '1577-7114', note: '고용24 사이트 이용 문의' }
    ],

    reporting: {
      storageHint: '제보는 이 기기에만 저장되고, 다음 분기 검수 때 목록을 확인해 반영합니다.'
    },

    /* ── 화면 설정 ─────────────────────────────────────────── */
    config: {
      storeKey: 'neulpum-ilteo:v1',
      allLabel: '전체',
      regionKey: 'region',
      regionOptions: function () {
        return REGIONS;
      },
      fields: [
        {
          key: 'age',
          type: 'select',
          label: '내 나이',
          def: 'all',
          options: AGES.map(function (band) {
            return { v: band.id, l: band.label };
          }),
          hint: '나이 상한이 있는 제도(국민취업지원 15~69세)를 가려냅니다.'
        },
        {
          key: 'region',
          type: 'select',
          label: '사는 곳',
          def: 'seoul_dongjak',
          metaKey: 'regions'
        }
      ],
      matchPill: function (p, pill) {
        return (p.situations || []).indexOf(pill) !== -1;
      },
      matchProfile: function (p, prof) {
        var hint = HINTS[p.id] || {};
        if (hint.ageMax != null && prof.age && prof.age !== 'all') {
          if (ageBand(prof.age).min > hint.ageMax) return false;
        }
        return true;
      },
      condition: function (prof, pill) {
        var parts = [];
        var label = '내 조건 전체';
        for (var i = 0; i < STAGES.length; i += 1) {
          if (STAGES[i].id === pill) label = STAGES[i].label;
        }
        parts.push(label);
        if (prof.age && prof.age !== 'all') parts.push(ageBand(prof.age).label);
        return parts.join(' · ');
      },
      target: function (p) {
        return p.eligibility || p.timing;
      },
      local: function (p, prof) {
        var overrides = p.localOverrides || {};
        return overrides[groupOf(prof.region)] || overrides.default || '';
      },
      listTitle: function (label) {
        return label + ' 상황 혜택';
      },
      catLook: {
        '현금지원': ['cash', 'peach'],
        '실직': ['briefcase', 'sky'],
        '고용보험': ['shield', 'mint'],
        '재취업': ['briefcase', 'sky'],
        '구직지원': ['briefcase', 'lavender'],
        '훈련': ['education', 'butter'],
        '의료지원': ['medical', 'mint'],
        '산재': ['medical', 'mint'],
        '장해': ['medical', 'mint'],
        '돌봄': ['care', 'peach'],
        '재활': ['care', 'mint'],
        '고용유지': ['briefcase', 'sky'],
        '융자': ['cash', 'peach'],
        '생활안정': ['living', 'butter'],
        '임금체불': ['scale', 'lavender'],
        '생계위기': ['care', 'peach'],
        '복지': ['care', 'mint'],
        '보험료': ['shield', 'mint'],
        '연금': ['piggy', 'lavender'],
        '법률지원': ['scale', 'lavender'],
        '분쟁': ['scale', 'lavender']
      },
      catDefault: ['cash', 'peach'],
      heroLabel: '월 최대',
      heroMode: 'max',
      heroNote: '제도별 최대 금액이에요. 나이와 가입기간에 따라 달라져요',
      heroAmounts: {
        unemployment_benefit: 2043000,
        kukchwi_1: 600000,
        emergency_welfare: 783000,
        injury_leave: 0
      }
    }
  };

  return { META: META };
});
