/**
 * 늘품청춘 — 앱 메타데이터 (늘품 시리즈 · 청년 지원: 취업·주거·금융·생활)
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
    appName: '늘품청춘',
    wordmark: '늘품 · 청춘',
    appKey: 'cheongchun',
    seriesName: '늘품 시리즈',
    tagline: '스무 살부터 서른넷까지, 지금 쓸 수 있는 지원',
    description: '취업·주거·금융·생활까지, 청년이 지금 받을 수 있는 지원을 조건별로 안내합니다.',
    dataVersion: '2026.4.0',
    currentQuarter: '2026 Q4',
    currentQuarterLabel: '2026년 4분기',
    lastReviewedAt: '2026-12-15',
    nextReviewAt: '2027-03-15',
    reviewCycleMonths: 3,
    ageRange: { min: 19, max: 39, hint: '병역을 마쳤다면 그 기간만큼 나이를 더 볼 수 있어요.' },
    stages: [
      { id: 'work', label: '취업·일경험' },
      { id: 'housing', label: '주거' },
      { id: 'finance', label: '금융·자산' },
      { id: 'life', label: '생활·교통' },
      { id: 'culture', label: '문화·마음' }
    ],
    statuses: [
      { id: 'jobseeker', label: '구직·준비 중' },
      { id: 'worker', label: '재직 중' },
      { id: 'student', label: '학생' },
      { id: 'founder', label: '창업 준비' }
    ],
    seriesNo: 12,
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
    // 광역 청년센터·청년 플랫폼(중앙청년지원센터·온통청년 안내) — 사는 곳을 고르면 이 줄이 바뀝니다.
    localCenters: {
      seoul: ['서울광역청년센터', '02-6358-0607'],
      busan: ['부산청년센터', '051-241-7865'],
      daegu: ['대구광역시청년센터', '053-427-1934'],
      incheon: ['인천광역시 청년지원센터 유유기지', '032-725-3062'],
      daejeon: ['대전청년내일재단', '042-719-8470'],
      ulsan: ['울산청년지원센터', '052-230-3435'],
      sejong: ['세종청년센터', '1551-3242'],
      gyeonggi: ['경기도미래세대재단', '031-247-4209']
    },
    regionGuides: {
      national:
        '전국 공통: 청년 사업은 온통청년(youthcenter.go.kr)에서 전국 정책과 17개 시·도 청년 플랫폼을 한 번에 볼 수 있어요. 청년월세·청년내일저축계좌·국민취업지원은 어느 지역에서나 같은 기준이에요.',
      gwangju_jeonnam:
        '전남광주: 2026.7.1. 통합특별시 출범으로 광주·전남 청년 사업이 전남광주 청년통합플랫폼에서 함께 안내돼요. 시·군 청년센터에서 지역 사업을 확인하세요.',
      jeju: '제주: 제주 청년 플랫폼과 제주청년센터에서 지역 사업을 확인하세요. 청년월세·내일저축계좌 같은 국가 사업은 전국 공통이에요.'
    },
    regionOnlyNotice:
      '서울 전용 사업(서울 청년수당·희망두배 청년통장)은 서울을 고르면 목록에 나오고, 지금 고른 지역에서는 빠져 있어요. 다른 지역은 거주 시·도의 청년수당·자산형성 사업(온통청년에서 확인)을 보세요.',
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
      { monthDay: '12-31', label: '청년문화예술패스 사용 마감(12/31)', policyId: 'culture_pass' },
      { monthDay: '05-29', label: '청년월세 신규 접수 마감(5/29)', policyId: 'youth_rent' },
      { monthDay: '06-19', label: '희망두배 청년통장 모집 마감(6/19)', policyId: 'hope_account' }
    ],
    contacts: [
      { name: '보건복지상담센터', phone: '129', note: '내일저축계좌·마음건강·복지 상담' },
      { name: '고용노동부 고객상담센터', phone: '1350', note: '국민취업지원·일경험·도약장려금' },
      { name: '서울시 청년몽땅정보통', phone: '1566-3344', note: '청년수당·서울 청년 사업' },
      { name: '희망두배 청년통장 콜센터', phone: '1688-1453', note: '서울시 자산형성사업' },
      { name: 'K-패스 고객센터', phone: '031-427-4415', note: '대중교통 환급' },
      { name: '청년문화예술패스 고객지원센터', phone: '1577-1968', note: '발급·사용처' },
      { name: '청년월세 전담 콜센터(국토교통부)', phone: '1599-0001', note: '청년월세 지침·서류 문의' },
      { name: '서민금융진흥원', phone: '1397', note: '청년미래적금·금융 상담' }
    ],
    catLook: {
      '자산': ['piggy', 'butter'],
      '주거': ['home', 'sky'],
      '금융': ['coin', 'peach'],
      '취업': ['work', 'mint'],
      '일경험': ['training', 'mint'],
      '교통': ['bus', 'sky'],
      '문화': ['ticket', 'lavender'],
      '마음': ['heart', 'peach'],
      '창업': ['rocket', 'lavender'],
      '감면': ['percent', 'butter'],
      '보증': ['shield', 'mint'],
      '지원금': ['voucher', 'butter']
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
    if (!center) {
      region.guide =
        region.short + ': 거주 시·도 청년 플랫폼(온통청년 youthcenter.go.kr에서 연결)과 시·군·구 청년센터에서 지역 청년 사업을 확인하세요.';
      return;
    }
    region.guide =
      region.short + ': ' + center[0] + '(' + center[1] + ')와 거주 시·군·구 청년센터에서 지역 청년 사업을 확인하세요. 청년월세·내일저축계좌 같은 국가 사업은 전국 공통이에요.';
  });

  return { META: META };
});
