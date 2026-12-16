/**
 * 늘품동행 — 앱 메타데이터 (늘품 시리즈 · 성인 장애인·보호자·돌봄가족)
 * 아동 중심의 늘품보물과 달리, 성인 장애인과 보호자·돌봄가족의 생활 지원에 초점을 둡니다.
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

  var META = {
    appName: '늘품동행',
    wordmark: '늘품 · 동행',
    appKey: 'donghaeng',
    seriesName: '늘품 시리즈',
    tagline: '성인 장애인과 보호자를 위한 지원',
    description: '장애인연금·활동지원·최중증 통합돌봄부터 차량·요금 감면, 가족돌봄까지 성인 장애인 지원을 한눈에 안내합니다.',
    dataVersion: '2026.4.0',
    currentQuarter: '2026 Q4',
    currentQuarterLabel: '2026년 4분기',
    lastReviewedAt: '2026-12-15',
    nextReviewAt: '2027-03-15',
    reviewCycleMonths: 3,
    ageRange: { min: 6, max: 79, hint: '당사자 나이로 넣어 주세요. 보호자라면 아래에서 보호자를 골라 주세요.' },
    stages: [
      { id: 'job', label: '일자리' },
      { id: 'income', label: '소득·수당' },
      { id: 'care', label: '돌봄·활동' },
      { id: 'health', label: '건강·보조기기' },
      { id: 'relief', label: '감면·차량' },
      { id: 'family', label: '가족·자립' }
    ],
    statuses: [
      { id: 'self', label: '당사자' },
      { id: 'guardian', label: '보호자·가족' }
    ],
    seriesNo: 13,
    regions: [
      { id: 'national', label: '전국 공통', short: '전국 공통', scope: 'national' },
      { id: 'seoul', label: '서울', short: '서울', scope: 'seoul' },
      { id: 'busan', label: '부산', short: '부산', scope: 'all' },
      { id: 'daegu', label: '대구', short: '대구', scope: 'all' },
      { id: 'incheon', label: '인천', short: '인천', scope: 'all' },
      { id: 'gwangju_jeonnam', label: '전남광주통합특별시', short: '전남광주', scope: 'all' },
      { id: 'daejeon', label: '대전', short: '대전', scope: 'all' },
      { id: 'ulsan', label: '울산', short: '울산', scope: 'all' },
      { id: 'sejong', label: '세종', short: '세종', scope: 'all' },
      { id: 'gyeonggi', label: '경기', short: '경기', scope: 'all' },
      { id: 'gangwon', label: '강원', short: '강원', scope: 'all' },
      { id: 'chungbuk', label: '충북', short: '충북', scope: 'all' },
      { id: 'chungnam', label: '충남', short: '충남', scope: 'all' },
      { id: 'jeonbuk', label: '전북', short: '전북', scope: 'all' },
      { id: 'gyeongbuk', label: '경북', short: '경북', scope: 'all' },
      { id: 'gyeongnam', label: '경남', short: '경남', scope: 'all' },
      { id: 'jeju', label: '제주', short: '제주', scope: 'all' }
    ],
    // 시·도 발달장애인지원센터(중앙장애아동·발달장애인지원센터 안내) — 사는 곳을 고르면 이 줄이 바뀝니다.
    localCenters: {
      seoul: ['서울특별시발달장애인지원센터', '02-2135-3635'],
      busan: ['부산광역시발달장애인지원센터', '051-714-7360'],
      daegu: ['대구광역시발달장애인지원센터', '053-719-0340'],
      incheon: ['인천광역시발달장애인지원센터', '032-715-4363'],
      daejeon: ['대전광역시발달장애인지원센터', '042-719-1085'],
      ulsan: ['울산광역시발달장애인지원센터', '052-710-3154'],
      sejong: ['세종특별자치시발달장애인지원센터', '044-414-9172'],
      gyeonggi: ['경기도발달장애인지원센터', '031-548-1393'],
      gangwon: ['강원특별자치도발달장애인지원센터', '033-817-2357'],
      chungbuk: ['충청북도발달장애인지원센터', '043-716-2160'],
      chungnam: ['충청남도발달장애인지원센터', '041-415-1215'],
      jeonbuk: ['전북특별자치도발달장애인지원센터', '063-714-2610'],
      gyeongbuk: ['경상북도발달장애인지원센터', '054-805-7310'],
      gyeongnam: ['경상남도발달장애인지원센터', '055-716-2390'],
      jeju: ['제주특별자치도발달장애인지원센터', '064-803-3714']
    },
    regionGuides: {
      national:
        '전국 공통: 중앙장애아동·발달장애인지원센터(1800-5921)와 권리구제 상담(1522-2882), 보건복지상담센터(129)에서 전국 서비스를 안내받을 수 있어요. 지역 서비스와 신청 창구는 사는 곳을 고르면 알려 드려요.',
      gwangju_jeonnam:
        '전남광주: 2026.7.1. 통합특별시 출범으로 광주 지역은 광주광역시발달장애인지원센터(062-714-3352), 전남 지역은 전라남도발달장애인지원센터(061-802-1062)가 맡아요. 통합 뒤 창구 변경은 시·도 안내를 확인하세요.'
    },
    regionOnlyNotice:
      '서울 전용 사업(서울형 가족돌봄청년 자기돌봄비)은 서울을 고르면 목록에 나오고, 지금 고른 지역에서는 빠져 있어요. 다른 지역은 거주 시·도의 유사 사업과 발달장애인지원센터 안내를 확인하세요.',
    incomeLevels: [
      { id: 'basic', label: '기초수급·차상위' },
      { id: 'median120', label: '기준중위 120% 이하' },
      { id: 'median180', label: '기준중위 180% 이하' },
      { id: 'none', label: '소득 무관' }
    ],
    medianIncome2026: {
      year: 2026,
      households: { 1: 2564238, 2: 4199292, 3: 5359036, 4: 6494738, 5: 7556719, 6: 8555952 }
    },
    deadlines: [
      { monthDay: '12-31', label: '올해 보조기기 한도(200만 원) 소진 전 신청', policyId: 'device_allowance' },
      { monthDay: '01-31', label: '4분기분 장애인 고용장려금 신청 점검(사업주, 별도 마감 없음·3년 안에 신청)', policyId: 'employment_incentive' }
    ],
    contacts: [
      { name: '보건복지상담센터', phone: '129', note: '장애인연금·수당·활동지원·긴급돌봄' },
      { name: '한국장애인고용공단', phone: '1588-1519', note: '고용장려금·취업지원' },
      { name: '중앙보조기기센터', phone: '1670-5529', note: '보조기기 교부·상담' },
      { name: '국민건강보험공단', phone: '1577-1000', note: '주치의 등록·이용' },
      { name: '코레일 고객센터', phone: '1544-7788', note: '철도 운임 감면' },
      { name: '한국도로공사', phone: '1588-2504', note: '고속도로 통행료 감면' },
      { name: '사회서비스원 긴급돌봄', phone: '1522-0365', note: '일시 긴급돌봄' },
      { name: '응급안전안심 중앙모니터링', phone: '1566-3232', note: '댁내장비·응급호출' }
    ],
    catLook: {
      '소득': ['coin', 'butter'],
      '수당': ['cash', 'butter'],
      '돌봄': ['hands', 'mint'],
      '활동지원': ['hands', 'mint'],
      '주간활동': ['sun', 'peach'],
      '통합돌봄': ['home', 'peach'],
      '긴급돌봄': ['alarm', 'peach'],
      '보조기기': ['device', 'sky'],
      '건강': ['medical', 'sky'],
      '차량': ['car', 'lavender'],
      '감면': ['percent', 'lavender'],
      '교통': ['train', 'sky'],
      '가족': ['family', 'butter'],
      '자립': ['bank', 'mint'],
      '고용': ['work', 'mint'],
      '주거': ['tools', 'sky'],
      '안전': ['shield', 'lavender'],
      '출산': ['heart', 'peach'],
      '교육': ['sprout', 'mint']
    },
    reporting: {
      storageHint: '제보는 이 기기에만 저장되며 분기 검수 때 반영됩니다.'
    }
  };

  // 사는 곳을 고를 때마다 보여 줄 지역 대표 안내를 만듭니다.
  META.regions.forEach(function (region) {
    var fixed = META.regionGuides && META.regionGuides[region.id];
    if (fixed) {
      region.guide = fixed;
      return;
    }
    var center = META.localCenters[region.id];
    if (!center) return;
    region.guide =
      region.short +
      ': ' +
      center[0] +
      '(' +
      center[1] +
      ')에서 지역 서비스와 신청 창구를 확인하세요. 주민센터 신청 뒤 시·군·구 선정 절차는 전국 공통이에요.';
  });

  return { META: META };
});
