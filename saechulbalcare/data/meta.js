/**
 * 새출발케어 — 앱 메타데이터
 * 분기(3개월)마다 이 파일의 기준 분기·검수일·다음 검수 예정일을 먼저 갱신합니다.
 * 로딩 방식: 브라우저(file:// 포함)는 window.SAECHULBAL, Node(테스트)는 module.exports.
 */
(function (root, factory) {
  var data = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = data;
  }
  if (root) {
    root.SAECHULBAL = root.SAECHULBAL || {};
    Object.keys(data).forEach(function (key) {
      root.SAECHULBAL[key] = data[key];
    });
  }
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null, function () {
  'use strict';

  var META = {
    appName: '새출발케어',
    tagline: '자립준비청년 · 은퇴전환 5060 정책 길잡이',
    dataVersion: '2026.4.0',
    // ↓ 3개월마다 이 세 값을 먼저 바꿉니다.
    currentQuarter: '2026 Q4',
    currentQuarterLabel: '2026년 4분기',
    lastReviewedAt: '2026-12-15',
    nextReviewAt: '2027-03-15',
    reviewCycleMonths: 3,

    /**
     * 두 트랙. 정책 카드의 track 값은 'youth' | 'senior' | 'both'.
     * 'both'인 정책은 두 트랙 로드맵에 모두 나오고, 트랙별 문구를 따로 씁니다.
     */
    tracks: [
      {
        id: 'youth',
        label: '자립준비청년',
        sub: '보호종료 5년 이내',
        desc: '아동복지시설·가정위탁 보호가 끝난 뒤 5년 동안 쓸 수 있는 지원을 모았습니다.'
      },
      {
        id: 'senior',
        label: '은퇴전환 5060',
        sub: '퇴직 전후 5년',
        desc: '퇴직 직후의 소득·건강보험·연금과 재취업 지원을 순서대로 정리했습니다.'
      }
    ],

    /** 자립준비청년: 보호종료 후 경과 연차 */
    youthPhases: [
      { id: 'y0', label: '1년차', sub: '0~11개월', min: 0, max: 11 },
      { id: 'y1', label: '2~3년차', sub: '12~35개월', min: 12, max: 35 },
      { id: 'y2', label: '4~5년차', sub: '36~60개월', min: 36, max: 60 },
      { id: 'y3', label: '5년+', sub: '61개월~', min: 61, max: 600 }
    ],

    /** 은퇴전환 5060: 퇴직 후 경과 기간 */
    seniorPhases: [
      { id: 's0', label: '퇴직 전', sub: '재직 중', min: -1, max: -1 },
      { id: 's1', label: '1년차', sub: '0~11개월', min: 0, max: 11 },
      { id: 's2', label: '2~3년차', sub: '12~35개월', min: 12, max: 35 },
      { id: 's3', label: '4년차 이후', sub: '36개월~', min: 36, max: 600 }
    ],

    /**
     * 자립정착금은 지자체 사업이라 거주 시·도로 금액이 갈립니다.
     * settleFund: 2026년 자립정보북(2026년 1월 지자체 조사) 기준 1인당 지급액.
     * seoulOnly: true 인 정책(서울시50플러스 등)은 서울 선택 시에만 로드맵에 노출합니다.
     */
    regions: [
      { id: 'seoul', label: '서울', settleFund: 20000000 },
      { id: 'busan', label: '부산', settleFund: 15000000 },
      { id: 'daegu', label: '대구', settleFund: 10000000 },
      { id: 'incheon', label: '인천', settleFund: 10000000 },
      { id: 'gwangju', label: '광주', settleFund: 10000000 },
      { id: 'daejeon', label: '대전', settleFund: 15000000 },
      { id: 'ulsan', label: '울산', settleFund: 10000000 },
      { id: 'sejong', label: '세종', settleFund: 10000000 },
      { id: 'gyeonggi', label: '경기', settleFund: 15000000 },
      { id: 'gangwon', label: '강원', settleFund: 10000000 },
      { id: 'chungbuk', label: '충북', settleFund: 10000000 },
      { id: 'chungnam', label: '충남', settleFund: 10000000 },
      { id: 'jeonbuk', label: '전북', settleFund: 10000000 },
      { id: 'jeonnam', label: '전남', settleFund: 10000000 },
      { id: 'gyeongbuk', label: '경북', settleFund: 10000000 },
      { id: 'gyeongnam', label: '경남', settleFund: 15000000 },
      { id: 'jeju', label: '제주', settleFund: 15000000 }
    ],

    incomeLevels: [
      { id: 'basic', label: '기초수급·차상위' },
      { id: 'median60', label: '기준중위 60% 이하' },
      { id: 'median100', label: '기준중위 100% 이하' },
      { id: 'median200', label: '기준중위 200% 이하' },
      { id: 'over', label: '그 이상·소득 무관' }
    ],

    /**
     * 골든타임 — 놓치면 되돌릴 수 없는 기한.
     * anchor: 'exit'(보호종료) | 'retire'(퇴직) | 'age60' | 'age65'
     * limit: anchor에서 남은 개월 수. unit:'month'면 개월 단위로 셉니다.
     */
    goldenTimes: [
      {
        id: 'g_allowance',
        track: 'youth',
        anchor: 'exit',
        limit: 60,
        title: '자립수당 최대 60회차',
        detail:
          '자립수당은 보호종료일이 속한 달부터 60회차까지만 나옵니다. 신청한 달부터 지급되고 지나간 달은 소급되지 않으니, 한 달 늦으면 50만 원이 그대로 사라집니다.',
        policyIds: ['self_reliance_allowance']
      },
      {
        id: 'g_settlement',
        track: 'youth',
        anchor: 'exit',
        limit: 60,
        title: '자립정착금은 보호종료 당해연도가 원칙',
        detail:
          '자립정착금은 보호가 끝난 해에 지급하는 것이 원칙이고, 못 받았으면 보호종료일부터 5년 안에 그해 기준금액으로 신청할 수 있습니다. 5년이 지나면 지급 근거가 사라집니다.',
        policyIds: ['settlement_fund']
      },
      {
        id: 'g_housing',
        track: 'youth',
        anchor: 'exit',
        limit: 60,
        title: 'LH 자립준비청년 주거 5년 창',
        detail:
          '전세임대·매입임대 우선공급은 퇴소(보호종료) 5년 이내 무주택자만 신청할 수 있습니다. 수시모집이라 물량이 차면 조기 마감되므로 자격이 있을 때 신청해 두는 편이 안전합니다.',
        policyIds: ['lh_housing']
      },
      {
        id: 'g_medical',
        track: 'youth',
        anchor: 'exit',
        limit: 60,
        title: '의료비 지원 60개월',
        detail:
          '건강보험 본인부담금 경감은 보호종료 5년 이내에 신청해야 하고, 지원 기간도 결정일부터 60개월입니다. 자립수당 신청 때 함께 넣으면 한 번에 끝납니다.',
        policyIds: ['medical_support']
      },
      {
        id: 'g_unemployment',
        track: 'senior',
        anchor: 'retire',
        limit: 12,
        title: '실업급여는 퇴직 다음 날부터 12개월',
        detail:
          '소정급여일수가 270일이어도 퇴직 다음 날부터 12개월 안에 받아야 합니다. 늦게 신청하면 남은 일수만큼만 나오고, 그 뒤로는 사라집니다.',
        policyIds: ['unemployment']
      },
      {
        id: 'g_nhis',
        track: 'senior',
        anchor: 'retire',
        limit: 4,
        title: '건강보험 임의계속가입 신청기한',
        detail:
          '퇴직 후 지역가입자로 바뀌면 첫 지역보험료 고지서 납부기한에서 2개월이 지나기 전에 신청해야 합니다. 보통 퇴직 2~4개월 사이가 마지막이고, 첫 임의계속보험료를 또 2개월 안에 내지 않으면 자격이 소급 취소됩니다.',
        policyIds: ['nhis_continue']
      },
      {
        id: 'g_irp',
        track: 'senior',
        anchor: 'retire',
        limit: 2,
        title: '퇴직금 IRP 이체 시한',
        detail:
          '퇴직금을 IRP로 옮겨야 퇴직소득세 과세가 미뤄지고 연금으로 받을 때 30~50% 감면을 받습니다. 퇴직금 지급일로부터 14일 안에 이체 계좌를 정해야 하므로 퇴직 직후가 갈림길입니다.',
        policyIds: ['irp_tax']
      },
      {
        id: 'g_nps60',
        track: 'senior',
        anchor: 'age60',
        limit: 0,
        title: '60세 — 국민연금 임의계속가입·조기수령 갈림길',
        detail:
          '60세가 되면 의무가입은 끝나고, 65세까지 임의계속가입으로 더 낼 수 있습니다. 같은 시기에 조기노령연금(최대 30% 감액, 평생)도 선택할 수 있으니 반환일시금을 받기 전에 순서를 정하세요.',
        policyIds: ['nps_voluntary', 'nps_timing']
      },
      {
        id: 'g_basic',
        track: 'senior',
        anchor: 'age65',
        limit: 0,
        title: '65세 — 기초연금은 생일 한 달 전부터 신청',
        detail:
          '기초연금은 만 65세 생일이 속한 달의 한 달 전부터 신청할 수 있습니다. 늦게 신청하면 그 전 달은 소급되지 않으므로, 65세가 되는 해에는 미리 소득인정액을 확인해 두세요.',
        policyIds: ['basic_pension']
      }
    ],

    // 2026년 기준중위소득 (보건복지부 고시) — 소득 구간을 가늠할 때 참고
    medianIncome2026: {
      year: 2026,
      households: { 1: 2564238, 2: 4199292, 3: 5359036, 4: 6494738, 5: 7556719, 6: 8555952 }
    },

    contacts: [
      { name: '보건복지상담센터', phone: '129', note: '자립수당·의료비·기초연금 상담' },
      { name: '국가아동권리보장원 자립지원부', phone: '1670-1834', note: '자립정보ON·디딤씨앗·자립정착금' },
      { name: '자립준비청년 사이버교육센터', phone: '1670-1834', note: '자립수당 신청용 온라인 교육' },
      { name: '국민연금공단', phone: '1355', note: '예상연금·임의계속가입·조기/연기' },
      { name: '국민건강보험공단', phone: '1577-1000', note: '임의계속가입·지역보험료' },
      { name: '고용노동부 고객상담센터', phone: '1350', note: '실업급여·내일배움카드·국민취업지원제도' },
      { name: '서울시 다산콜센터', phone: '120', note: '서울 50플러스·가치동행일자리' },
      { name: '한국주택금융공사', phone: '1688-8114', note: '주택연금 가입·예상연금' },
      { name: 'LH 콜센터', phone: '1670-0002', note: '유스타트·전세임대·매입임대' },
      { name: '한국장학재단', phone: '1599-2000', note: '국가장학금·학자금대출' }
    ],

    reporting: {
      storageHint: '제보는 이 기기에만 저장되며 분기 검수 때 반영됩니다.'
    }
  };

  return { META: META };
});
