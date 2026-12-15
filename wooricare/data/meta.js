/**
 * 우리가족케어 — 앱 메타데이터 (기준 분기·검수일·가족유형·지역·2026년 주요 수치)
 *
 * 3개월마다 손볼 순서
 *  1) 아래 currentQuarter / currentQuarterLabel / lastReviewedAt / nextReviewAt / dataVersion
 *  2) 2026년 수치 묶음(medianIncome2026, singleParent2026, multiChild2026, idolbom2026 …) — 새해 고시 반영
 *  3) transitionPoints(전환 포인트)와 contacts(연락처)
 *
 * 로딩 방식: 브라우저(file:// 포함)는 window.WOORICARE, Node(테스트)는 module.exports.
 */
(function (root, factory) {
  var data = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = data;
  }
  if (root) {
    root.WOORICARE = root.WOORICARE || {};
    Object.keys(data).forEach(function (key) {
      root.WOORICARE[key] = data[key];
    });
  }
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null, function () {
  'use strict';

  var META = {
    appName: '우리가족케어',
    tagline: '한부모·조손·다문화·다자녀 가구를 위한 2026년 정책 길잡이',
    // ↓ 3개월마다 이 다섯 값을 먼저 바꿉니다.
    dataVersion: '2026.4.0',
    currentQuarter: '2026 Q4',
    currentQuarterLabel: '2026년 4분기',
    lastReviewedAt: '2026-12-15',
    nextReviewAt: '2027-03-15',
    reviewCycleMonths: 3,

    // 가구 유형 — 한 가구가 여러 유형에 동시에 해당할 수 있어 다중 선택합니다.
    familyTypes: [
      {
        id: 'single_parent',
        label: '한부모가족',
        short: '한부모',
        desc: '이혼·사별·미혼으로 혼자서 만 18세 미만 자녀를 키우는 가구'
      },
      {
        id: 'grandparent',
        label: '조손가족',
        short: '조손',
        desc: '부모의 부양을 받지 못하는 손자녀를 조부모가 키우는 가구'
      },
      {
        id: 'multicultural',
        label: '다문화가족',
        short: '다문화',
        desc: '결혼이민자·귀화자 또는 그 자녀로 이루어진 가구'
      },
      {
        id: 'multi_child',
        label: '다자녀가구',
        short: '다자녀',
        desc: '만 18세 미만 자녀가 2명 이상인 가구(제도별로 3명 기준이 있음)'
      }
    ],

    // 자녀 수(프로필)
    childCounts: [
      { id: '1', label: '1명', n: 1 },
      { id: '2', label: '2명', n: 2 },
      { id: '3', label: '3명', n: 3 },
      { id: '4', label: '4명 이상', n: 4 }
    ],

    // 가장 어린 자녀의 나이(프로필) — 정책의 대상 연령과 맞춥니다.
    childAges: [
      { id: 'infant', label: '0~2세', min: 0, max: 2 },
      { id: 'preschool', label: '3~5세', min: 3, max: 5 },
      { id: 'elementary', label: '6~12세', min: 6, max: 12 },
      { id: 'teen', label: '13~17세', min: 13, max: 17 },
      { id: 'adult', label: '18세 이상', min: 18, max: 99 },
      { id: 'none', label: '자녀 없음·미입력', min: 0, max: 99 }
    ],

    // 소득 구간 — 2026년 기준중위소득 대비 비율
    incomeLevels: [
      { id: 'median50', label: '기준중위소득 50% 이하 (생계·의료·주거·교육급여)', short: '중위 50%', pct: 50 },
      { id: 'median65', label: '기준중위소득 65% 이하 (한부모 아동양육비)', short: '중위 65%', pct: 65 },
      { id: 'median72', label: '기준중위소득 72% 이하 (청소년한부모 증명서)', short: '중위 72%', pct: 72 },
      { id: 'median100', label: '기준중위소득 100% 이하', short: '중위 100%', pct: 100 },
      { id: 'median150', label: '기준중위소득 150% 이하', short: '중위 150%', pct: 150 },
      { id: 'median250', label: '기준중위소득 250% 이하 (아이돌봄 지원)', short: '중위 250%', pct: 250 },
      { id: 'all', label: '소득 기준 없이 모두 보기', short: '소득 무관', pct: null }
    ],

    // 지역 — 서울은 자치구까지, 그 밖은 권역으로 묶어 지자체 사업을 안내합니다.
    regions: [
      { id: 'seoul_dongjak', label: '서울 동작구', short: '동작구', group: 'seoul' },
      { id: 'seoul_gwanak', label: '서울 관악구', short: '관악구', group: 'seoul' },
      { id: 'seoul_seocho', label: '서울 서초구', short: '서초구', group: 'seoul' },
      { id: 'seoul_other', label: '서울 기타 자치구', short: '서울', group: 'seoul' },
      { id: 'gyeonggi', label: '경기·인천', short: '경기·인천', group: 'gyeonggi' },
      { id: 'metro', label: '광역시 (부산·대구·광주·대전·울산)', short: '광역시', group: 'metro' },
      { id: 'nonmetro', label: '비수도권 시·군', short: '비수도권', group: 'nonmetro' },
      { id: 'declining', label: '인구감소지역', short: '인구감소지역', group: 'declining' }
    ],

    // ── 2026년 기준 수치(고시·사업안내 확인값) ──────────────────────────
    // 2026년 기준중위소득(보건복지부 고시 제2025-135호)
    medianIncome2026: {
      year: 2026,
      households: { 1: 2564238, 2: 4199292, 3: 5359036, 4: 6494738, 5: 7556719, 6: 8555952 }
    },

    // 한부모·조손(65%) / 청소년한부모(72%) 소득인정액 상한
    singleParent2026: {
      p65: { 2: 2729540, 3: 3483373, 4: 4221580, 5: 4911867, 6: 5561369 },
      p72: { 2: 3023490, 3: 3858506, 4: 4676211, 5: 5440838, 6: 6160285 },
      childAllowance: 230000,
      extraAllowance: 100000,
      schoolSupplies: 100000,
      facilityAllowance: 100000,
      teenUnder2: 400000,
      teenOver2: 370000,
      teenStudySupport: 1540000,
      teenSelfReliance: 100000,
      incomeDeductionWork: 0.3
    },

    // 양육비 선지급제(2025.7.1 시행, 2026.10.29 소득기준 폐지)
    childSupportAdvance2026: {
      monthlyCap: 200000,
      incomeRule: '소득기준 없음 (2026.10.29부터 폐지)',
      payDay: 25
    },

    // 다자녀 취득세·공공요금·교통(2026)
    multiChild2026: {
      carTax: {
        twoRate: 0.5,
        twoCap: 700000,
        threeCap: 1400000,
        minPaymentRate: 0.15,
        minPaymentThreshold: 2000000,
        endDate: '2027-12-31'
      },
      utility: {
        electricRate: 0.3,
        electricCap: 16000,
        gasWinter: 18000,
        gasOther: 2470,
        gasCooking: 420,
        districtHeat: 4000,
        seoulSewerRate: 0.3
      },
      ktx: {
        childAgeLimit: 25,
        twoRate: 0.3,
        threeRate: 0.5,
        dailyLimit: 2,
        monthlyLimit: 8
      }
    },

    // 아이돌봄서비스(2026년 요금)
    idolbom2026: {
      hourly: 12790,
      hourlyPackage: 16620,
      extraMultiChild: 0.1,
      extraDeclining: 0.05,
      extraSingleTypeA: 0.05,
      hoursSingle: 1080,
      hoursNormal: 960,
      incomeMax: 250
    },

    // 문화누리카드·에너지바우처(2026)
    living2026: {
      cultureCardBase: 150000,
      cultureCardYouth: 160000,
      energyVoucher: { 1: 295200, 2: 407500, 3: 532700, 4: 701300 },
      energyApplyStart: '2026-06-15',
      energyApplyEnd: '2026-12-31'
    },

    // 교육급여·교육비(2026)
    education2026: {
      activitySupport: { elementary: 502000, middle: 699000, high: 860000 },
      afterSchoolSeoul: 800000,
      afterSchoolOther: 600000,
      admissionGrant: 200000,
      internetMonthly: 19250,
      incomeMaxEduFee: 80
    },

    // 다자녀 국가장학금(2026학년도) — 3자녀 이상
    scholarship2026: {
      bracketMax: 9,
      thirdFullBracket: 8,
      firstSecond: { tier1to3: 6100000, tier4to6: 5050000, tier7to8: 4650000 },
      thirdTier9: 2000000,
      apply2027First: '2026-11-24 ~ 2027-01-07'
    },

    // 자녀세액공제(2026년 귀속, 2027년 초 연말정산)
    taxCredit2026: {
      minAge: 9,
      one: 250000,
      two: 550000,
      extraPerChild: 400000,
      birth: { first: 300000, second: 500000, third: 700000 }
    },

    // 조건별 예상 지원 요약 바에 쓰는 계산 단위 설명
    estimateNotes: {
      perChildMonthly: '자녀 1인당 월',
      fixedMonthly: '월',
      perChildAnnual: '자녀 1인당 연',
      fixedAnnual: '연',
      once: '1회',
      none: '현금 환산 어려움'
    },

    // 전환 포인트 — 프로필(자녀 나이·부모 나이)에 따라 상단 배너에 뜨는 규칙
    transitionPoints: [
      {
        id: 'schoolStart',
        kind: 'childAge',
        bandIds: ['preschool', 'elementary'],
        maxChildAge: 6,
        label: '초1 입학',
        title: '초1 입학 준비금·교육급여·방과후 자유수강권을 챙기세요',
        detail:
          '입학준비금 20만원(교육청별), 교육급여(중위 50% 이하)와 교육비(방과후 자유수강권·급식비)는 3월 집중 신청 기간이 있습니다. 신청일부터 지원되므로 3월 초에 신청하세요.',
        policyIds: ['education_cost']
      },
      {
        id: 'age12',
        kind: 'childAge',
        bandIds: ['elementary'],
        maxChildAge: 12,
        label: '만 12세',
        title: '언어발달지원·아이돌봄 시간제 대상이 끝나는 나이예요',
        detail:
          '다문화가족 자녀 언어발달지원과 아이돌봄 시간제는 만 12세 이하가 기준입니다. 중학교 입학 전에 남은 지원을 확인하고, 13세부터는 청소년 대상 사업으로 옮겨 신청하세요.',
        policyIds: ['multicultural_language', 'idolbom']
      },
      {
        id: 'age18',
        kind: 'childAge',
        bandIds: ['teen'],
        maxChildAge: 18,
        label: '만 18세',
        title: '자녀가 만 18세가 되면 한부모·다자녀 기준에서 빠집니다',
        detail:
          '아동양육비는 만 18세 미만(고3 12월까지 22세 미만), 다자녀 취득세·KTX는 만 18세 미만·25세 미만 기준입니다. 다음 달 생일 전에 남은 신청을 마치세요.',
        policyIds: ['single_parent_allowance', 'multi_car_tax', 'multi_transit']
      },
      {
        id: 'age9',
        kind: 'childAge',
        bandIds: ['elementary'],
        maxChildAge: 9,
        label: '만 9세',
        title: '자녀세액공제 대상이 되는 나이예요',
        detail:
          '2026년 귀속 연말정산부터 9세 이상 자녀가 자녀세액공제 대상입니다(2017년생은 제외). 1명 25만·2명 55만·3명 95만원이고, 6세 이하 자녀 의료비는 한도 없이 공제됩니다.',
        policyIds: ['multi_scholarship_tax']
      },
      {
        id: 'parent25',
        kind: 'parentAge',
        atAge: 25,
        label: '만 25세',
        title: '청소년한부모 지원이 끝나고 일반 한부모 지원으로 바뀝니다',
        detail:
          '청소년한부모(24세 이하) 아동양육비 월 37~40만원과 자립촉진수당은 만 25세가 되는 달부터 일반 한부모 기준(월 23만원)으로 바뀝니다. 미리 한부모가족증명서를 다시 발급받으세요.',
        policyIds: ['single_parent_teen', 'single_parent_allowance']
      },
      {
        id: 'annualReview',
        kind: 'always',
        label: '매년 1월',
        title: '새해 기준중위소득이 바뀌면 자격을 다시 봅니다',
        detail:
          '2026년 기준중위소득은 4인 6,494,738원입니다. 매년 1월 고시가 바뀌므로 아동양육비·교육급여·아이돌봄 자격을 1월에 다시 확인하세요.',
        policyIds: ['single_parent_allowance', 'education_cost', 'idolbom']
      }
    ],

    contacts: [
      { name: '다누리콜센터', phone: '1577-1366', note: '다문화가족 상담·통번역 (13개 언어)' },
      { name: '양육비이행관리원', phone: '1644-6621', note: '양육비 선지급·법률지원·추심' },
      { name: '아이돌봄 통합상담', phone: '1577-2514', note: '아이돌봄서비스 신청·본인부담' },
      { name: '보건복지상담센터', phone: '129', note: '복지급여·긴급복지 전반' },
      { name: '교육비 중앙상담센터', phone: '1544-9654', note: '교육급여·교육비·자유수강권' },
      { name: '한국장학재단', phone: '1599-2000', note: '다자녀 국가장학금' },
      { name: '가족상담전화', phone: '1577-4206', note: '한부모·청소년한부모 가족상담' },
      { name: '한국철도 고객센터', phone: '1588-7788', note: 'KTX 다자녀 행복 등록' }
    ],

    reporting: {
      // 제보는 브라우저 localStorage에만 저장됩니다(서버 없음).
      storageHint: '제보는 이 기기에만 저장되고, 다음 분기 검수 때 목록을 확인해 반영합니다.'
    }
  };

  return { META: META };
});
