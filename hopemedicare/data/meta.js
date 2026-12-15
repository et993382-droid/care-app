/**
 * 희망메디케어 — 앱 메타데이터
 * 분기(3개월)마다 이 파일의 기준 분기·검수일·다음 검수 예정일을 먼저 갱신합니다.
 * 로딩 방식: 브라우저(file:// 포함)는 window.HOPEMEDICARE, Node(테스트)는 module.exports.
 */
(function (root, factory) {
  var data = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = data;
  }
  if (root) {
    root.HOPEMEDICARE = root.HOPEMEDICARE || {};
    Object.keys(data).forEach(function (key) {
      root.HOPEMEDICARE[key] = data[key];
    });
  }
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null, function () {
  'use strict';

  var META = {
    appName: '희망메디케어',
    tagline: '희귀·난치·암환자 가족을 위한 의료비·돌봄 정책 길잡이',
    dataVersion: '2026.4.0',
    // ↓ 3개월마다 이 세 값을 먼저 바꿉니다.
    currentQuarter: '2026 Q4',
    currentQuarterLabel: '2026년 4분기',
    lastReviewedAt: '2026-12-15',
    nextReviewAt: '2027-03-15',
    reviewCycleMonths: 3,
    disclaimer:
      '이 앱은 공개된 제도 안내를 정리한 참고 자료예요. 실제 지원 여부·금액은 소득·재산 조사와 담당 기관 심사로 정해지므로, 신청 전 국민건강보험공단(1577-1000)·보건복지상담센터(129)·주민등록지 보건소에 꼭 확인하세요.',

    // 치료 단계 — 프로필에서 고르면 이 단계에 맞는 제도만 먼저 보여 줍니다.
    stages: [
      { id: 'stage1', label: '확진 직후', sub: '진단·산정특례 등록' },
      { id: 'stage2', label: '집중치료·입원', sub: '수술·항암·장기입원' },
      { id: 'stage3', label: '장기유지·갱신', sub: '통원·재등록 준비' },
      { id: 'stage4', label: '5년 전환·재등록', sub: '재등록·장애 연계' }
    ],

    diseaseTypes: [
      { id: 'cancer_adult', label: '성인 암', short: '성인암' },
      { id: 'cancer_child', label: '소아·청소년 암', short: '소아암', sub: '만 18세 미만' },
      { id: 'rare', label: '희귀질환', short: '희귀', sub: '1,389개' },
      { id: 'intractable', label: '중증난치질환', short: '난치', sub: '234개' }
    ],

    // 소득 구간 — 제도마다 기준이 달라 '내 구간'을 하나 고르면 해당 제도를 걸러 줍니다.
    incomeLevels: [
      { id: 'medical_aid', label: '의료급여 수급', sub: '1·2종' },
      { id: 'cha_sangwi', label: '차상위 본인부담경감', sub: '기준중위 50% 이하' },
      { id: 'median50', label: '기준중위 50% 이하', sub: '2026 3인 268만 원/월' },
      { id: 'median75', label: '기준중위 75% 이하', sub: '긴급복지 기준' },
      { id: 'median100', label: '기준중위 100% 이하', sub: '재난적 의료비 기본' },
      { id: 'median140', label: '기준중위 140% 미만', sub: '희귀질환 의료비' },
      { id: 'median200', label: '기준중위 200% 이하', sub: '개별심사 대상' },
      { id: 'general', label: '일반 건강보험', sub: '소득 기준 없음' }
    ],

    // 지역 — 같은 제도라도 접수 창구와 지자체 추가 지원이 다릅니다.
    regions: [
      { id: 'seoul', label: '서울특별시', sub: '구청·보건소' },
      { id: 'metro', label: '광역시', sub: '부산·대구·인천 등' },
      { id: 'small', label: '중소도시·군', sub: '시·군 보건소' },
      { id: 'online', label: '전국 공통·온라인', sub: '공단·헬프라인' }
    ],

    // 2026년 기준중위소득(월, 원) — 가구원 수별 소득 기준 금액을 화면에서 바로 계산합니다.
    medianIncome2026: {
      1: 2564238,
      2: 4199292,
      3: 5359036,
      4: 6494738,
      5: 7556719,
      6: 8555952,
      7: 9515150
    },

    // '지금 놓치면 안 되는 기한' — 날짜를 넣으면 실제 마감일과 남은 날짜를 계산합니다.
    deadlineRules: [
      {
        id: 'special_copay_register',
        policyId: 'special_copay',
        label: '산정특례 등록',
        base: 'diagnosis',
        baseLabel: '확진일',
        days: 30,
        missText: '30일이 지나면 신청일부터만 적용되어, 확진일부터의 진료비는 소급되지 않아요.',
        okText: '30일 안에 등록하면 확진일부터 소급 적용돼요.'
      },
      {
        id: 'catastrophic_claim',
        policyId: 'catastrophic_med',
        label: '재난적 의료비 청구',
        base: 'discharge',
        baseLabel: '퇴원일(최종진료일)',
        days: 180,
        missText: '180일이 지나면 그 진료건은 청구할 수 없어요.',
        okText: '퇴원일 다음날부터 180일 이내에 공단 지사에 신청하세요.'
      },
      {
        id: 'cancer_med_claim',
        policyId: 'cancer_med_support',
        label: '암환자 의료비 지원신청',
        base: 'discharge',
        baseLabel: '진료발생일',
        days: 90,
        missText: '진료발생일로부터 3개월이 지나면 지원이 어려울 수 있어요.',
        okText: '진료발생일로부터 3개월 이내 신청이 원칙이에요.'
      }
    ],

    // 날짜를 아직 넣지 않았을 때 단계별로 보여 주는 기본 안내
    stageReminders: {
      stage1: {
        title: '확진일부터 30일, 산정특례 등록이 먼저예요',
        body: '병원 원무과에 산정특례 등록신청서 작성을 요청하세요. 30일 안에 접수하면 확진일부터 본인부담이 5~7%로 소급됩니다.'
      },
      stage2: {
        title: '퇴원 후 180일, 재난적 의료비 청구 기한',
        body: '비급여·2·3인실 비용은 산정특례가 적용되지 않아요. 퇴원일 다음날부터 180일 안에 공단 지사에 청구하세요.'
      },
      stage3: {
        title: '특례 만료일과 2년 재조사 일정을 달력에',
        body: '희귀·중증난치 산정특례는 종료 3개월 전부터 재등록할 수 있고, 희귀질환 의료비 지원은 2년마다 소득·재산 재조사를 합니다.'
      },
      stage4: {
        title: '5년 재등록과 장애 연계를 함께 점검하세요',
        body: '재등록 시 검사 요건이 줄어드는 질환이 늘고 있어요(2026년 95개·62개 추가). 치료 후 기능손상이 남았다면 장애인 등록도 검토하세요.'
      }
    }
  };

  return { META: META };
});
