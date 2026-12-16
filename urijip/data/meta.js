/**
 * 늘품 · 우리집 — 앱 메타데이터와 화면 설정 (늘품 시리즈 08 · 주거·전세·월세)
 * 정책 18건은 work/jugeocare/data/ 의 2026 Q4 검증본을 그대로 씁니다.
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

  // 사는 곳 선택지 — 2026.7.1. 출범한 전남광주통합특별시를 반영한 전국 시·도 목록(전국 공통 포함)
  var REGIONS = [
    { id: 'national', label: '전국 공통', short: '전국 공통', zone: 'national' },
    { id: 'seoul', label: '서울', short: '서울', zone: 'seoul' },
    { id: 'busan', label: '부산', short: '부산', zone: 'metro', county: '기장군' },
    { id: 'daegu', label: '대구', short: '대구', zone: 'metro', county: '군위군' },
    { id: 'incheon', label: '인천', short: '인천', zone: 'incheon', county: '강화군·옹진군' },
    { id: 'gwangju_jeonnam', label: '전남광주통합특별시', short: '전남광주', zone: 'gwangju_jeonnam' },
    { id: 'daejeon', label: '대전', short: '대전', zone: 'metro' },
    { id: 'ulsan', label: '울산', short: '울산', zone: 'metro', county: '울주군' },
    { id: 'sejong', label: '세종', short: '세종', zone: 'overpop' },
    { id: 'gyeonggi', label: '경기', short: '경기', zone: 'gyeonggi' },
    { id: 'gangwon', label: '강원', short: '강원', zone: 'other' },
    { id: 'chungbuk', label: '충북', short: '충북', zone: 'other' },
    { id: 'chungnam', label: '충남', short: '충남', zone: 'other' },
    { id: 'jeonbuk', label: '전북', short: '전북', zone: 'other' },
    { id: 'gyeongbuk', label: '경북', short: '경북', zone: 'other' },
    { id: 'gyeongnam', label: '경남', short: '경남', zone: 'other' },
    { id: 'jeju', label: '제주', short: '제주', zone: 'other' }
  ];

  var DEPOSITS = [
    { id: 'all', label: '전체·모르면 그대로', value: null },
    { id: 'low', label: '5천만 원 이하', value: 30000000, short: '5천만↓' },
    { id: 'under1', label: '5천만~1억 원', value: 70000000, short: '1억↓' },
    { id: '1to2', label: '1억~2억 원', value: 150000000, short: '2억↓' },
    { id: '2to3', label: '2억~3억 원', value: 250000000, short: '3억↓' },
    { id: '3to5', label: '3억~5억 원', value: 400000000, short: '5억↓' },
    { id: 'over5', label: '5억 원 초과', value: 600000000, short: '5억↑' }
  ];

  var INCOME = [
    { id: 'all', label: '전체 소득 구간' },
    { id: 'basic', label: '기초수급·차상위' },
    { id: 'median48', label: '기준중위 48% 이하' },
    { id: 'median60', label: '기준중위 60% 이하' },
    { id: 'median100', label: '기준중위 100% 이하' },
    { id: 'over', label: '그 이상·소득 무관' }
  ];

  // 기준중위소득 비율이 정해진 사업만 구조화했습니다(정책 문서의 '중위 OO% 이하' 문구 기준).
  var HINTS = {
    'housing-benefit': { maxIncome: 'median48' },
    'youth-monthly-rent': { maxIncome: 'median60', youth: true }
  };

  var YOUTH_ONLY = ['youth-monthly-rent', 'youth-housing-lh', 'seoul-youth-interest'];

  // 주택임대차보호법 시행령 제10조(보증금 중 일정액)·제11조(우선변제 임차인) — 2023.2.21. 개정
  //  1호 서울 5,500만 원 / 2호 과밀억제권역(서울 제외)·세종·용인·화성·김포 4,800만 원
  //  3호 광역시(과밀억제권역에 포함된 지역과 군지역 제외)·안산·광주·파주·이천·평택 2,800만 원 / 4호 그 밖의 지역 2,500만 원
  var SMALL_TENANT = {
    seoul: { depositMax: 165000000, priority: 55000000, label: '서울' },
    overpop: {
      depositMax: 145000000,
      priority: 48000000,
      label: '과밀억제권역(서울 제외)·세종·용인·화성·김포'
    },
    metro: {
      depositMax: 85000000,
      priority: 28000000,
      label: '광역시(과밀억제권역·군지역 제외)·안산·광주·파주·이천·평택'
    },
    other: { depositMax: 75000000, priority: 25000000, label: '광역시 군지역·그 밖의 지역' }
  };

  // 경기 과밀억제권역 시(수도권정비계획법 시행령 별표1) — 남양주·시흥은 일부 지역만 해당
  var OVERPOP_GYEONGGI =
    '고양·수원·성남·안양·부천·광명·과천·의왕·군포·구리·하남·의정부 등, 남양주·시흥은 일부 지역';

  function regionById(id) {
    for (var i = 0; i < REGIONS.length; i += 1) {
      if (REGIONS[i].id === id) return REGIONS[i];
    }
    return REGIONS[0];
  }

  function ruleAmount(rule) {
    return '보증금 ' + wonText(rule.depositMax) + ' 이하이면 ' + wonText(rule.priority) + '까지';
  }

  // 사는 곳 선택값에 맞는 소액임차인 최우선변제 금액 안내 — 표(small-tenant-priority.table)와 같은 값만 씁니다.
  function smallTenantNote(regionId) {
    var region = regionById(regionId);
    var seoul = SMALL_TENANT.seoul;
    var overpop = SMALL_TENANT.overpop;
    var metro = SMALL_TENANT.metro;
    var other = SMALL_TENANT.other;
    var county = region.county
      ? ' ' + region.county + '은 군지역이라 ' + ruleAmount(other) + ' 적용돼요.'
      : '';

    if (region.zone === 'national') {
      return (
        '전국 공통: 사는 곳에 따라 금액이 달라져요. 서울은 ' +
        ruleAmount(seoul) +
        ', 과밀억제권역(서울 제외)·세종·용인·화성·김포는 ' +
        ruleAmount(overpop) +
        ', 광역시(과밀억제권역·군지역 제외)·안산·광주·파주·이천·평택은 ' +
        ruleAmount(metro) +
        ', 광역시 군지역·그 밖의 지역은 ' +
        ruleAmount(other) +
        ' 먼저 변제받아요. 시·도를 고르면 우리 지역 기준만 다시 보여 드려요.'
      );
    }
    if (region.zone === 'seoul') {
      return '서울: ' + ruleAmount(seoul) + ' 다른 채권자보다 먼저 변제받아요.';
    }
    if (region.zone === 'gyeonggi') {
      return (
        '경기: 과밀억제권역(' +
        OVERPOP_GYEONGGI +
        ')과 용인·화성·김포는 ' +
        ruleAmount(overpop) +
        ', 안산·광주·파주·이천·평택은 ' +
        ruleAmount(metro) +
        ', 포천·양평·가평·여주·안성·동두천·연천 등은 ' +
        ruleAmount(other) +
        ' 먼저 변제받아요.'
      );
    }
    if (region.zone === 'incheon') {
      return (
        '인천: 과밀억제권역(강화군·옹진군, 서구 일부 동, 경제자유구역·남동 국가산단 제외)은 ' +
        ruleAmount(overpop) +
        ', 강화군·옹진군은 군지역이라 ' +
        ruleAmount(other) +
        ' 먼저 변제받아요.'
      );
    }
    if (region.zone === 'gwangju_jeonnam') {
      return (
        '전남광주: 광주 지역은 ' +
        ruleAmount(metro) +
        ', 전남 지역은 ' +
        ruleAmount(other) +
        ' 먼저 변제받아요. 2026.7.1. 통합 전 기준이며, 통합 뒤 법령 정비 내용은 시행령으로 확인해 주세요.'
      );
    }
    if (region.zone === 'overpop') {
      return region.short + ': ' + ruleAmount(overpop) + ' 먼저 변제받아요.';
    }
    if (region.zone === 'metro') {
      return region.short + ': ' + ruleAmount(metro) + ' 먼저 변제받아요.' + county;
    }
    return region.short + ': ' + ruleAmount(other) + ' 먼저 변제받아요.';
  }

  var STAGES = [
    { id: 'prep', label: '계약 전', sub: '계약 전·잔금 전' },
    { id: 'living', label: '거주 중', sub: '살고 있는 중' },
    { id: 'victim', label: '피해·경매', sub: '보증금 미반환' },
    { id: 'single', label: '월세', sub: '월세 거주' }
  ];

  function wonText(won) {
    var eok = Math.floor(won / 100000000);
    var rest = Math.round((won % 100000000) / 10000);
    if (!eok) return rest.toLocaleString('ko-KR') + '만 원';
    return eok + '억' + (rest ? ' ' + rest.toLocaleString('ko-KR') + '만 원' : ' 원');
  }

  var INCOME_RANK = { basic: 0, median48: 1, median60: 2, median100: 3, median200: 4, over: 5 };

  var META = {
    appName: '늘품 · 우리집',
    wordmark: '늘품 · 우리집',
    seriesNo: 8,
    tagline: '전세사기 예방 · 피해지원 · 월세 주거 길잡이',
    description:
      '계약 전 확인부터 전입신고·확정일자, 전세사기 피해 대응, 월세 지원까지 2026년 주거 제도를 순서대로 안내합니다.',
    dataVersion: '2026.4.0',
    // ↓ 3개월마다 이 세 값을 먼저 바꿉니다.
    currentQuarter: '2026 Q4',
    currentQuarterLabel: '2026년 4분기',
    lastReviewedAt: '2026-12-15',
    nextReviewAt: '2027-03-15',
    reviewCycleMonths: 3,

    stages: STAGES,
    regions: REGIONS,
    depositBands: DEPOSITS,
    incomeLevels: INCOME,

    deadlines: [
      { monthDay: '12-31', label: '임차권등기 등록면허세 면제 종료', policyId: 'lease-registration' },
      { monthDay: '05-31', label: '전세사기피해자 결정 신청 마감 (특별법 유효기간)', policyId: 'fraud-victim-decision' }
    ],
    rules: [],

    contacts: [
      { name: 'HUG 안심전세포털', phone: '1566-9009', note: '전세보증·피해확인서·경공매 지원' },
      { name: '전세피해지원센터', phone: '1533-8119', note: '피해 상담·경공매 대행·긴급주거' },
      { name: 'LH 콜센터', phone: '1600-1004', note: '피해주택 매입·청년 매입임대' },
      { name: '주택도시기금', phone: '1599-0001', note: '버팀목·전세피해 대환·디딤돌' },
      { name: '보건복지상담센터', phone: '129', note: '주거급여·긴급복지·청년월세' },
      { name: '서울 다산콜센터', phone: '02-120', note: '청년 임차보증금·1인가구' },
      { name: '일인친구 콜센터', phone: '1533-1179', note: '서울 1인가구 동행서비스' },
      { name: '대법원 전자소송', phone: '02-3480-1715', note: '전자소송 이용 문의·임차권등기명령 접수' },
      { name: '인터넷등기소', phone: '1544-0770', note: '등기사항전부증명서 발급' }
    ],

    reporting: {
      storageHint: '제보는 이 기기에만 저장되며 분기 검수 때 반영됩니다.'
    },

    /* ── 화면 설정 ─────────────────────────────────────────── */
    config: {
      storeKey: 'neulpum-urijip:v1',
      allLabel: '전체',
      regionKey: 'region',
      regionOptions: function () {
        return REGIONS;
      },
      fields: [
        {
          key: 'deposit',
          type: 'select',
          label: '보증금 구간',
          def: 'all',
          options: DEPOSITS.map(function (band) {
            return { v: band.id, l: band.label };
          }),
          hint: '보증·지원 한도가 있는 제도를 가려냅니다.'
        },
        {
          key: 'youth',
          type: 'seg',
          label: '나이·혼인',
          def: 'all',
          options: [
            { v: 'all', l: '전체' },
            { v: 'youth', l: '청년' },
            { v: 'newlywed', l: '신혼' },
            { v: 'general', l: '일반' }
          ]
        },
        {
          key: 'income',
          type: 'select',
          label: '가구 소득',
          def: 'all',
          options: INCOME.map(function (level) {
            return { v: level.id, l: level.label };
          }),
          hint: '2026년 기준중위소득 1인 256만 4,238원 기준이에요.'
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
        return (p.stages || []).indexOf(pill) !== -1;
      },
      matchProfile: function (p, prof) {
        if (prof.deposit !== 'all' && p.depositMax != null) {
          var value = null;
          for (var i = 0; i < DEPOSITS.length; i += 1) {
            if (DEPOSITS[i].id === prof.deposit) value = DEPOSITS[i].value;
          }
          if (value == null || value > p.depositMax) return false;
        }
        if (p.regionOnly === 'seoul' && prof.region !== 'seoul' && prof.region !== 'national') return false;
        var hint = HINTS[p.id] || {};
        if (hint.maxIncome && prof.income !== 'all') {
          if ((INCOME_RANK[prof.income] || 0) > (INCOME_RANK[hint.maxIncome] || 0)) return false;
        }
        if (hint.youth && prof.youth === 'general') return false;
        if (prof.youth === 'general' && YOUTH_ONLY.indexOf(p.id) !== -1) return false;
        return true;
      },
      condition: function (prof, pill) {
        var parts = [];
        var label = '내 조건 전체';
        for (var i = 0; i < STAGES.length; i += 1) {
          if (STAGES[i].id === pill) label = STAGES[i].label;
        }
        parts.push(label);
        if (prof.deposit !== 'all') {
          for (var j = 0; j < DEPOSITS.length; j += 1) {
            if (DEPOSITS[j].id === prof.deposit) parts.push('보증금 ' + DEPOSITS[j].short);
          }
        }
        return parts.join(' · ');
      },
      target: function (p) {
        return p.eligibility || p.timing;
      },
      local: function (p, prof) {
        var out = [];
        var region = regionById(prof.region);
        if (p.id === 'small-tenant-priority') out.push(smallTenantNote(prof.region));
        if (p.id === 'guarantee-fee-support') {
          if (region.id === 'seoul') {
            out.push('서울: 서울주거포털(housing.seoul.go.kr)에서 서울 기준과 신청 방법을 확인할 수 있어요.');
          } else if (region.id === 'national') {
            out.push('전국 공통: 정부24 보조금24에서 신청하고, 지역별 예산과 접수 창구는 주소지 시·군·구 공고를 확인하세요.');
          } else {
            out.push(region.short + ': 주소지 시·군·구 공고에서 예산과 접수 창구를 확인하고, 신청은 정부24 보조금24에서 하세요.');
          }
        }
        if (p.regionOnly === 'seoul' && prof.region === 'national') {
          out.push('서울 전용 제도예요. 사는 곳을 서울로 고르면 서울 기준 안내를, 다른 시·도는 그 지역의 청년·1인가구 주거 지원을 확인하세요.');
        }
        return out.join(' ');
      },
      listTitle: function (label) {
        return label + ' 단계 혜택';
      },
      catLook: {
        '예방': ['shield', 'mint'],
        '권리확인': ['key', 'sky'],
        '권리확보': ['key', 'sky'],
        '권리': ['key', 'sky'],
        '신고': ['receipt', 'lavender'],
        '보증': ['shield', 'mint'],
        '현금지원': ['cash', 'peach'],
        '주거비': ['cash', 'peach'],
        '대출': ['cash', 'peach'],
        '지자체': ['home', 'sky'],
        '경매': ['scale', 'lavender'],
        '계약': ['key', 'sky'],
        '기한': ['key', 'sky'],
        '분쟁': ['scale', 'lavender'],
        '법률': ['scale', 'lavender'],
        '청년': ['family', 'butter'],
        '공공임대': ['home', 'sky'],
        '생활지원': ['living', 'butter'],
        '피해지원': ['shield', 'peach'],
        '주거지원': ['home', 'sky'],
        '복지': ['care', 'mint']
      },
      catDefault: ['home', 'sky'],
      heroLabel: '월 최대',
      heroMode: 'max',
      heroNote: '제도별 최대 금액이에요. 보증금·소득에 따라 달라져요',
      heroAmounts: {
        'housing-benefit': 369000,
        'emergency-housing': 398900,
        'youth-monthly-rent': 200000
      }
    }
  };

  return { META: META };
});
