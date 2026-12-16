/**
 * 늘품보물 — 앱 메타데이터 (늘품 시리즈 1번 · 장애아동·발달지원)
 * 분기(3개월)마다 이 파일의 기준 분기·검수일·다음 검수 예정일을 먼저 갱신합니다.
 * 로딩 방식: 브라우저(file:// 포함)는 window.NEULPUM_BOMUL, Node(테스트)는 module.exports.
 */
(function (root, factory) {
  var data = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = data;
  }
  if (root) {
    root.NEULPUM_BOMUL = root.NEULPUM_BOMUL || {};
    Object.keys(data).forEach(function (key) {
      root.NEULPUM_BOMUL[key] = data[key];
    });
  }
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null, function () {
  'use strict';

  var META = {
    appName: '늘품보물',
    wordmark: '늘품 · 보물',
    seriesName: '늘품 시리즈',
    seriesNo: 1,
    tagline: '우리 가족의 소중한 보물을 위한 지원',
    description: '발달장애 아이를 키우는 가족이 지금 받을 수 있는 지원을, 시기별로 다정하게 안내합니다.',
    dataVersion: '2026.4.0',
    // ↓ 3개월마다 이 세 값을 먼저 바꿉니다.
    currentQuarter: '2026 Q4',
    currentQuarterLabel: '2026년 4분기',
    lastReviewedAt: '2026-12-15',
    nextReviewAt: '2027-03-15',
    reviewCycleMonths: 3,
    defaultAge: null,
    stages: [
      { id: 'stage1', label: '영유아', sub: '만 0~2세', min: 0, max: 2 },
      { id: 'stage2', label: '취학전', sub: '만 3~5세', min: 3, max: 5 },
      { id: 'stage3', label: '초등', sub: '만 6~12세', min: 6, max: 12 },
      { id: 'stage4', label: '중고등', sub: '만 13~18세', min: 13, max: 18 }
    ],
    // 아이 나이에 따라 자동으로 띄우는 전환 포인트
    ageTransitions: [
      {
        age: 6,
        label: '만 6세',
        title: '활동지원·방과후활동 시작, 초등 입학 준비',
        detail:
          '장애인 활동지원(만 6세 이상)과 청소년 발달장애인 방과후활동서비스 신청 자격이 생깁니다. 같은 해 가을에는 초등 특수교육대상자 선정·배치 접수를 챙기세요.',
        policyIds: ['activity_support', 'afterschool_activity', 'special_edu_placement']
      },
      {
        age: 9,
        label: '만 9세',
        title: '미등록 조기개입 지원 종료',
        detail:
          '장애 등록 없이 받아 온 발달재활서비스·부모상담지원은 아이가 만 9세가 되는 달까지입니다. 등록 여부를 그 전에 정해야 다음 지원이 끊기지 않습니다.',
        policyIds: ['dev_rehab', 'parent_counseling']
      },
      {
        age: 12,
        label: '만 12세',
        title: '아동 바우처·어린이집 방과후보육료 마지막 구간',
        detail:
          '언어발달지원은 만 12세 미만, 장애아 방과후 보육료는 만 12세 이하까지입니다. 중학교 진학과 함께 학교(특수교육 관련서비스) 중심으로 지원이 옮겨갑니다.',
        policyIds: ['lang_dev', 'afterschool_childcare', 'special_edu_services']
      },
      {
        age: 18,
        label: '만 18세',
        title: '성인 전환 신청 (놓치면 공백)',
        detail:
          '장애아동수당·청소년 방과후활동은 만 18세에 끝납니다. 장애인연금·장애수당, 성인 주간활동서비스로 갈아타는 신청을 미리 하세요. 재학 중이면 재학증명서로 만 20세까지 연장할 수 있습니다.',
        policyIds: ['adult_transition', 'child_allowance', 'afterschool_activity']
      },
      {
        age: 19,
        label: '만 19세',
        title: '공공후견 신청 가능',
        detail:
          '혼자 결정하기 어려운 일(금융·계약·진료)을 도와줄 공공후견을 신청할 수 있습니다. 법원 결정까지 6개월 이상 걸리므로 성인 초기에 여유를 두고 상담하세요.',
        policyIds: ['public_guardianship']
      }
    ],
    welfareRegions: [
      { id: 'national', label: '전국 공통', short: '전국 공통' },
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
      { id: 'jeju', label: '제주', short: '제주' },
      { id: 'other', label: '기타 시·군·구', short: '기타 지역' }
    ],
    eduRegions: [
      { id: 'national_edu', label: '전국 공통', short: '전국 공통' },
      { id: 'dongjak_gwanak', label: '서울 동작·관악 (동작관악교육지원청)', short: '동작관악' },
      { id: 'gangnam_seocho', label: '서울 강남·서초 (강남서초교육지원청)', short: '강남서초' },
      { id: 'seoul_edu', label: '서울 (그 외 교육지원청)', short: '서울' },
      { id: 'busan_edu', label: '부산', short: '부산' },
      { id: 'daegu_edu', label: '대구', short: '대구' },
      { id: 'incheon_edu', label: '인천', short: '인천' },
      { id: 'daejeon_edu', label: '대전', short: '대전' },
      { id: 'ulsan_edu', label: '울산', short: '울산' },
      { id: 'sejong_edu', label: '세종', short: '세종' },
      { id: 'suwon', label: '경기 수원 (수원교육지원청)', short: '수원' },
      { id: 'gyeonggi_edu', label: '경기 (그 외 교육지원청)', short: '경기' },
      { id: 'gangwon_edu', label: '강원', short: '강원' },
      { id: 'chungbuk_edu', label: '충북', short: '충북' },
      { id: 'chungnam_edu', label: '충남', short: '충남' },
      { id: 'jeonbuk_edu', label: '전북', short: '전북' },
      { id: 'gwangju_jeonnam_edu', label: '전남광주통합특별시교육청', short: '전남광주' },
      { id: 'gyeongbuk_edu', label: '경북', short: '경북' },
      { id: 'gyeongnam_edu', label: '경남', short: '경남' },
      { id: 'jeju_edu', label: '제주', short: '제주' },
      { id: 'other_edu', label: '기타 시도교육청', short: '기타' }
    ],
    incomeLevels: [
      { id: 'basic', label: '기초수급·차상위' },
      { id: 'median120', label: '기준중위 120% 이하' },
      { id: 'median180', label: '기준중위 180% 이하' },
      { id: 'none', label: '소득 무관' }
    ],
    // 2026년 기준중위소득 (보건복지부 고시) — 소득 구간을 가늠할 때 참고
    medianIncome2026: {
      year: 2026,
      households: { 1: 2564238, 2: 4199292, 3: 5359036, 4: 6494738, 5: 7556719, 6: 8555952 }
    },
    // 히어로 카드의 "현금·바우처 월 최대" 합계에 넣는 항목.
    // 각 정책 benefit 문구의 '월 기준 최대 금액'만 담았습니다(소득 구간·선정 결과에 따라 달라짐).
    monthlyCashWon: {
      dev_rehab: 260000,
      child_allowance: 220000,
      parent_counseling: 160000
    },
    // 상단 D-day 스트립에 쓰는 마감 일정 (연도 없는 항목은 매년 반복)
    deadlines: [
      { monthDay: '12-20', label: '초1 입학준비금 포인트 사용 마감', policyId: 'school_entry_fund' },
      { monthDay: '12-31', label: '올해 남은 바우처·포인트 연말 소멸 전 사용', policyId: 'dev_rehab' },
      { monthDay: '02-28', label: '지자체 발달재활 신규 모집 마감', policyId: 'dev_rehab' }
    ],
    contacts: [
      { name: '보건복지상담센터', phone: '129', note: '복지 서비스 전반 상담' },
      { name: '중앙·지역발달장애인지원센터', phone: '1800-5921', note: '긴급돌봄·부모교육·공공후견' },
      { name: '한국장애인개발원 (중앙센터 운영)', phone: '02-3433-0600', note: '양육지원·부모상담 등 사업 문의 (대표번호)' },
      { name: '지역보조기기센터', phone: '1670-5529', note: '보조기기 품목·지원 상담' },
      { name: '아이사랑 헬프데스크', phone: '1566-3232', note: '특수교육대상자 선정·배치·보육료 전국 안내' },
      { name: '서울발달장애인지원센터 (서울)', phone: '02-2135-3635', note: '서울 지역 부모교육·상담' },
      { name: '다산콜센터 (서울)', phone: '120', note: '서울시 정책·신변처리용품 문의' },
      { name: '서울교육콜센터 (서울)', phone: '02-1396', note: '서울 입학준비금·특수교육 문의' }
    ],
    // 선택한 시·도에 맞춰 안내 탭 연락처 맨 위에 함께 보여 주는 지역 발달장애인지원센터
    regionCenters: {
      seoul_dongjak: [{ name: '발달장애인지원센터 서울지역센터', phone: '02-2135-3635', note: '서울 지역 부모교육·상담·공공후견' }],
      seoul_gwanak: [{ name: '발달장애인지원센터 서울지역센터', phone: '02-2135-3635', note: '서울 지역 부모교육·상담·공공후견' }],
      seoul_seocho: [{ name: '발달장애인지원센터 서울지역센터', phone: '02-2135-3635', note: '서울 지역 부모교육·상담·공공후견' }],
      seoul_other: [{ name: '발달장애인지원센터 서울지역센터', phone: '02-2135-3635', note: '서울 지역 부모교육·상담·공공후견' }],
      busan: [{ name: '발달장애인지원센터 부산지역센터', phone: '051-714-7360', note: '부산 지역 부모교육·상담·공공후견' }],
      daegu: [{ name: '발달장애인지원센터 대구지역센터', phone: '053-719-0340', note: '대구 지역 부모교육·상담·공공후견' }],
      incheon: [{ name: '발달장애인지원센터 인천지역센터', phone: '032-715-4363', note: '인천 지역 부모교육·상담·공공후견' }],
      daejeon: [{ name: '발달장애인지원센터 대전지역센터', phone: '042-719-1085', note: '대전 지역 부모교육·상담·공공후견' }],
      ulsan: [{ name: '발달장애인지원센터 울산지역센터', phone: '052-710-3154', note: '울산 지역 부모교육·상담·공공후견' }],
      sejong: [{ name: '발달장애인지원센터 세종지역센터', phone: '044-414-9176', note: '세종 지역 부모교육·상담·공공후견' }],
      gyeonggi_suwon: [{ name: '발달장애인지원센터 경기지역센터', phone: '031-548-1393', note: '경기 지역 부모교육·상담·공공후견' }],
      gyeonggi_other: [{ name: '발달장애인지원센터 경기지역센터', phone: '031-548-1393', note: '경기 지역 부모교육·상담·공공후견' }],
      gangwon: [{ name: '발달장애인지원센터 강원지역센터', phone: '033-817-2357', note: '강원 지역 부모교육·상담·공공후견' }],
      chungbuk: [{ name: '발달장애인지원센터 충북지역센터', phone: '043-716-2160', note: '충북 지역 부모교육·상담·공공후견' }],
      chungnam: [{ name: '발달장애인지원센터 충남지역센터', phone: '041-415-1215', note: '충남 지역 부모교육·상담·공공후견' }],
      jeonbuk: [{ name: '발달장애인지원센터 전북지역센터', phone: '063-714-2610', note: '전북 지역 부모교육·상담·공공후견' }],
      gwangju_jeonnam: [
        { name: '발달장애인지원센터 광주지역센터', phone: '062-714-3352', note: '광주 지역 부모교육·상담·공공후견' },
        { name: '발달장애인지원센터 전남지역센터', phone: '061-802-1062', note: '전남 지역 부모교육·상담·공공후견' }
      ],
      gyeongbuk: [{ name: '발달장애인지원센터 경북지역센터', phone: '054-805-7310', note: '경북 지역 부모교육·상담·공공후견' }],
      gyeongnam: [{ name: '발달장애인지원센터 경남지역센터', phone: '055-716-2390', note: '경남 지역 부모교육·상담·공공후견' }],
      jeju: [{ name: '발달장애인지원센터 제주지역센터', phone: '064-803-3714', note: '제주 지역 부모교육·상담·공공후견' }]
    },
    reporting: {
      storageHint: '제보는 이 기기에만 저장되며 분기 검수 때 반영됩니다.'
    }
  };

  return { META: META };
});
