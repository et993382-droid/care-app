/**
 * 늘품 · 새길 — 앱 메타데이터와 화면 설정 (늘품 시리즈 06 · 자립·재기·은퇴 준비)
 * 정책 18건은 work/saechulbalcare/data/ 의 2026 Q4 검증본을 그대로 씁니다.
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
    { id: 'national', label: '전국 공통', short: '전국 공통' },
    { id: 'seoul', label: '서울', short: '서울' },
    { id: 'busan', label: '부산', short: '부산' },
    { id: 'daegu', label: '대구', short: '대구' },
    { id: 'incheon', label: '인천', short: '인천' },
    { id: 'daejeon', label: '대전', short: '대전' },
    { id: 'ulsan', label: '울산', short: '울산' },
    { id: 'sejong', label: '세종', short: '세종' },
    { id: 'gyeonggi', label: '경기', short: '경기' },
    { id: 'gangwon', label: '강원', short: '강원' },
    { id: 'chungbuk', label: '충북', short: '충북' },
    { id: 'chungnam', label: '충남', short: '충남' },
    { id: 'jeonbuk', label: '전북', short: '전북' },
    { id: 'gwangju_jeonnam', label: '전남광주통합특별시', short: '전남광주' },
    { id: 'gyeongbuk', label: '경북', short: '경북' },
    { id: 'gyeongnam', label: '경남', short: '경남' },
    { id: 'jeju', label: '제주', short: '제주' }
  ];

  var INCOME = [
    { id: 'all', label: '전체 소득 구간' },
    { id: 'basic', label: '기초수급·차상위' },
    { id: 'median60', label: '기준중위 60% 이하' },
    { id: 'median100', label: '기준중위 100% 이하' },
    { id: 'median200', label: '기준중위 200% 이하' },
    { id: 'over', label: '그 이상·소득 무관' }
  ];

  var STAGES = [
    { id: 'youth', label: '자립준비청년', sub: '보호종료 5년 이내' },
    { id: 'senior', label: '은퇴전환 5060', sub: '퇴직 전후 5년' }
  ];

  var META = {
    appName: '늘품 · 새길',
    wordmark: '늘품 · 새길',
    seriesNo: 6,
    tagline: '자립준비청년 · 은퇴전환 5060 정책 길잡이',
    description:
      '자립준비청년과 은퇴전환 5060이 지금 쓸 수 있는 2026년 지원을, 보호종료·퇴직 시점을 기준으로 순서대로 안내합니다.',
    dataVersion: '2026.4.0',
    // ↓ 3개월마다 이 세 값을 먼저 바꿉니다.
    currentQuarter: '2026 Q4',
    currentQuarterLabel: '2026년 4분기',
    lastReviewedAt: '2026-12-15',
    nextReviewAt: '2027-03-15',
    reviewCycleMonths: 3,

    stages: STAGES,
    regions: REGIONS,
    incomeLevels: INCOME,

    // 마감일이 고정된 사업이 없어 기한 안내 바를 씁니다(날짜 대신 '기한' 배지).
    deadlines: [],
    rules: [
      {
        label: '자립수당은 보호종료 5년·60회차까지, 신청한 달부터 나와요',
        policyId: 'self_reliance_allowance',
        pill: 'youth'
      },
      {
        label: '자립정착금은 보호종료 당해연도가 원칙이에요',
        policyId: 'settlement_fund',
        pill: 'youth'
      },
      {
        label: '퇴직금 IRP 이체는 14일 안에 정해야 해요',
        policyId: 'irp_tax',
        pill: 'senior'
      },
      {
        label: '건강보험 임의계속가입은 퇴직 2~4개월이 마지막이에요',
        policyId: 'nhis_continue',
        pill: 'senior'
      }
    ],

    contacts: [
      { name: '보건복지상담센터', phone: '129', note: '자립수당·의료비·기초연금 상담' },
      { name: '자립준비청년 상담센터', phone: '1855-2455', note: '자립정보ON·디딤씨앗·자립정착금' },
      { name: '자립준비청년 사이버교육센터', phone: '1670-1834', note: '자립수당 신청용 온라인 교육' },
      { name: '국민연금공단', phone: '1355', note: '예상연금·임의계속가입·조기/연기' },
      { name: '국민건강보험공단', phone: '1577-1000', note: '임의계속가입·지역보험료' },
      { name: '고용노동부 고객상담센터', phone: '1350', note: '실업급여·내일배움카드·국민취업지원제도' },
      { name: '한국주택금융공사', phone: '1688-8114', note: '주택연금 가입·예상연금' },
      { name: 'LH 콜센터', phone: '1600-1004', note: '유스타트·전세임대·매입임대' },
      { name: '한국장학재단', phone: '1599-2000', note: '국가장학금·학자금대출' }
    ],

    reporting: {
      storageHint: '제보는 이 기기에만 저장되며 분기 검수 때 반영됩니다.'
    },

    /* ── 화면 설정 ─────────────────────────────────────────── */
    config: {
      storeKey: 'neulpum-saegil:v1',
      allLabel: '전체',
      regionKey: 'region',
      regionOptions: function () {
        return REGIONS;
      },
      fields: [
        {
          key: 'elapsed',
          type: 'number',
          label: '보호종료·퇴직 후 경과',
          unit: '개월',
          min: 0,
          max: 600,
          def: null,
          placeholder: '예: 24',
          hint: '모르면 비워 두세요. 기한이 지난 지원은 빼고 보여 드려요.'
        },
        {
          key: 'income',
          type: 'select',
          label: '가구 소득',
          def: 'all',
          options: INCOME.map(function (level) {
            return { v: level.id, l: level.label };
          }),
          hint: '2026년 기준중위소득 4인 649만 4,738원 기준이에요.'
        },
        {
          key: 'region',
          type: 'select',
          label: '사는 곳 (시·도)',
          def: 'national',
          metaKey: 'regions'
        }
      ],
      matchPill: function (p, pill) {
        return p.track === pill || p.track === 'both';
      },
      matchProfile: function (p, prof) {
        if (prof.elapsed != null) {
          var e = prof.elapsed;
          var exitOk = p.exitMax == null || e <= p.exitMax;
          var retireOk = p.retireMax == null || e <= p.retireMax;
          if (p.track === 'youth' && !exitOk) return false;
          if (p.track === 'senior' && !retireOk) return false;
          if (p.track === 'both' && !exitOk && !retireOk) return false;
        }
        if (prof.region !== 'seoul' && p.regionOnly === 'seoul') return false;
        if (prof.income !== 'all' && (p.incomeTypes || []).length) {
          if ((p.incomeTypes || []).indexOf(prof.income) === -1) return false;
        }
        return true;
      },
      condition: function (prof, pill) {
        var parts = [];
        var label = pill === 'all' ? '내 조건 전체' : pill === 'youth' ? '자립준비청년' : '은퇴전환 5060';
        parts.push(label);
        if (prof.elapsed != null) {
          var pre = pill === 'senior' ? '퇴직 ' : pill === 'youth' ? '보호종료 ' : '';
          parts.push(pre + prof.elapsed + '개월');
        }
        return parts.join(' · ');
      },
      target: function (p) {
        return p.eligibility || p.timing;
      },
      local: function (p, prof) {
        var notes = p.regionNotes || {};
        return notes[prof.region] || notes['default'] || '';
      },
      listTitle: function (label) {
        return label + '에 챙길 혜택';
      },
      catLook: {
        '현금지원': ['cash', 'peach'],
        '소득': ['cash', 'peach'],
        '주거': ['home', 'sky'],
        '자산형성': ['piggy', 'butter'],
        '의료': ['medical', 'mint'],
        '교육': ['education', 'butter'],
        '훈련·교육': ['education', 'butter'],
        '취업지원': ['briefcase', 'lavender'],
        '고용보험': ['shield', 'mint'],
        '건강보험': ['shield', 'mint'],
        '연금': ['piggy', 'lavender'],
        '일자리': ['briefcase', 'sky'],
        '사회공헌': ['care', 'peach'],
        '세제': ['receipt', 'lavender']
      },
      catDefault: ['voucher', 'mint'],
      heroLabel: '월 최대',
      heroMode: 'max',
      heroNote: '제도별 최대 금액이에요. 조건에 따라 달라져요',
      heroAmounts: {
        self_reliance_allowance: 500000,
        didim_seed: 100000,
        basic_pension: 349700
      }
    }
  };

  return { META: META };
});
