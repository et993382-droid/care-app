/**
 * 늘품건강 — 앱 메타데이터 (늘품 시리즈 5번 · 의료비·질환·재활 지원)
 * 분기(3개월)마다 이 파일의 기준 분기·검수일·다음 검수 예정일을 먼저 갱신합니다.
 * 로딩 방식: 브라우저(file:// 포함)는 window.NEULPUM, Node(테스트)는 module.exports.
 */
(function (root, factory) {
  var data = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = data;
  }
  if (root) {
    root.NEULPUM = root.NEULPUM || {};
    Object.keys(data).forEach(function (key) {
      root.NEULPUM[key] = data[key];
    });
  }
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null, function () {
  'use strict';

  var META = {
    appName: '늘품건강',
    wordmark: '늘품 · 건강',
    brand: '건강',
    seriesName: '늘품 시리즈',
    seriesNo: 5,
    tagline: '큰 병 앞에서 챙길 의료비 지원',
    description: '암·희귀질환·중증난치질환 가족이 받을 수 있는 본인부담 경감과 의료비 지원을 모았습니다.',
    storeKey: 'neulpum-geongang:v1',
    dataVersion: '2026.4.0',
    // ↓ 3개월마다 이 세 값을 먼저 바꿉니다.
    currentQuarter: '2026 Q4',
    currentQuarterLabel: '2026년 4분기',
    lastReviewedAt: '2026-12-15',
    nextReviewAt: '2027-03-15',
    reviewCycleMonths: 3,

    stageAllLabel: '단계 전체',
    stages: [
      { id: 'stage1', label: '확진 직후', sub: '진단·산정특례 등록' },
      { id: 'stage2', label: '집중치료·입원', sub: '수술·항암·장기입원' },
      { id: 'stage3', label: '장기유지·갱신', sub: '통원·재등록 준비' },
      { id: 'stage4', label: '5년 전환', sub: '재등록·장애 연계' }
    ],

    profileFields: [
      {
        key: 'stage',
        kind: 'select',
        label: '치료 단계',
        hint: '지금 단계를 고르면 그때 챙길 제도만 남겨요.'
      },
      {
        key: 'disease',
        kind: 'select',
        label: '질환',
        defaultValue: 'all',
        inCondition: true,
        inSummary: true,
        options: [
          { id: 'all', label: '질환 전체', short: '질환 전체' },
          { id: 'cancer_adult', label: '성인 암', short: '성인암' },
          { id: 'cancer_child', label: '소아·청소년 암 (만 18세 미만)', short: '소아암' },
          { id: 'rare', label: '희귀질환 (1,389개)', short: '희귀질환' },
          { id: 'intractable', label: '중증난치질환 (234개)', short: '난치질환' }
        ]
      },
      {
        key: 'income',
        kind: 'select',
        label: '가구 소득',
        defaultValue: 'all',
        inSummary: true,
        options: [
          { id: 'all', label: '전체 소득 구간', pct: null },
          { id: 'medical_aid', label: '의료급여 수급 (1·2종)', pct: 40 },
          { id: 'cha_sangwi', label: '차상위 본인부담경감 (중위 50%)', pct: 50 },
          { id: 'median100', label: '기준중위소득 100% 이하', pct: 100 },
          { id: 'median140', label: '기준중위소득 140% 이하', pct: 140 },
          { id: 'median200', label: '기준중위소득 200% 이하', pct: 200 },
          { id: 'general', label: '일반 건강보험 (소득 기준 있는 지원은 빠짐)', pct: 999 }
        ]
      },
      {
        key: 'region',
        kind: 'select',
        label: '사는 곳',
        defaultValue: 'default',
        inSummary: true,
        options: [
          { id: 'default', label: '전국 공통', short: '전국 공통' },
          { id: 'seoul_dongjak', label: '서울 동작구', short: '동작구' },
          { id: 'seoul_gwanak', label: '서울 관악구', short: '관악구' },
          { id: 'seoul_seocho', label: '서울 서초구', short: '서초구' },
          { id: 'seoul_other', label: '서울 (그 외 자치구)', short: '서울' },
          { id: 'busan', label: '부산', short: '부산' },
          { id: 'daegu', label: '대구', short: '대구' },
          { id: 'incheon', label: '인천', short: '인천' },
          { id: 'daejeon', label: '대전', short: '대전' },
          { id: 'ulsan', label: '울산', short: '울산' },
          { id: 'sejong', label: '세종', short: '세종' },
          { id: 'gyeonggi_suwon', label: '경기 수원시', short: '수원시' },
          { id: 'gyeonggi_other', label: '경기 (그 외 시·군)', short: '경기' },
          { id: 'gangwon', label: '강원', short: '강원' },
          { id: 'chungbuk', label: '충북', short: '충북' },
          { id: 'chungnam', label: '충남', short: '충남' },
          { id: 'jeonbuk', label: '전북', short: '전북' },
          { id: 'gwangju_jeonnam', label: '전남광주통합특별시', short: '전남광주' },
          { id: 'gyeongbuk', label: '경북', short: '경북' },
          { id: 'gyeongnam', label: '경남', short: '경남' },
          { id: 'jeju', label: '제주', short: '제주' }
        ]
      }
    ],
    regions: [
      { id: 'default', label: '전국 공통', short: '전국 공통' },
      { id: 'seoul_dongjak', label: '서울 동작구', short: '동작구' },
      { id: 'seoul_gwanak', label: '서울 관악구', short: '관악구' },
      { id: 'seoul_seocho', label: '서울 서초구', short: '서초구' },
      { id: 'seoul_other', label: '서울 (그 외 자치구)', short: '서울' },
      { id: 'busan', label: '부산', short: '부산' },
      { id: 'daegu', label: '대구', short: '대구' },
      { id: 'incheon', label: '인천', short: '인천' },
      { id: 'daejeon', label: '대전', short: '대전' },
      { id: 'ulsan', label: '울산', short: '울산' },
      { id: 'sejong', label: '세종', short: '세종' },
      { id: 'gyeonggi_suwon', label: '경기 수원시', short: '수원시' },
      { id: 'gyeonggi_other', label: '경기 (그 외 시·군)', short: '경기' },
      { id: 'gangwon', label: '강원', short: '강원' },
      { id: 'chungbuk', label: '충북', short: '충북' },
      { id: 'chungnam', label: '충남', short: '충남' },
      { id: 'jeonbuk', label: '전북', short: '전북' },
      { id: 'gwangju_jeonnam', label: '전남광주통합특별시', short: '전남광주' },
      { id: 'gyeongbuk', label: '경북', short: '경북' },
      { id: 'gyeongnam', label: '경남', short: '경남' },
      { id: 'jeju', label: '제주', short: '제주' }
    ],
    incomeLevels: [
      { id: 'all', label: '전체 소득 구간', pct: null },
      { id: 'medical_aid', label: '의료급여 수급', pct: 40 },
      { id: 'cha_sangwi', label: '차상위 본인부담경감', pct: 50 },
      { id: 'median100', label: '기준중위소득 100% 이하', pct: 100 },
      { id: 'median140', label: '기준중위소득 140% 이하', pct: 140 },
      { id: 'median200', label: '기준중위소득 200% 이하', pct: 200 },
      { id: 'general', label: '일반', pct: 999 }
    ],

    // 히어로의 "지원 한도" 합계에 넣는 항목 — 현금으로 받는 지원의 연간 한도.
    moneyByPolicy: {
      catastrophic_med: 50000000,
      rare_med_support: 3600000,
      cancer_med_support: 3000000,
      child_cancer_support: 30000000,
      emergency_welfare: 3000000
    },
    heroNote: '제도별 최대 한도를 더한 참고값이에요. 실제로는 일부만 겹쳐 받을 수 있어요',
    heroEmptyCondition: '질환과 조건 넣기',
    heroEmptyValue: '조건을 넣어 주세요',
    heroEmptyNote: '질환·소득을 넣으면 받을 수 있는 지원과 한도를 계산해요',

    deadlines: [
      { monthDay: '12-31', label: '올해 의료비 정산 — 본인부담상한제 환급 확인', policyId: 'copay_ceiling' },
      { monthDay: '01-31', label: '산정특례 재등록 서류 준비 (만료 3개월 전부터)', policyId: 'special_copay' },
      { monthDay: '06-30', label: '재난적 의료비 청구 (퇴원 후 180일)', policyId: 'catastrophic_med' }
    ],

    contacts: [
      { name: '국민건강보험공단', phone: '1577-1000', note: '산정특례·본인부담상한제·재난적 의료비' },
      { name: '보건복지상담센터', phone: '129', note: '의료급여·긴급복지·보건소 사업' },
      { name: '희귀질환 헬프라인', phone: '129', note: '희귀질환 등록·의료비 상담 (질병관리청)' },
      { name: '국립암센터', phone: '031-920-2029', note: '암환자 의료비 지원 상담' },
      { name: '중앙호스피스센터', phone: '1811-8080', note: '호스피스·완화의료·소아 완화의료' },
      { name: '고용노동부 고객상담센터', phone: '1350', note: '가족돌봄휴가·휴직' },
      { name: '국세상담센터', phone: '126', note: '의료비·장애인 세액공제' }
    ],

    // 카테고리(첫 번째 기준) → [아이콘, 틴트]
    catLook: {
      '본인부담 경감': ['shield', 'mint'],
      '1순위': ['medical', 'mint'],
      '비급여 지원': ['receipt', 'peach'],
      '고액 의료비': ['cash', 'peach'],
      희귀질환: ['sparkle', 'lavender'],
      암: ['care', 'peach'],
      소아암: ['baby', 'peach'],
      '사후 환급': ['receipt', 'butter'],
      건강보험: ['medical', 'sky'],
      공적부조: ['voucher', 'mint'],
      차상위: ['voucher', 'sky'],
      위기지원: ['living', 'butter'],
      생계: ['cash', 'butter'],
      돌봄: ['care', 'sky'],
      '말기·완화': ['care', 'lavender'],
      간병: ['two_people', 'sky'],
      입원: ['medical', 'sky'],
      요양병원: ['house', 'butter'],
      '일·돌봄': ['briefcase', 'lavender'],
      직장: ['briefcase', 'sky'],
      세제: ['document', 'lavender'],
      연말정산: ['document', 'butter'],
      민간보험: ['document', 'sky'],
      청구: ['receipt', 'mint'],
      교통: ['transition', 'sky'],
      동행: ['two_people', 'mint'],
      장애: ['device', 'sky'],
      소아: ['baby', 'butter'],
      재택의료: ['house', 'mint'],
      보건소: ['house', 'butter'],
      본인부담: ['receipt', 'mint']
    },
    defaultLook: ['medical', 'mint'],

    ctaLabel: '공식 페이지에서 확인하기',

    reporting: {
      storageHint: '제보는 이 기기에만 저장되며 분기 검수 때 반영됩니다.'
    }
  };

  return { META: META };
});
