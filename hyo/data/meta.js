/**
 * 늘품효 — 앱 메타데이터 (늘품 시리즈 4번 · 부모님·어르신 돌봄)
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
    appName: '늘품효',
    wordmark: '늘품 · 효',
    brand: '효',
    seriesName: '늘품 시리즈',
    seriesNo: 4,
    tagline: '부모님 돌봄, 놓치지 않게 한눈에',
    description: '장기요양·치매·의료비까지, 부모님을 돌보는 가족이 챙길 지원을 상태별로 안내합니다.',
    storeKey: 'neulpum-hyo:v1',
    dataVersion: '2026.4.0',
    // ↓ 3개월마다 이 세 값을 먼저 바꿉니다.
    currentQuarter: '2026 Q4',
    currentQuarterLabel: '2026년 4분기',
    lastReviewedAt: '2026-12-15',
    nextReviewAt: '2027-03-15',
    reviewCycleMonths: 3,

    stageAllLabel: '상태 전체',
    stages: [
      { id: 'stage1', label: '의심·초기', sub: '등급 신청 전' },
      { id: 'stage2', label: '경증·재가', sub: '3~5등급·인지지원' },
      { id: 'stage3', label: '중증·가족돌봄', sub: '1~2등급' },
      { id: 'stage4', label: '시설·통합돌봄', sub: '요양원·입원' }
    ],

    profileFields: [
      {
        key: 'stage',
        kind: 'select',
        label: '지금 상태',
        hint: '장기요양 등급과 돌봄 형태에 맞춰 고르면 그 단계 지원만 남겨요.'
      },
      {
        key: 'age',
        kind: 'number',
        label: '어르신 만 나이',
        unit: '세',
        min: 55,
        max: 105,
        placeholder: '예: 82',
        inCondition: true,
        inSummary: true,
        hint: '기초연금은 만 65세부터, 치매 검사는 만 60세부터예요.'
      },
      {
        key: 'grade',
        kind: 'select',
        label: '장기요양 등급',
        defaultValue: 'all',
        inCondition: true,
        inSummary: true,
        options: [
          { id: 'all', label: '등급 전체', short: '등급 전체' },
          { id: 'ungraded', label: '등급 신청 전·등급 외', short: '등급 전' },
          { id: 'cognitive', label: '인지지원등급 (경증 치매)', short: '인지지원' },
          { id: 'mild', label: '3~5등급 (재가 중심)', short: '3~5등급' },
          { id: 'severe', label: '1~2등급 (중증)', short: '1~2등급' }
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
          { id: 'basic', label: '기초수급·의료급여 (본인부담 면제)', pct: 40 },
          { id: 'discount', label: '건보료 하위 50% (본인부담 감경)', pct: 120 },
          { id: 'median140', label: '기준중위소득 140% 이하', pct: 140 },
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
      { id: 'basic', label: '기초수급·의료급여', pct: 40 },
      { id: 'discount', label: '건보료 하위 50%', pct: 120 },
      { id: 'median140', label: '기준중위소득 140% 이하', pct: 140 },
      { id: 'general', label: '일반', pct: 999 }
    ],

    // 히어로의 "월 최대" 합계에 넣는 항목 — 매달 들어오는 현금만.
    moneyByPolicy: {
      basic_pension: 349700,
      dementia_med: 30000
    },
    heroNote: '기초연금·치매치료관리비처럼 매달 들어오는 지원을 더한 참고값이에요',
    heroEmptyCondition: '상태와 조건 넣기',
    heroEmptyValue: '조건을 넣어 주세요',
    heroEmptyNote: '등급·나이·소득을 넣으면 받을 수 있는 금액과 지원 수를 계산해요',

    deadlines: [
      { monthDay: '12-31', label: '연말정산 장애인공제·의료비 서류 준비', policyId: 'tax_relief' },
      { monthDay: '01-31', label: '기초연금 소득·재산 확인 신청', policyId: 'basic_pension' },
      { monthDay: '03-31', label: '장기요양 갱신 만료일 확인', policyId: 'ltc_renew' }
    ],

    contacts: [
      { name: '치매상담콜센터', phone: '1899-9988', note: '365일 07~22시 · 치매 상담·가족 심리상담' },
      { name: '국민건강보험공단', phone: '1577-1000', note: '장기요양 인정·갱신·감경·본인부담상한제' },
      { name: '보건복지상담센터', phone: '129', note: '복지 서비스 전반·노인맞춤돌봄' },
      { name: '응급안전안심 중앙모니터링센터', phone: '1566-3232', note: '댁내장비 설치·작동 문의' },
      { name: '경찰청 실종아동찾기센터', phone: '182', note: '지문 사전등록·실종 신고' },
      { name: '국세상담센터', phone: '126', note: '장애인 공제·의료비 세액공제' }
    ],

    // 카테고리(첫 번째 기준) → [아이콘, 틴트]
    catLook: {
      장기요양: ['care', 'peach'],
      신청: ['document', 'butter'],
      갱신: ['document', 'sky'],
      재가: ['house', 'butter'],
      시설: ['house', 'mint'],
      '보호자 휴식': ['care', 'lavender'],
      용품: ['device', 'sky'],
      통합돌봄: ['two_people', 'mint'],
      치매: ['sparkle', 'lavender'],
      현금: ['cash', 'peach'],
      검진: ['medical', 'mint'],
      돌봄: ['care', 'peach'],
      의료: ['medical', 'mint'],
      권리: ['shield', 'sky'],
      노후: ['cane', 'butter'],
      복지: ['living', 'butter'],
      안전: ['shield', 'mint'],
      의료비: ['receipt', 'peach'],
      환급: ['receipt', 'butter'],
      지원: ['voucher', 'mint'],
      세제: ['document', 'lavender'],
      심리: ['counsel', 'lavender'],
      보호자: ['counsel', 'peach']
    },
    defaultLook: ['care', 'peach'],

    reporting: {
      storageHint: '제보는 이 기기에만 저장되며 분기 검수 때 반영됩니다.'
    }
  };

  return { META: META };
});
