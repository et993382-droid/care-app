/**
 * 늘품배움 — 앱 메타데이터 (늘품 시리즈 · 교육비·훈련·자격증·평생교육)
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

  var META = {
    appName: '늘품배움',
    wordmark: '늘품 · 배움',
    appKey: 'baeum',
    seriesName: '늘품 시리즈',
    tagline: '배우고 싶을 때, 받을 수 있는 지원',
    description: '교육비·훈련·자격증·평생교육까지, 지금 내 조건으로 받을 수 있는 배움 지원을 한눈에 안내합니다.',
    dataVersion: '2026.4.0',
    currentQuarter: '2026 Q4',
    currentQuarterLabel: '2026년 4분기',
    lastReviewedAt: '2026-12-15',
    nextReviewAt: '2027-03-15',
    reviewCycleMonths: 3,
    ageRange: { min: 6, max: 79, hint: '자녀 지원은 자녀 나이로 바꿔 보세요.' },
    stages: [
      { id: 'train', label: '취업·훈련' },
      { id: 'tuition', label: '학자금·장학' },
      { id: 'cert', label: '자격증' },
      { id: 'life', label: '평생학습' },
      { id: 'school', label: '검정고시·학점' }
    ],
    statuses: [
      { id: 'jobseeker', label: '구직·훈련 중' },
      { id: 'worker', label: '재직 중' },
      { id: 'student', label: '대학(원)생' },
      { id: 'parent', label: '학부모·자녀' }
    ],
    seriesNo: 11,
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
    // 시·도별 대표 평생교육 창구(2026년 시·도 평생교육진흥원 현황) — 사는 곳을 고르면 이 줄이 바뀝니다.
    localCenters: {
      seoul: ['서울특별시평생교육진흥원', '02-719-6093'],
      busan: ['부산여성가족과평생교육진흥원', '051-580-9000'],
      daegu: ['대구광역시행복진흥사회서비스원 대구평생교육진흥원', '053-210-5665'],
      incheon: ['인천인재평생교육진흥원', '032-722-7200'],
      gwangju_jeonnam: ['광주인재평생교육진흥원', '062-600-5233'],
      daejeon: ['대전평생교육진흥원', '042-250-2700'],
      ulsan: ['울산광역시평생교육진흥원', '052-288-7400'],
      sejong: ['세종인재평생교육진흥원', '044-865-9670'],
      gyeonggi: ['경기도평생교육진흥원', '031-547-6500'],
      gangwon: ['강원인재육성평생교육진흥원', '033-254-7777'],
      chungbuk: ['충북인재평생교육진흥원', '043-229-6114'],
      chungnam: ['충남평생교육진흥원', '041-635-1200'],
      jeonbuk: ['전북특별자치도평생교육장학진흥원', '063-276-8310'],
      gyeongbuk: ['경상북도인재평생교육진흥원', '053-856-7002'],
      gyeongnam: ['경상남도인재평생교육진흥원', '055-239-6100'],
      jeju: ['제주평생교육장학진흥원', '064-744-9852']
    },
    regionGuides: {
      national:
        '전국 공통: 국가장학금·학자금대출(한국장학재단 1599-2000), 평생교육이용권(1600-3005), 국민내일배움카드(1350)는 어느 지역에서나 같은 기준이에요. 지역 강좌·지자체 지원은 사는 곳을 고르면 따로 알려 드려요.',
      gwangju_jeonnam:
        '전남광주: 광주인재평생교육진흥원(062-600-5233)과 전남인재평생교육진흥원(061-285-9465)에서 지역 강좌를 확인하세요. 2026.7.1. 통합 뒤 평생교육·교육 지원 창구는 전남광주통합특별시청 안내를 따르세요.'
    },
    regionOnlyNotice:
      '서울 전용 사업(서울런 등)은 서울을 고르면 목록에 나오고, 지금 고른 지역에서는 빠져 있어요. 다른 지역은 지역 교육청·평생교육진흥원의 교육비·학습 지원 사업을 확인하세요.',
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
      { monthDay: '01-07', label: '2027학년도 1학기 국가장학금 1차 신청 마감', policyId: 'scholarship1' },
      { monthDay: '02-13', label: '올해 1회 검정고시 원서접수 마감', policyId: 'ged' },
      { monthDay: '03-17', label: '국가장학금 1학기 2차 신청 마감', policyId: 'scholarship1' }
    ],
    contacts: [
      { name: '고용노동부 고객상담센터', phone: '1350', note: '내일배움카드·훈련·일학습병행' },
      { name: '한국장학재단', phone: '1599-2000', note: '국가장학금·학자금대출' },
      { name: '평생교육이용권 상담센터', phone: '1600-3005', note: '이용권 신청·사용기관' },
      { name: '국가평생교육진흥원', phone: '1600-0400', note: '학점은행제·독학학위제' },
      { name: '서울런 학습지원센터', phone: '1533-0909', note: '가입 자격·멘토링' },
      { name: '디지털배움터 콜센터', phone: '1800-0096', note: 'AI·디지털 무료 교육' },
      { name: '여성새로일하기센터', phone: '1544-1199', note: '직업교육훈련·취업연계' },
      { name: '한국산업인력공단', phone: '1644-8000', note: '국가기술자격·응시료 지원' }
    ],
    catLook: {
      '훈련': ['training', 'mint'],
      '학자금': ['loan', 'sky'],
      '장학': ['graduation', 'butter'],
      '자격증': ['cert', 'lavender'],
      '평생학습': ['sprout', 'mint'],
      '검정고시': ['exam', 'peach'],
      '학점': ['book', 'peach'],
      '디지털': ['laptop', 'sky'],
      '근로': ['work', 'butter'],
      '지원금': ['voucher', 'mint']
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
      ')과 시·군·구 평생학습관에서 지역 강좌와 평생교육이용권 사용기관을 확인하세요. 국가 장학금·내일배움카드 기준은 전국 공통이에요.';
  });

  return { META: META };
});
