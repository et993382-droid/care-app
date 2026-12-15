/**
 * 사장님케어 — 앱 메타데이터
 * 분기(3개월)마다 이 파일의 기준 분기·검수일·다음 검수 예정일을 먼저 갱신합니다.
 * 로딩 방식: 브라우저(file:// 포함)는 window.SAJANGNIM, Node(테스트)는 module.exports.
 */
(function (root, factory) {
  var data = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = data;
  }
  if (root) {
    root.SAJANGNIM = root.SAJANGNIM || {};
    Object.keys(data).forEach(function (key) {
      root.SAJANGNIM[key] = data[key];
    });
  }
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null, function () {
  'use strict';

  var META = {
    appName: '사장님케어',
    tagline: '소상공인 · 자영업자 · 폐업재기 정책 길잡이',
    dataVersion: '2026.4.0',
    // ↓ 3개월마다 이 세 값을 먼저 바꿉니다.
    currentQuarter: '2026 Q4',
    currentQuarterLabel: '2026년 4분기',
    lastReviewedAt: '2026-12-15',
    nextReviewAt: '2027-03-15',
    reviewCycleMonths: 3,

    /**
     * 사장님 단계. 정책 카드의 stages 배열에 이 id가 들어 있으면 그 단계 로드맵에 나옵니다.
     * 한 정책이 여러 단계에 걸치는 경우가 많아 배열로 둡니다.
     */
    stages: [
      {
        id: 'pre',
        label: '예비창업',
        sub: '사업자등록 전',
        desc: '가게를 열기 전, 사업자등록 없이 신청할 수 있는 것부터 모았습니다.'
      },
      {
        id: 'run',
        label: '영업중',
        sub: '정상 영업 중',
        desc: '지금 굴러가는 가게의 고정비·세금·자금·디지털 전환을 챙깁니다.'
      },
      {
        id: 'crisis',
        label: '경영위기',
        sub: '매출 감소·연체',
        desc: '매출이 줄고 상환이 버거울 때 순서대로 쓸 수 있는 제도입니다.'
      },
      {
        id: 'close',
        label: '폐업·재기',
        sub: '폐업 준비·재창업',
        desc: '문을 닫기 전에 챙겨야 할 돈과, 닫은 뒤 다시 시작하는 길입니다.'
      }
    ],

    /** 업력 구간. 정책의 tenureMin/tenureMax(년)와 겹치는지로 거릅니다. */
    tenureBands: [
      { id: 'lt1', label: '1년 미만', minYears: 0, maxYears: 1 },
      { id: 'y1to3', label: '1~3년', minYears: 1, maxYears: 3 },
      { id: 'y3to5', label: '3~5년', minYears: 3, maxYears: 5 },
      { id: 'y5to7', label: '5~7년', minYears: 5, maxYears: 7 },
      { id: 'y7to10', label: '7~10년', minYears: 7, maxYears: 10 },
      { id: 'gte10', label: '10년 이상', minYears: 10, maxYears: 99 }
    ],

    /**
     * 연매출 구간(2025년 귀속 기준). 정책의 revenueMax(원)와 비교합니다.
     * 소상공인 매출 기준은 업종마다 달라(제조 120억 ~ 숙박·음식 30억) 여기서는 신청 가능 여부만 가릅니다.
     */
    revenueBands: [
      { id: 'lt1040', label: '1억 400만 원 미만', max: 104000000, short: '1억 400만↓' },
      { id: 'lt3eok', label: '3억 원 미만', max: 300000000, short: '3억↓' },
      { id: 'lt10eok', label: '10억 원 미만', max: 1000000000, short: '10억↓' },
      { id: 'lt30eok', label: '30억 원 미만', max: 3000000000, short: '30억↓' },
      { id: 'gte30eok', label: '30억 원 이상', max: null, short: '30억↑' }
    ],

    /** 카드 목록 위 분야 필터. match 배열의 값이 정책 categories에 있으면 표시합니다. */
    categoryFilters: [
      { id: 'all', label: '전체', match: [] },
      { id: 'money', label: '자금', match: ['자금', '운전자금', '보증'] },
      { id: 'cost', label: '고정비', match: ['고정비', '현금성', '시설'] },
      { id: 'tax', label: '세제·보험', match: ['세제', '사회보험', '실업급여', '채무조정'] },
      { id: 'close', label: '폐업·재기', match: ['폐업', '재기', '재창업', '재취업', '자산형성'] },
      { id: 'grow', label: '디지털·교육', match: ['디지털', '교육', '컨설팅', '창업'] }
    ],

    employeesOptions: [
      { id: 'solo', label: '1인 사장님(직원 없음)' },
      { id: 'with', label: '직원 있음' }
    ],

    /**
     * 지역은 서울 / 경기·인천 / 비수도권 세 갈래로 묶어 안내합니다.
     * 정책자금 금리 우대(비수도권 0.2%p)와 지자체 이차보전·보증 창구가 이 갈래를 따릅니다.
     */
    regions: [
      { id: 'seoul', label: '서울', group: 'seoul' },
      { id: 'busan', label: '부산', group: 'noncap' },
      { id: 'daegu', label: '대구', group: 'noncap' },
      { id: 'incheon', label: '인천', group: 'gyeonggi' },
      { id: 'gwangju', label: '광주', group: 'noncap' },
      { id: 'daejeon', label: '대전', group: 'noncap' },
      { id: 'ulsan', label: '울산', group: 'noncap' },
      { id: 'sejong', label: '세종', group: 'noncap' },
      { id: 'gyeonggi', label: '경기', group: 'gyeonggi' },
      { id: 'gangwon', label: '강원', group: 'noncap' },
      { id: 'chungbuk', label: '충북', group: 'noncap' },
      { id: 'chungnam', label: '충남', group: 'noncap' },
      { id: 'jeonbuk', label: '전북', group: 'noncap' },
      { id: 'jeonnam', label: '전남', group: 'noncap' },
      { id: 'gyeongbuk', label: '경북', group: 'noncap' },
      { id: 'gyeongnam', label: '경남', group: 'noncap' },
      { id: 'jeju', label: '제주', group: 'noncap' }
    ],

    regionGroups: [
      { id: 'seoul', label: '서울' },
      { id: 'gyeonggi', label: '경기·인천' },
      { id: 'noncap', label: '비수도권' }
    ],

    /**
     * 놓치면 되돌릴 수 없는 신청 창.
     *  - kind 'date'   : 고정 날짜(YYYY-MM-DD). 지나면 '지남'.
     *  - kind 'annual' : 매년 같은 월·일. 주말·공휴일이면 다음 평일로 밀어 계산(2026년 기한 보정과 같은 규칙).
     *  - kind 'watch'  : 날짜가 아직 공고되지 않은 사업. D-day 없이 '공고 대기'로 보여 줍니다.
     *  - estimate: true 이면 전년 일정을 근거로 한 예상치임을 화면에 표시합니다.
     */
    deadlines: [
      {
        id: 'dl_voucher_apply',
        kind: 'date',
        date: '2026-12-31',
        stages: ['run', 'crisis'],
        title: '경영안정 바우처 신청 마감 (12월 31일 18시)',
        detail:
          '2026년 12월 14일 수정공고로 마감이 12월 18일에서 12월 31일 18시로 늘었습니다. 집행률이 96%를 넘어 예산이 떨어지면 그 전에 닫힙니다.',
        policyIds: ['voucher']
      },
      {
        id: 'dl_newstart_apply',
        kind: 'date',
        date: '2026-12-31',
        stages: ['crisis', 'close'],
        title: '새출발기금 신청 기한 (2026년 12월 31일)',
        detail:
          '공고상 신청 기한은 2022년 10월 4일~2026년 12월 31일입니다. 신청하면 다음 날부터 추심이 멈추므로, 연체가 3개월을 넘기기 전에 상담을 시작하는 편이 좋습니다.',
        policyIds: ['newstart']
      },
      {
        id: 'dl_refinance_cert',
        kind: 'date',
        date: '2026-12-23',
        stages: ['crisis'],
        title: '2026년분 대환대출 확인서 효력 마감 (12월 23일)',
        detail:
          '지원대상 확인서를 받아 두고 은행에 가지 않으면 효력이 끝나 다시 신청해야 합니다. 확인서가 있어도 대출이 보장되지는 않습니다.',
        policyIds: ['refinance']
      },
      {
        id: 'dl_voucher_use',
        kind: 'date',
        date: '2027-02-26',
        stages: ['run', 'crisis'],
        title: '경영안정 바우처 사용 기한 (2027년 2월 26일)',
        detail:
          '기한이 지나면 남은 잔액은 이월 없이 국고로 환수됩니다. 전기요금·4대 보험료 자동이체 카드를 등록 카드로 바꿔 두면 자연스럽게 소진됩니다.',
        policyIds: ['voucher']
      },
      {
        id: 'dl_loan_2027',
        kind: 'annual',
        month: 1,
        day: 5,
        estimate: true,
        stages: ['run', 'crisis'],
        title: '2027년 소상공인 정책자금 접수 개시 (1월 5일 대리대출)',
        detail:
          '2026년에도 대리대출은 1월 5일, 직접대출은 1월 12일에 접수를 열었습니다. 예산 소진형이라 첫날 마감되는 자금이 많으니 서류를 미리 떼어 두세요.',
        policyIds: ['policy_loan_general', 'policy_loan_growth', 'rechallenge']
      },
      {
        id: 'dl_hope_2027',
        kind: 'watch',
        stages: ['close'],
        title: '2027년 희망리턴패키지 공고 대기 (보통 1월)',
        detail:
          '2026년에는 사업정리컨설팅이 1월 19일, 점포철거비가 1월 28일에 열렸고 10월 21일 마감됐습니다. 폐업을 앞두고 있다면 새 공고가 나오는 즉시 1차 신청서를 내야 철거비를 받을 수 있습니다.',
        policyIds: ['oneshot_close']
      },
      {
        id: 'dl_startup_2027',
        kind: 'annual',
        month: 2,
        day: 1,
        estimate: true,
        stages: ['pre'],
        title: '혁신 소상공인 창업지원 접수(1~2월)',
        detail:
          '2026년에는 1월 공고 후 1~2월 접수, 2~3월 선정, 4월 교육, 6~12월 사업화 지원 순으로 진행됐습니다. 사업계획서는 공고 전에 미리 써 두는 편이 안전합니다.',
        policyIds: ['startup_support']
      },
      {
        id: 'dl_smart_2027',
        kind: 'annual',
        month: 3,
        day: 13,
        estimate: true,
        stages: ['run'],
        title: '스마트상점 1차 모집 (보통 3월 중순)',
        detail:
          '2026년 1차는 3월 13일~4월 1일, 2차는 8월 26일~9월 30일에 접수했습니다. 대표자 본인 신청만 인정되고 대행업체를 통하면 탈락합니다.',
        policyIds: ['digital_store']
      },
      {
        id: 'dl_consulting',
        kind: 'watch',
        stages: ['run', 'crisis'],
        title: '찾아가는 1:1 경영컨설팅 — 예산 소진 시까지',
        detail:
          '2026년 7월 1일부터 상시 접수로 열렸고 1,100건 규모입니다. 자부담 무료 조건(간이과세자·연매출 1억 400만 원 미만)에 해당하면 비용 없이 최대 5일 컨설팅을 받습니다.',
        policyIds: ['consulting']
      }
    ],

    /**
     * 세무 일정. 매년 반복되는 신고·납부 기한이라 오늘 날짜에서 다음 회차를 계산합니다.
     * 주말·공휴일이면 다음 평일로 미루는 국세기본법 제5조 규칙을 그대로 적용합니다.
     */
    taxCalendar: [
      {
        id: 'tax_vat_2',
        month: 1,
        day: 25,
        label: '부가가치세 2기 확정신고',
        detail: '직전 해 7~12월분. 개인 일반과세자는 1월, 간이과세자는 1월에 한 번 신고합니다.',
        stages: ['run', 'crisis'],
        policyIds: []
      },
      {
        id: 'tax_duty_free',
        month: 2,
        day: 10,
        label: '면세사업자 사업장현황신고',
        detail: '부가세 면세 사업(학원·의료·숙박 일부 등)만 하는 경우 대상입니다.',
        stages: ['run'],
        policyIds: []
      },
      {
        id: 'tax_withholding',
        month: 3,
        day: 10,
        label: '근로·사업소득 지급명세서 · 연말정산 환급신청',
        detail: '직원에게 급여를 준 사업자는 지급명세서를, 직원 본인은 환급 신청을 이때 합니다.',
        stages: ['run'],
        policyIds: ['durunuri']
      },
      {
        id: 'tax_vat_1_pre',
        month: 4,
        day: 25,
        label: '부가가치세 1기 예정고지 납부',
        detail: '개인 일반과세자는 직전 세액의 50%를 고지받습니다. 50만 원 미만이면 고지되지 않습니다.',
        stages: ['run', 'crisis'],
        policyIds: []
      },
      {
        id: 'tax_eitc',
        month: 5,
        day: 1,
        label: '근로·자녀장려금 정기신청 시작 (5월 1일~6월 1일)',
        detail: '사업소득자는 정기신청만 가능합니다. 6월 2일 이후 기한 후 신청은 95%만 지급됩니다.',
        stages: ['run', 'crisis', 'close'],
        policyIds: ['eitc']
      },
      {
        id: 'tax_income',
        month: 5,
        day: 31,
        label: '종합소득세 확정신고',
        detail: '성실신고확인 대상자는 6월 30일까지입니다. 2026년에는 5월 31일이 일요일이라 6월 1일이 기한이었습니다.',
        stages: ['run', 'crisis', 'close'],
        policyIds: []
      },
      {
        id: 'tax_vat_1',
        month: 7,
        day: 25,
        label: '부가가치세 1기 확정신고',
        detail: '1~6월분. 2026년에는 7월 25일이 토요일이라 7월 27일이 기한이었습니다.',
        stages: ['run', 'crisis'],
        policyIds: []
      },
      {
        id: 'tax_vat_2_pre',
        month: 10,
        day: 25,
        label: '부가가치세 2기 예정고지 납부',
        detail: '7~9월 실적의 절반을 미리 냅니다. 고지서가 없으면 낼 필요가 없습니다.',
        stages: ['run', 'crisis'],
        policyIds: []
      },
      {
        id: 'tax_prepay',
        month: 11,
        day: 30,
        label: '종합소득세 중간예납',
        detail: '1~6월 소득 기준으로 미리 냅니다. 직전 연도 납부세액이 기준입니다.',
        stages: ['run', 'crisis', 'close'],
        policyIds: []
      },
      {
        id: 'tax_withholding_half',
        month: 12,
        day: 31,
        label: '원천세 반기별 납부 신청 (다음 해 상반기분)',
        detail: '매월 10일 신고가 부담스러우면 반기납 승인을 신청합니다. 승인 전에는 매월 신고입니다.',
        stages: ['run'],
        policyIds: []
      }
    ],

    contacts: [
      { name: '소상공인 통합콜센터', phone: '1533-0100', note: '정책자금·재기지원·희망리턴패키지(4번)' },
      { name: '중소기업 통합콜센터', phone: '1357', note: '소상공인 지원사업 전반' },
      { name: '경영안정 바우처 전용', phone: '1533-0600', note: '바우처 신청·사용처' },
      { name: '근로복지공단', phone: '1588-0075', note: '자영업자 고용보험 가입·두루누리' },
      { name: '국민연금공단', phone: '1355', note: '두루누리 국민연금 보험료 지원' },
      { name: '장려금 상담센터', phone: '1566-3636', note: '근로·자녀장려금 신청 대리·상담' },
      { name: '새출발기금 콜센터', phone: '1660-1378', note: '채무조정·원금감면' },
      { name: '신용보증재단중앙회', phone: '1588-7365', note: '지역신보 보증 상담' },
      { name: '국세청', phone: '126', note: '부가세·종소세·폐업신고' },
      { name: '스마트상점 전문기관', phone: '1600-6185', note: '스마트상점 기술보급' },
      { name: '찾아가는 1:1 교육', phone: '02-835-1366', note: '경영애로 개선 컨설팅' },
      { name: '대한법률구조공단', phone: '132', note: '소상공인 무료법률구조' }
    ],

    reporting: {
      storageHint: '제보는 이 기기에만 저장되며 분기 검수 때 반영됩니다.'
    }
  };

  return { META: META };
});
