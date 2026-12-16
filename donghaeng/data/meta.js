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
    regions: [
      { id: 'seoul_dongjak', label: '서울 동작구', short: '동작구', scope: 'seoul' },
      { id: 'seoul_gwanak', label: '서울 관악구', short: '관악구', scope: 'seoul' },
      { id: 'seoul_seocho', label: '서울 서초구', short: '서초구', scope: 'seoul' },
      { id: 'gyeonggi_suwon', label: '경기 수원시', short: '수원시', scope: 'gyeonggi' },
      { id: 'other', label: '기타 시·군·구 (전국 공통)', short: '전국', scope: 'all' }
    ],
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

  return { META: META };
});
