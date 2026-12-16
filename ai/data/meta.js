/**
 * 늘품아이 — 앱 메타데이터 (늘품 시리즈 3번 · 육아·아동·교육)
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
    appName: '늘품아이',
    wordmark: '늘품 · 아이',
    brand: '아이',
    seriesName: '늘품 시리즈',
    seriesNo: 3,
    tagline: '아이 키우는 집의 지원과 교육, 한 번에',
    description: '보육·교육부터 한부모·다문화·다자녀 지원까지, 아이 키우는 집이 챙길 지원을 모았습니다.',
    storeKey: 'neulpum-ai:v1',
    dataVersion: '2026.4.0',
    // ↓ 3개월마다 이 세 값을 먼저 바꿉니다.
    currentQuarter: '2026 Q4',
    currentQuarterLabel: '2026년 4분기',
    lastReviewedAt: '2026-12-15',
    nextReviewAt: '2027-03-15',
    reviewCycleMonths: 3,

    stageAllLabel: '시기 전체',
    stages: [
      { id: 'stage1', label: '영유아', sub: '0~5세' },
      { id: 'stage2', label: '초등 저학년', sub: '6~8세' },
      { id: 'stage3', label: '초등 고학년', sub: '9~12세' },
      { id: 'stage4', label: '중고등', sub: '13~17세' }
    ],

    profileFields: [
      {
        key: 'stage',
        kind: 'select',
        label: '아이 시기',
        hint: '가장 어린 아이의 나이에 맞춰 시기를 고르면 그 시기 지원만 남겨요.'
      },
      {
        key: 'family',
        kind: 'multi',
        label: '가구 유형 (여러 개 고를 수 있어요)',
        inCondition: true,
        inSummary: true,
        options: [
          { id: 'single_parent', label: '한부모', short: '한부모' },
          { id: 'grandparent', label: '조손', short: '조손' },
          { id: 'multicultural', label: '다문화', short: '다문화' },
          { id: 'multi_child', label: '다자녀', short: '다자녀' }
        ]
      },
      {
        key: 'childCount',
        kind: 'select',
        label: '자녀 수',
        defaultValue: '1',
        inSummary: true,
        options: [
          { id: '1', label: '1명', short: '1명' },
          { id: '2', label: '2명', short: '2명' },
          { id: '3', label: '3명', short: '3명' },
          { id: '4', label: '4명 이상', short: '4명 이상' }
        ]
      },
      {
        key: 'work',
        kind: 'segment',
        label: '일하는 형태',
        defaultValue: 'dual',
        inSummary: true,
        options: [
          { id: 'dual', label: '맞벌이' },
          { id: 'single', label: '외벌이·전업양육' }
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
          { id: 'median50', label: '기준중위소득 50% 이하', pct: 50 },
          { id: 'median65', label: '기준중위소득 65% 이하', pct: 65 },
          { id: 'median100', label: '기준중위소득 100% 이하', pct: 100 },
          { id: 'median150', label: '기준중위소득 150% 이하', pct: 150 },
          { id: 'median250', label: '기준중위소득 250% 이하', pct: 250 },
          { id: 'general', label: '일반 (소득 기준 있는 지원은 빠짐)', pct: 999 }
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
      { id: 'median50', label: '기준중위소득 50% 이하', pct: 50 },
      { id: 'median65', label: '기준중위소득 65% 이하', pct: 65 },
      { id: 'median100', label: '기준중위소득 100% 이하', pct: 100 },
      { id: 'median150', label: '기준중위소득 150% 이하', pct: 150 },
      { id: 'median250', label: '기준중위소득 250% 이하', pct: 250 },
      { id: 'general', label: '일반', pct: 999 }
    ],

    // 히어로의 "월 최대" 합계에 넣는 항목 — 매달 들어오는 현금만.
    moneyByPolicy: {
      child_allowance: 100000,
      single_parent_allowance: 230000,
      child_support_advance: 200000
    },
    heroNote: '아동수당·양육비처럼 매달 들어오는 지원을 더한 참고값이에요',
    heroEmptyCondition: '아이 시기와 조건 넣기',
    heroEmptyValue: '조건을 넣어 주세요',
    heroEmptyNote: '아이 나이·가구 유형·소득을 넣으면 받을 수 있는 금액과 지원 수를 계산해요',

    deadlines: [
      { monthDay: '12-31', label: '문화누리카드·교육급여 연말 사용 마감', policyId: 'culture_energy' },
      { monthDay: '03-31', label: '교육급여·교육비 집중 신청 (3월)', policyId: 'education_cost' },
      { monthDay: '02-28', label: '신학기 온동네 초등돌봄·교육·방과후 신청 마감', policyId: 'neulbom' }
    ],

    contacts: [
      { name: '아이사랑 콜센터', phone: '1661-9361', note: '보육료·유아학비·양육수당' },
      { name: '교육비 중앙상담센터', phone: '1544-9654', note: '교육급여·자유수강권' },
      { name: '아이돌봄 통합상담', phone: '1577-2514', note: '아이돌봄 신청·본인부담' },
      { name: '가족상담전화', phone: '1577-4206', note: '한부모·청소년한부모 상담' },
      { name: '양육비이행관리원', phone: '1644-6621', note: '양육비 선지급·법률지원' },
      { name: '다누리콜센터', phone: '1577-1366', note: '다문화가족 상담·통번역' },
      { name: '보건복지상담센터', phone: '129', note: '복지급여·긴급복지 전반' }
    ],

    // 카테고리(첫 번째 기준) → [아이콘, 틴트]
    catLook: {
      보육: ['blocks', 'butter'],
      아동: ['family', 'sky'],
      돌봄: ['care', 'peach'],
      교육: ['education', 'butter'],
      현금지원: ['cash', 'peach'],
      한부모: ['two_people', 'peach'],
      조손: ['two_people', 'lavender'],
      자립: ['transition', 'sky'],
      법률지원: ['shield', 'lavender'],
      주거: ['house', 'sky'],
      다문화: ['counsel', 'mint'],
      상담: ['counsel', 'lavender'],
      세금: ['document', 'lavender'],
      다자녀: ['family', 'mint'],
      공공요금: ['living', 'butter'],
      교통: ['transition', 'sky'],
      저소득: ['voucher', 'mint'],
      문화: ['sparkle', 'peach'],
      현금: ['cash', 'peach'],
      맞벌이: ['care', 'peach'],
      에너지: ['living', 'mint'],
      바우처: ['voucher', 'mint']
    },
    defaultLook: ['family', 'sky'],

    reporting: {
      storageHint: '제보는 이 기기에만 저장되며 분기 검수 때 반영됩니다.'
    }
  };

  return { META: META };
});
