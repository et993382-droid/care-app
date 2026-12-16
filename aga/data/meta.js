/**
 * 늘품아가 — 앱 메타데이터 (늘품 시리즈 2번 · 임신·출산·영유아)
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
    appName: '늘품아가',
    wordmark: '늘품 · 아가',
    brand: '아가',
    seriesName: '늘품 시리즈',
    seriesNo: 2,
    tagline: '배 속 아이부터 첫 돌까지, 시기마다 챙길 지원',
    description: '임신·출산·영유아 가족이 지금 받을 수 있는 지원을, 시기별로 다정하게 안내합니다.',
    storeKey: 'neulpum-aga:v1',
    dataVersion: '2026.4.0',
    // ↓ 3개월마다 이 세 값을 먼저 바꿉니다.
    currentQuarter: '2026 Q4',
    currentQuarterLabel: '2026년 4분기',
    lastReviewedAt: '2026-12-15',
    nextReviewAt: '2027-03-15',
    reviewCycleMonths: 3,

    stageAllLabel: '시기 전체',
    stages: [
      { id: 'stage1', label: '준비·임신', sub: '임신 준비~출산 전' },
      { id: 'stage2', label: '출산·신생아', sub: '출산~생후 60일' },
      { id: 'stage3', label: '영아기', sub: '0~23개월' },
      { id: 'stage4', label: '유아기', sub: '2~8세' }
    ],

    // 조건 설정 시트에 그려지는 항목 (위에서부터 순서대로)
    profileFields: [
      {
        key: 'stage',
        kind: 'select',
        label: '지금 시기',
        hint: '시기를 고르면 그 시기에 챙길 지원만 남겨요.'
      },
      {
        key: 'birth',
        kind: 'segment',
        label: '출생 순위',
        defaultValue: 'first',
        inCondition: true,
        inSummary: true,
        options: [
          { id: 'first', label: '첫째' },
          { id: 'second', label: '둘째' },
          { id: 'third', label: '셋째 이상' }
        ]
      },
      {
        key: 'work',
        kind: 'segment',
        label: '일하는 형태',
        defaultValue: 'dual',
        inCondition: true,
        inSummary: true,
        options: [
          { id: 'dual', label: '맞벌이' },
          { id: 'single', label: '외벌이·전업양육' }
        ]
      },
      {
        key: 'care',
        kind: 'segment',
        label: '양육 형태',
        defaultValue: 'home',
        inSummary: true,
        options: [
          { id: 'home', label: '가정양육' },
          { id: 'facility', label: '어린이집·유치원' }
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
          { id: 'basic', label: '기초수급·차상위', pct: 40 },
          { id: 'median150', label: '기준중위소득 150% 이하', pct: 150 },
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
      { id: 'basic', label: '기초수급·차상위', pct: 40 },
      { id: 'median150', label: '기준중위소득 150% 이하', pct: 150 },
      { id: 'general', label: '일반', pct: 999 }
    ],

    // 히어로의 "월 최대" 합계에 넣는 항목 — 매달 들어오는 현금·바우처만.
    moneyByPolicy: {
      parent_benefit: 1000000,
      child_allowance: 100000,
      diaper_formula: 90000
    },
    heroNote: '부모급여·아동수당처럼 매달 들어오는 지원을 더한 참고값이에요',
    heroEmptyCondition: '시기와 조건 넣기',
    heroEmptyValue: '조건을 넣어 주세요',
    heroEmptyNote: '시기·출생 순위·소득을 넣으면 받을 수 있는 금액과 지원 수를 계산해요',

    // 상단 D-day 스트립 (연도 없는 항목은 매년 반복)
    deadlines: [
      { monthDay: '12-31', label: '첫만남이용권·진료비 바우처 잔액 연말 소멸 전 사용', policyId: 'first_meeting' },
      { monthDay: '01-31', label: '3월 입소·입학 대비 보육료·유아학비 신청', policyId: 'childcare_fee' },
      { monthDay: '02-28', label: '지자체 출산지원·산후조리 신규 접수 마감', policyId: 'seoul_preg_postpartum' }
    ],

    contacts: [
      { name: '보건복지상담센터', phone: '129', note: '복지 서비스·바우처 전반' },
      { name: '아이사랑 헬프데스크', phone: '1566-3232', note: '보육료 결제·입소대기·국민행복카드(단축번호 1번)' },
      { name: '국민건강보험공단', phone: '1577-1000', note: '임신·출산 진료비 바우처' },
      { name: '고용노동부 고객상담센터', phone: '1350', note: '육아휴직·출산휴가·단축근무' },
      { name: '한국사회보장정보원', phone: '1566-3232', note: '첫만남이용권·기저귀 바우처 잔액' },
      { name: '한국전력', phone: '123', note: '출산·다자녀 전기요금 할인' }
    ],

    // 카테고리(첫 번째 기준) → [아이콘, 틴트]
    catLook: {
      난임: ['seedling', 'butter'],
      시술비: ['needle', 'mint'],
      임신: ['baby', 'peach'],
      출생: ['baby', 'butter'],
      영아: ['baby', 'butter'],
      신생아: ['baby', 'mint'],
      아동: ['family', 'sky'],
      출산: ['care', 'peach'],
      돌봄: ['care', 'peach'],
      보육: ['blocks', 'butter'],
      교육: ['education', 'butter'],
      현금: ['cash', 'peach'],
      바우처: ['voucher', 'mint'],
      의료비: ['receipt', 'peach'],
      건강: ['medical', 'mint'],
      '일·가정 양립': ['briefcase', 'lavender'],
      근로: ['briefcase', 'lavender'],
      휴가: ['briefcase', 'lavender'],
      휴직: ['briefcase', 'sky'],
      단축근무: ['briefcase', 'sky'],
      지자체: ['house', 'sky'],
      다자녀: ['family', 'mint'],
      감면: ['discount', 'lavender'],
      맞벌이: ['briefcase', 'sky']
    },
    defaultLook: ['voucher', 'mint'],

    reporting: {
      storageHint: '제보는 이 기기에만 저장되며 분기 검수 때 반영됩니다.'
    }
  };

  return { META: META };
});
