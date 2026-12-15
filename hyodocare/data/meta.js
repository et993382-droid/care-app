/**
 * 효도케어 — 앱 메타데이터 (기준 분기·검수일·단계·지역·2026년 주요 수치)
 *
 * 3개월마다 손볼 순서
 *  1) 아래 currentQuarter / currentQuarterLabel / lastReviewedAt / nextReviewAt / dataVersion
 *  2) 2026년 수치 묶음(ltc2026, copay2026, medianIncome, benefitCaps) — 새해 고시 반영
 *  3) transitionPoints(전환 포인트)와 contacts(연락처)
 *
 * 로딩 방식: 브라우저(file:// 포함)는 window.HYODOCARE, Node(테스트)는 module.exports.
 */
(function (root, factory) {
  var data = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = data;
  }
  if (root) {
    root.HYODOCARE = root.HYODOCARE || {};
    Object.keys(data).forEach(function (key) {
      root.HYODOCARE[key] = data[key];
    });
  }
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null, function () {
  'use strict';

  var META = {
    appName: '효도케어',
    tagline: '치매·장기요양 어르신을 돌보는 가족을 위한 시기별 정책 길잡이',
    // ↓ 3개월마다 이 다섯 값을 먼저 바꿉니다.
    dataVersion: '2026.4.0',
    currentQuarter: '2026 Q4',
    currentQuarterLabel: '2026년 4분기',
    lastReviewedAt: '2026-12-15',
    nextReviewAt: '2027-03-15',
    reviewCycleMonths: 3,

    // 단계(로드맵) — 어르신의 장기요양 상태 기준
    stages: [
      {
        id: 'stage1',
        label: '의심·초기',
        sub: '등급 신청 전',
        desc: '건망증이 늘고 병원 진단을 앞두고 있거나, 아직 장기요양 등급이 없는 단계'
      },
      {
        id: 'stage2',
        label: '경증·재가',
        sub: '3~5등급·인지지원',
        desc: '등급은 받았지만 집에서 지내며 주야간보호·방문요양을 쓰는 단계'
      },
      {
        id: 'stage3',
        label: '중증·가족돌봄',
        sub: '1~2등급',
        desc: '하루 대부분을 돌봄이 필요해 가족이 붙어 있거나 방문요양을 길게 쓰는 단계'
      },
      {
        id: 'stage4',
        label: '시설·통합돌봄',
        sub: '요양원·입원',
        desc: '요양원·치매전담실 입소, 치매안심병원 입원, 퇴원 후 통합돌봄 연계 단계'
      }
    ],

    // 장기요양 등급 상태(필터·프로필 공용)
    gradeTypes: [
      { id: 'ungraded', label: '등급 신청 전·등급 외', short: '등급 전' },
      { id: 'cognitive', label: '인지지원등급 (경증 치매)', short: '인지지원' },
      { id: 'mild', label: '3~5등급 (재가 중심)', short: '3~5등급' },
      { id: 'severe', label: '1~2등급 (중증)', short: '1~2등급' }
    ],

    // 소득·감경 기준(필터용)
    incomeLevels: [
      { id: 'basic', label: '기초수급·의료급여 (본인부담 면제)' },
      { id: 'discount', label: '건보료 하위 50% (본인부담 40~60% 감경)' },
      { id: 'median140', label: '기준중위소득 140% 이하' },
      { id: 'none', label: '일반·소득 무관 포함' }
    ],

    // 복지·보건(시·군·구) 지역 — 정책의 regionType이 welfare 또는 national일 때 사용
    welfareRegions: [
      { id: 'seoul_dongjak', label: '서울 동작구', short: '동작구' },
      { id: 'seoul_gwanak', label: '서울 관악구', short: '관악구' },
      { id: 'seoul_seocho', label: '서울 서초구', short: '서초구' },
      { id: 'gyeonggi_yangpyeong', label: '경기 양평군', short: '양평군' },
      { id: 'other', label: '기타 시·군·구 (전국 공통)', short: '전국 공통' }
    ],

    // 건강보험공단 권역 — 정책의 regionType이 nhis일 때 사용
    nhisRegions: [
      { id: 'nhis_seoul', label: '서울권역 장기요양운영센터', short: '서울공단' },
      { id: 'nhis_gyeonggi', label: '경기인천권역 장기요양운영센터', short: '경기공단' },
      { id: 'nhis_other', label: '기타 전국 지사', short: '전국공단' }
    ],

    // ── 2026년 기준 수치(고시·사업안내 확인값) ──────────────────────────
    ltc2026: {
      // 「장기요양급여 제공기준 및 급여비용 산정방법 등에 관한 고시」고시 제2025-247호(2026.1.1. 시행)
      homeMonthlyLimit: {
        grade1: 2512900,
        grade2: 2331200,
        grade3: 1528200,
        grade4: 1409700,
        grade5: 1208900,
        cognitive: 676320
      },
      homeLimitRows: [
        ['1등급', '2,512,900원', '전부 도움 · 24시간 경계'],
        ['2등급', '2,331,200원', '상당 부분 도움'],
        ['3등급', '1,528,200원', '부분적 도움'],
        ['4등급', '1,409,700원', '일정 부분 도움'],
        ['5등급', '1,208,900원', '치매 환자'],
        ['인지지원등급', '676,320원', '주야간보호 중심']
      ],
      welfareEquipYearLimit: 1600000,
      // 시설급여 1일당(요양보호사 2.1명당 1명 이상 배치 시설)
      facilityDaily: { grade1: 93070, grade2: 86340, grade345: 81540 },
      // 주야간보호 1일당(8~10시간 미만)
      dayNightDaily: { grade1: 69730, grade2: 64590, grade345: 59640, cognitive: 56360 },
      // 방문요양(방문당)
      visitCare: { m60: 25320, m90: 34120 },
      insuranceRate: '0.9448%' // 2026년 장기요양보험료율(건강보험료 대비)
    },

    // 본인부담률(2026 기준, 「장기요양 본인부담금 감경에 관한 고시」)
    copay2026: {
      normal: { home: 15, facility: 20 },
      discount40: { home: 9, facility: 12 },
      discount60: { home: 6, facility: 8 },
      medicalAid: { home: 0, facility: 0 }
    },

    // 2026년 기준중위소득(보건복지부 고시 제2025-135호)
    medianIncome: {
      year: 2026,
      households: { 1: 2564238, 2: 4199292, 3: 5359036, 4: 6494738, 5: 7556719, 6: 8555952 }
    },

    // 정책별 대표 한도(요약 바에 표시)
    benefitCaps: {
      dementiaMedMonth: 30000,
      dementiaMedYear: 360000,
      dementiaExamDiagnosis: 150000,
      dementiaExamDiffHospital: 80000,
      dementiaExamDiffTertiary: 110000,
      basicPensionSingle: 349700,
      basicPensionCouple: 559520,
      copayCapTop2026: 8430000,
      catastrophicYear: 50000000,
      guardianJudgmentYear: 500000,
      guardianActivityMonth: 200000,
      disabledDeduction: 2000000,
      familyCareVisitDay: 25320,
      familyVacationDays: 12
    },

    // 소득·감경 환산표(정책 표에 재사용)
    incomeTable: {
      median120: { 1: 3077080, 2: 5039150 },
      median140: { 1: 3589930, 2: 5879000 }
    },

    // 전환 포인트 — 프로필(만 나이·등급)에 따라 상단 배너에 뜨는 규칙
    transitionPoints: [
      {
        id: 'age60',
        kind: 'age',
        atAge: 60,
        label: '만 60세',
        title: '치매 선별검사·검사비 지원 대상이 됩니다',
        detail:
          '만 60세가 되면 치매안심센터 선별검사(CIST)가 무료이고, 인지저하 판정 시 진단검사 최대 15만 원·감별검사 8~11만 원을 지원받습니다(기준중위소득 120% 이하). 초로기 치매는 60세 미만도 지원 대상입니다.',
        policyIds: ['dementia_exam', 'dementia_center']
      },
      {
        id: 'age65',
        kind: 'age',
        atAge: 65,
        label: '만 65세',
        title: '기초연금은 생일 속한 달 1개월 전에 신청하세요',
        detail:
          '만 65세 생일이 속한 달의 1개월 전부터 신청할 수 있고, 생일 달부터 지급됩니다. 늦게 신청하면 그 전 달은 소급되지 않습니다.',
        policyIds: ['basic_pension', 'custom_care', 'emergency_safety']
      },
      {
        id: 'gradeRenew',
        kind: 'grade',
        gradeIds: ['cognitive', 'mild', 'severe'],
        label: '등급 보유',
        title: '유효기간 만료 90~30일 전에 갱신 신청',
        detail:
          '유효기간은 최초 2년, 갱신하면 1등급 5년·2~4등급 4년·5등급과 인지지원등급 2년입니다. 만료 90일 전부터 30일 전까지 갱신신청서와 의사소견서를 내야 급여가 끊기지 않습니다.',
        policyIds: ['ltc_renew']
      },
      {
        id: 'gradeChange',
        kind: 'grade',
        gradeIds: ['cognitive', 'mild'],
        label: '상태 변화',
        title: '상태가 나빠졌다면 등급 변경 신청(기한 없음)',
        detail:
          '낙상·뇌졸중·치매 악화로 돌봄 필요가 커지면 유효기간 중에도 신청할 수 있습니다. 1~2등급이 되면 요양원 입소와 월 한도액이 함께 달라집니다.',
        policyIds: ['ltc_renew', 'ltc_renew', 'ltc_facility'].filter(function (v, i, a) {
          return a.indexOf(v) === i;
        })
      },
      {
        id: 'income2y',
        kind: 'grade',
        gradeIds: ['ungraded', 'cognitive', 'mild', 'severe'],
        label: '2년 주기',
        title: '치매치료관리비는 2년마다 소득조사',
        detail:
          '치매치료관리비·검사비 지원은 2년마다 소득·재산을 다시 확인합니다. 안내문을 받으면 기한 안에 소득조사에 응해야 지원이 끊기지 않습니다.',
        policyIds: ['dementia_med', 'dementia_exam']
      }
    ],

    contacts: [
      { name: '치매상담콜센터', phone: '1899-9988', note: '365일 07~22시 · 치매 상담·가족 심리상담' },
      { name: '국민건강보험공단', phone: '1577-1000', note: '장기요양 인정·갱신·감경·본인부담상한제' },
      { name: '보건복지상담센터', phone: '129', note: '복지 서비스 전반·노인맞춤돌봄' },
      { name: '응급안전안심 중앙모니터링센터', phone: '1566-3232', note: '댁내장비 설치·작동 문의' },
      { name: '경찰청 실종아동찾기센터', phone: '182', note: '지문 사전등록·실종 신고' },
      { name: '국세상담센터', phone: '126', note: '장애인 공제·의료비 세액공제' }
    ],

    reporting: {
      // 제보는 브라우저 localStorage에만 저장됩니다(서버 없음).
      storageHint: '제보는 이 기기에만 저장되고, 다음 분기 검수 때 목록을 확인해 반영합니다.'
    }
  };

  return { META: META };
});
