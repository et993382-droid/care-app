/**
 * 나라사랑케어 — 앱 메타데이터
 * 분기(3개월)마다 이 파일의 기준 분기·검수일·다음 검수 예정일을 먼저 갱신합니다.
 * 로딩 방식: 브라우저(file:// 포함)는 window.NARASARANG, Node(테스트)는 module.exports.
 */
(function (root, factory) {
  var data = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = data;
  }
  if (root) {
    root.NARASARANG = root.NARASARANG || {};
    Object.keys(data).forEach(function (key) {
      root.NARASARANG[key] = data[key];
    });
  }
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null, function () {
  'use strict';

  var META = {
    appName: '나라사랑케어',
    tagline: '입영·복무·전역·보훈 가족 정책 길잡이',
    dataVersion: '2026.4.0',
    // ↓ 3개월마다 이 세 값을 먼저 바꿉니다.
    currentQuarter: '2026 Q4',
    currentQuarterLabel: '2026년 4분기',
    lastReviewedAt: '2026-12-15',
    nextReviewAt: '2027-03-15',
    reviewCycleMonths: 3,

    /**
     * 내 상태 4구분. 정책 카드의 stages 배열에 이 id가 들어 있으면 그 구분의 로드맵에 나옵니다.
     * 한 정책이 여러 구분에 걸치면(예: 장병내일준비적금 = 입영예정 + 현역) 배열에 둘 다 적습니다.
     */
    types: [
      {
        id: 'enlist',
        label: '입영예정',
        sub: '입영통지 후~입영일',
        desc: '입영 전에 만들어 둘 통장·카드·적금 자격과 입영여비를 정리했습니다.'
      },
      {
        id: 'serving',
        label: '현역 복무 중',
        sub: '입영일~전역일',
        desc: '복무 중에 자동으로 적용되는 면제와, 전역일에 맞춰 해지·신청할 것을 모았습니다.'
      },
      {
        id: 'discharged',
        label: '전역·제대군인',
        sub: '전역 후',
        desc: '전역 후 기한이 짧은 전직지원금·교육비부터 예비군·병역명문가까지 순서대로 정리했습니다.'
      },
      {
        id: 'merit',
        label: '국가보훈 대상·가족',
        sub: '유공자·유족·참전',
        desc: '등록과 보훈급여금, 의료 감면, 교육·취업·주거 지원을 한 화면에 모았습니다.'
      }
    ],

    /**
     * 전역·제대군인 구분의 복무 형태. 5년 이상 중·장기복무에게만 열리는 제도가 있어
     * minServiceYears(정책)와 minYears(복무 형태)를 비교해 카드를 거릅니다.
     */
    serviceTypes: [
      { id: 'duty', label: '의무복무(병·상근·사회복무·대체복무)', minYears: 0, sub: '2년 안팎' },
      { id: 'mid', label: '중기복무(5년 이상~10년 미만)', minYears: 5, sub: '직업군인' },
      { id: 'long', label: '장기복무(10년 이상~19년 6개월 미만)', minYears: 10, sub: '직업군인' },
      { id: 'pension', label: '20년 이상(군인연금 대상)', minYears: 20, sub: '퇴역연금' }
    ],

    /** 국가보훈 대상·가족 구분의 세부 유형 */
    meritTypes: [
      { id: 'veteran_self', label: '국가유공자 본인', note: '전·공상군경, 무공·보국수훈자 등' },
      { id: 'veteran_family', label: '유족·가족', note: '배우자·자녀·부모(선순위 1인 중심)' },
      { id: 'war_veteran', label: '참전유공자', note: '6·25 및 월남전 참전' },
      { id: 'compensation', label: '보훈보상대상자', note: '재해부상·재해사망 군경 등' }
    ],

    /** 군종별 의무복무기간(개월). 장병내일준비적금 최대 가입기간과 예상 전역일 계산에 씁니다. */
    serviceCorps: [
      { id: 'army', label: '육군·해병대', months: 18 },
      { id: 'navy', label: '해군', months: 20 },
      { id: 'airforce', label: '공군', months: 21 },
      { id: 'social', label: '사회복무요원', months: 21 },
      { id: 'alternative', label: '대체복무요원', months: 24 }
    ],

    /**
     * 지역. 보훈병원·관할 보훈청·제대군인지원센터가 지역마다 달라 카드 하단에 함께 표시합니다.
     * 6개 보훈병원(서울·부산·대구·광주·대전·인천) 기준으로 묶었습니다.
     */
    regions: [
      {
        id: 'seoul',
        label: '서울',
        office: '서울지방보훈청(02-3785-0815)·서울남부보훈지청(02-3019-2300)',
        hospital: '중앙보훈병원(강동구)',
        center: '서울제대군인지원센터',
        note: '동작·관악·구로·금천은 서울남부보훈지청, 강동·송파·강서는 서울지방보훈청 관할입니다.'
      },
      {
        id: 'gyeonggi',
        label: '경기·인천',
        office: '인천보훈지청·경기북부보훈지청·수원보훈지청',
        hospital: '인천보훈병원',
        center: '인천·경기남부·경기북부 제대군인지원센터',
        note: '경기 남부는 수원, 북부는 의정부 보훈지청 관할이며 제대군인지원센터도 권역별로 나뉩니다.'
      },
      {
        id: 'busan',
        label: '부산·울산·경남',
        office: '부산지방보훈청·울산보훈지청·창원보훈지청',
        hospital: '부산보훈병원',
        center: '부산·경남 제대군인지원센터',
        note: '제주 거주자도 부산센터가 담당하지만, 보훈 관련 신청은 제주특별자치도 보훈청에서 접수합니다.'
      },
      {
        id: 'daegu',
        label: '대구·경북',
        office: '대구지방보훈청·경북북부보훈지청',
        hospital: '대구보훈병원',
        center: '대구제대군인지원센터',
        note: '경북 북부(안동 등)는 경북북부보훈지청 관할입니다.'
      },
      {
        id: 'gwangju',
        label: '광주·전남·전북',
        office: '광주지방보훈청·전남동부보훈지청·전북동부보훈지청',
        hospital: '광주보훈병원',
        center: '광주제대군인지원센터',
        note: '전북은 전북동부보훈지청(전주)에서 등록·대부 업무를 봅니다.'
      },
      {
        id: 'daejeon',
        label: '대전·세종·충청',
        office: '대전지방보훈청·충북북부보훈지청·충남서부보훈지청',
        hospital: '대전보훈병원',
        center: '대전제대군인지원센터',
        note: '세종·충남·충북이 모두 대전센터 권역입니다.'
      },
      {
        id: 'gangwon',
        label: '강원',
        office: '강원서부보훈지청(춘천)·강원동부보훈지청(강릉)',
        hospital: '보훈병원 없음 · 지정 위탁병원 이용',
        center: '강원제대군인지원센터',
        note: '보훈병원이 없어 원주·춘천·강릉 등의 지정 위탁병원을 이용합니다. 감면율은 위탁병원 기준(60~90%)입니다.'
      },
      {
        id: 'jeju',
        label: '제주',
        office: '제주특별자치도 보훈청(보훈과)',
        hospital: '보훈병원 없음 · 지정 위탁병원 이용',
        center: '부산제대군인지원센터(제주 담당)',
        note: '제주는 지방보훈청 대신 제주특별자치도가 보훈 사무를 맡습니다. 전직지원금도 제주 보훈청에서 접수합니다.'
      }
    ],

    /**
     * 기한(D-day). anchor가 계산 기준입니다.
     *  - enlist: 입영일까지 남은 날
     *  - discharge: 전역일까지 남은 날
     *  - sinceDischarge: 전역 후 경과 개월을 limit에서 뺀 값
     *  - age: 생년월 기준 target 나이까지 남은 개월
     *  - none: 계산 없이 안내만(상시·신청 즉시)
     * minServiceYears가 있으면 그 복무 형태에서만 보입니다.
     */
    goldenTimes: [
      {
        id: 'g_enlist_ready',
        types: ['enlist'],
        anchor: 'enlist',
        title: '입영 전 3종(급여계좌·나라사랑카드·적금 자격확인서)',
        detail:
          '급여를 받을 은행을 정하고(국방급여포털), 나라사랑카드를 만들고, 장병내일준비적금 가입자격확인서를 미리 발급해 두면 훈련소 첫 주에 할 일이 줄어듭니다.',
        policyIds: ['pre_enlist', 'nara_card', 'soldier_savings'],
        warnDays: 14
      },
      {
        id: 'g_enlist_savings',
        types: ['enlist'],
        anchor: 'enlist',
        title: '적금 만기일은 전역일로 고정됩니다',
        detail:
          '장병내일준비적금은 가입일이 아니라 전역예정일이 만기라서, 늦게 가입할수록 납입 횟수가 줄어 매칭지원금도 그만큼 줄어듭니다. 입영 직후 바로 가입하세요.',
        policyIds: ['soldier_savings', 'social_service']
      },
      {
        id: 'g_serving_discharge',
        types: ['serving'],
        anchor: 'discharge',
        title: '전역일 = 적금 만기일, 전역증 챙기기',
        detail:
          '전역일에 맞춰 적금을 만기해지해야 매칭지원금 100%와 비과세를 받습니다. 전역증(또는 병적증명서)을 은행에 내야 하니 전역 직후 발급해 두세요.',
        policyIds: ['soldier_savings']
      },
      {
        id: 'g_serving_jobfund',
        types: ['serving'],
        anchor: 'discharge',
        minServiceYears: 5,
        title: '전역 후 6개월 안에 전직지원금 신청',
        detail:
          '5년 이상 중·장기복무자는 전역 후 6개월 안에 신청해야 전직지원금(중기 월 58만·장기 월 81만, 최장 6개월)을 받을 수 있습니다. 전역 전에 제대군인지원센터 상담을 잡아 두세요.',
        policyIds: ['veteran_job_fund', 'veteran_edu']
      },
      {
        id: 'g_serving_cost',
        types: ['serving'],
        anchor: 'discharge',
        title: '전역하면 학자금 이자면제가 끝납니다',
        detail:
          '복무기간 정상 이자는 자동 면제되지만 원금 상환은 멈추지 않습니다. 전역 전에 한국장학재단에서 면제 종료일과 다음 상환일을 확인하세요.',
        policyIds: ['soldier_costs']
      },
      {
        id: 'g_discharge_soon',
        types: ['discharged'],
        anchor: 'sinceDischarge',
        limit: 6,
        minServiceYears: 5,
        title: '전직지원금 신청 기한(전역 후 6개월)',
        detail:
          '군인연금 비대상 5년 이상 중·장기복무자가 대상입니다. 실업 상태여야 하고 매월 구직활동 증빙을 내야 하니, 신청 전에 제대군인지원센터(1666-9279) 상담을 먼저 받으세요.',
        policyIds: ['veteran_job_fund']
      },
      {
        id: 'g_discharge_edu',
        types: ['discharged'],
        anchor: 'sinceDischarge',
        limit: 36,
        minServiceYears: 5,
        title: '직업능력개발 교육비(전역 후 3년)',
        detail:
          '교육 시작일 기준 전역 후 3년이 지나면 150만 원 한도의 교육비 지원을 받을 수 없습니다. 수강 전에 센터 상담과 승인이 먼저입니다.',
        policyIds: ['veteran_edu']
      },
      {
        id: 'g_discharge_reserve',
        types: ['discharged'],
        anchor: 'sinceDischarge',
        limit: 12,
        title: '예비군 1년차, 훈련 참가비는 계좌로',
        detail:
          '전역 다음 연도가 예비군 1년차입니다. 2026년부터 지역예비군 기본·작계훈련에도 참가비 1만 원이 지급되고, 동원훈련은 9만 5천 원입니다. 입영여비·훈련비는 본인 계좌로 들어가니 통장을 정리해 두세요.',
        policyIds: ['veteran_reserve']
      },
      {
        id: 'g_discharge_baeum',
        types: ['discharged'],
        anchor: 'sinceDischarge',
        limit: 60,
        title: '국민내일배움카드 5년 유효기간',
        detail:
          '카드는 발급일부터 5년간 300만 원(요건 충족 시 +200만 원)을 쓸 수 있습니다. 전역 직후 발급받으면 20대 후반까지 훈련비를 남겨 둘 수 있습니다.',
        policyIds: ['veteran_baeum']
      },
      {
        id: 'g_merit_register',
        types: ['merit'],
        anchor: 'none',
        title: '등록 신청한 달부터 보상금이 나옵니다',
        detail:
          '국가유공자·참전유공자 등록은 신청한 날이 속한 달부터 보상 권리가 생깁니다. 미루면 그만큼 소급되지 않으니, 병적증명서와 가족관계증명서를 챙겨 관할 보훈청에 바로 접수하세요.',
        policyIds: ['merit_register', 'merit_allowance']
      },
      {
        id: 'g_merit_age',
        types: ['merit'],
        anchor: 'age',
        target: 75,
        title: '75세 이상이면 위탁병원 감면 대상',
        detail:
          '참전유공자·무공수훈자와 75세 이상 선순위 유족은 보훈병원이 멀어도 지정 위탁병원에서 60~90% 감면을 받습니다. 생일이 지나면 바로 대상이 됩니다.',
        policyIds: ['merit_medical']
      }
    ],

    /** 카테고리 필터(로드맵 상단 칩) */
    categories: [
      { id: 'cash', label: '현금·수당' },
      { id: 'saving', label: '저축·자산' },
      { id: 'education', label: '교육·자격' },
      { id: 'job', label: '취업·창업' },
      { id: 'medical', label: '의료·돌봄' },
      { id: 'housing', label: '주거·대부' },
      { id: 'discount', label: '감면·할인' }
    ]
  };

  return { META: META };
});
