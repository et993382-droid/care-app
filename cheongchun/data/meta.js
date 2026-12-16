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

  return { META: META };
});
