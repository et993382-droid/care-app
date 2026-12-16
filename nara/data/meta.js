/**
 * 늘품 · 나라 — 앱 메타데이터와 화면 설정 (늘품 시리즈 09 · 군인·보훈·국가유공자)
 * 정책 18건은 work/narasarangcare/data/ 의 2026 Q4 검증본을 그대로 씁니다.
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

  // 보훈병원 6곳·지방보훈청 권역 기준 (2026.7.1. 전남광주통합특별시 출범 반영)
  var REGIONS = [
    {
      id: 'national',
      label: '전국 공통',
      short: '전국 공통',
      office: '보훈상담센터 1577-0606',
      hospital: '보훈병원 6곳(서울 중앙·부산·대구·광주·대전·인천)',
      center: '전국 제대군인지원센터 1666-9279',
      note: '권역을 고르면 관할 보훈청과 가장 가까운 보훈병원을 알려 드려요.'
    },
    {
      id: 'seoul',
      label: '서울',
      short: '서울',
      office: '서울지방보훈청·서울남부보훈지청',
      hospital: '중앙보훈병원(강동구)',
      center: '서울제대군인지원센터',
      note: '동작·관악·구로·금천은 서울남부보훈지청 관할이에요.'
    },
    {
      id: 'gyeonggi',
      label: '경기·인천',
      short: '경기·인천',
      office: '인천보훈지청·경기북부보훈지청·수원보훈지청',
      hospital: '인천보훈병원 (경기 북부는 중앙보훈병원도 가까워요)',
      center: '인천·경기남부·경기북부 제대군인지원센터',
      note: '경기 남부는 수원, 북부는 의정부 보훈지청 관할이에요. 의정부·고양·파주 등 경기 북부는 인천보훈병원보다 중앙보훈병원(서울 강동)이 가까운 경우가 많으니 진료 전에 거리를 확인하세요.'
    },
    {
      id: 'busan',
      label: '부산·울산·경남',
      short: '부산·울산·경남',
      office: '부산지방보훈청·울산보훈지청·창원보훈지청',
      hospital: '부산보훈병원',
      center: '부산·경남 제대군인지원센터',
      note: '제주 거주자도 부산센터가 담당하지만 보훈 신청은 제주 보훈청에서 접수해요.'
    },
    {
      id: 'daegu',
      label: '대구·경북',
      short: '대구·경북',
      office: '대구지방보훈청·경북북부보훈지청',
      hospital: '대구보훈병원',
      center: '대구제대군인지원센터',
      note: '경북 북부(안동 등)는 경북북부보훈지청 관할이에요.'
    },
    {
      id: 'gwangju',
      label: '전남광주·전북',
      short: '전남광주·전북',
      office: '광주지방보훈청·전남동부보훈지청·전북동부보훈지청',
      hospital: '광주보훈병원',
      center: '광주제대군인지원센터',
      note: '광주·전남은 2026.7.1. 전남광주통합특별시로 통합됐어요. 보훈 사무는 광주지방보훈청과 전남동부보훈지청이 맡고, 전북은 전북동부보훈지청(전주)에서 등록·대부 업무를 봐요.'
    },
    {
      id: 'daejeon',
      label: '대전·세종·충청',
      short: '대전·세종·충청',
      office: '대전지방보훈청·충북북부보훈지청·충남서부보훈지청',
      hospital: '대전보훈병원',
      center: '대전제대군인지원센터',
      note: '세종·충남·충북이 모두 대전센터 권역이에요.'
    },
    {
      id: 'gangwon',
      label: '강원',
      short: '강원',
      office: '강원서부보훈지청(춘천)·강원동부보훈지청(강릉)',
      hospital: '보훈병원 없음 · 지정 위탁병원',
      center: '강원제대군인지원센터',
      note: '보훈병원이 없어 원주·춘천·강릉 등의 지정 위탁병원을 이용해요(감면 60~90%).'
    },
    {
      id: 'jeju',
      label: '제주',
      short: '제주',
      office: '제주특별자치도 보훈청(보훈과)',
      hospital: '보훈병원 없음 · 지정 위탁병원',
      center: '부산제대군인지원센터(제주 담당)',
      note: '제주는 지방보훈청 대신 제주특별자치도가 보훈 사무를 맡아요.'
    }
  ];

  var SERVICE_TYPES = [
    { id: 'all', label: '전체', minYears: 0 },
    { id: 'duty', label: '의무복무', minYears: 0, sub: '2년 안팎' },
    { id: 'mid', label: '중기복무', minYears: 5, sub: '5~10년' },
    { id: 'long', label: '장기복무', minYears: 10, sub: '10~19년' },
    { id: 'pension', label: '20년 이상', minYears: 20, sub: '군인연금' }
  ];

  var STAGES = [
    { id: 'enlist', label: '입영예정', sub: '입영통지 후~입영일' },
    { id: 'serving', label: '복무 중', sub: '입영일~전역일' },
    { id: 'discharged', label: '전역·제대', sub: '전역 후' },
    { id: 'merit', label: '국가보훈', sub: '유공자·유족·참전' }
  ];

  function serviceType(id) {
    for (var i = 0; i < SERVICE_TYPES.length; i += 1) {
      if (SERVICE_TYPES[i].id === id) return SERVICE_TYPES[i];
    }
    return SERVICE_TYPES[0];
  }

  function regionOf(id) {
    for (var i = 0; i < REGIONS.length; i += 1) {
      if (REGIONS[i].id === id) return REGIONS[i];
    }
    return REGIONS[0];
  }

  var META = {
    appName: '늘품 · 나라',
    wordmark: '늘품 · 나라',
    seriesNo: 9,
    tagline: '입영·복무·전역·보훈 가족 정책 길잡이',
    description:
      '입영 준비부터 복무 중 면제, 전역 후 전직지원, 국가보훈 등록과 감면까지 2026년 제도를 한 화면에 모았습니다.',
    dataVersion: '2026.4.0',
    // ↓ 3개월마다 이 세 값을 먼저 바꿉니다.
    currentQuarter: '2026 Q4',
    currentQuarterLabel: '2026년 4분기',
    lastReviewedAt: '2026-12-15',
    nextReviewAt: '2027-03-15',
    reviewCycleMonths: 3,

    stages: STAGES,
    regions: REGIONS,
    serviceTypes: SERVICE_TYPES,
    categories: [
      { id: 'cash', label: '현금·수당' },
      { id: 'saving', label: '저축·자산' },
      { id: 'education', label: '교육·자격' },
      { id: 'job', label: '취업·창업' },
      { id: 'medical', label: '의료·돌봄' },
      { id: 'housing', label: '주거·대부' },
      { id: 'discount', label: '감면·할인' }
    ],

    deadlines: [],
    rules: [
      { label: '입영 전 3종(급여계좌·나라사랑카드·적금 자격확인서)', policyId: 'pre_enlist', pill: 'enlist' },
      { label: '적금 만기일은 전역일 — 늦게 가입하면 매칭이 줄어요', policyId: 'soldier_savings', pill: 'serving' },
      { label: '전직지원금은 전역 후 6개월 안에 신청해요', policyId: 'veteran_job_fund', pill: 'discharged' },
      { label: '보훈 등록은 신청한 달부터 보상이 나와요', policyId: 'merit_register', pill: 'merit' }
    ],

    contacts: [
      { name: '보훈상담센터', phone: '1577-0606', note: '등록·보상금·교육·취업·대부·의료 상담' },
      { name: '병무청 병무민원상담소', phone: '1588-9090', note: '입영·병역판정·자격확인서' },
      { name: '제대군인지원센터', phone: '1666-9279', note: '전직지원금·직업교육·창업지원' },
      { name: '고용노동부 고객상담센터', phone: '1350', note: '국민내일배움카드·고용24' },
      { name: '국민연금공단', phone: '1355', note: '복무기간 연금 크레딧' },
      { name: '국민건강보험공단', phone: '1577-1000', note: '복무 중 보험료 면제 확인' },
      { name: '한국장학재단', phone: '1599-2000', note: '학자금 이자면제·상환' },
      { name: 'LH 콜센터', phone: '1600-1004', note: '보훈 대부 주택·우선공급' },
      { name: '보건복지상담센터', phone: '129', note: '보훈급여금과 기초연금 중복 확인' }
    ],

    reporting: {
      storageHint: '제보는 이 기기에만 저장되며 분기 검수 때 반영됩니다.'
    },

    /* ── 화면 설정 ─────────────────────────────────────────── */
    config: {
      storeKey: 'neulpum-nara:v1',
      allLabel: '전체',
      regionKey: 'region',
      regionOptions: function () {
        return REGIONS;
      },
      fields: [
        {
          key: 'service',
          type: 'select',
          label: '복무 형태',
          def: 'all',
          options: SERVICE_TYPES.map(function (type) {
            return { v: type.id, l: type.sub ? type.label + ' (' + type.sub + ')' : type.label };
          }),
          hint: '5년 이상 중·장기복무에게만 열리는 제도가 있어요.'
        },
        {
          key: 'region',
          type: 'select',
          label: '사는 곳 (권역)',
          def: 'national',
          metaKey: 'regions'
        }
      ],
      matchPill: function (p, pill) {
        return (p.stages || []).indexOf(pill) !== -1;
      },
      matchProfile: function (p, prof) {
        if (prof.service && prof.service !== 'all' && p.minServiceYears != null) {
          if (serviceType(prof.service).minYears < p.minServiceYears) return false;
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
        var type = serviceType(prof.service);
        if (prof.service !== 'all' && type.sub) parts.push(type.label);
        return parts.join(' · ');
      },
      target: function (p) {
        return p.eligibility || p.timing;
      },
      local: function (p, prof) {
        var region = regionOf(prof.region);
        if (region.id === 'national') return '전국 공통: ' + region.office + ' · ' + region.hospital + '. ' + region.note;
        if (p.group === 'merit') {
          return '관할 보훈청 ' + region.office + ' · 보훈 의료 ' + region.hospital + '. ' + region.note;
        }
        return '제대군인지원센터 ' + region.center + ' · 관할 보훈청 ' + region.office + '. ' + region.note;
      },
      listTitle: function (label) {
        return label + ' 단계 혜택';
      },
      catLook: {
        saving: ['piggy', 'butter'],
        discount: ['discount', 'lavender'],
        cash: ['cash', 'peach'],
        education: ['education', 'butter'],
        medical: ['medical', 'mint'],
        job: ['briefcase', 'sky'],
        housing: ['home', 'sky']
      },
      catDefault: ['shield', 'sky'],
      heroLabel: '한 건 최대',
      heroMode: 'max',
      heroNote: '제도별 최대 금액이에요. 보훈 대부는 한도 기준이에요',
      heroAmounts: {
        soldier_savings: 9900000,
        social_service: 11550000,
        veteran_job_fund: 4860000,
        veteran_baeum: 3000000,
        merit_housing: 80000000,
        merit_allowance: 490000
      }
    }
  };

  return { META: META };
});
