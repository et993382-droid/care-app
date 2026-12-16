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

  return { META: META };
});
