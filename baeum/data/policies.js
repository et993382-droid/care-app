/**
 * 늘품배움 — 정책 데이터 (2026 Q4 검수, 2026-12-15)
 *
 * 구조 원칙
 *  - 모든 수치는 2026년 사업안내·공식 안내 페이지에서 확인한 값입니다. 웹 검색 교차 확인(2026-12-15).
 *  - stages: train(취업·훈련) | tuition(학자금·장학) | cert(자격증) | life(평생학습) | school(검정고시·학점)
 *  - statusTypes: jobseeker | worker | student | parent
 *  - regionScope: all(전국) | seoul | gyeonggi  · localOverrides는 지역 키 + default(필수)
 *  - amountWon: 히어로에서 대표 혜택을 고를 때 쓰는 최대 금액(원). 융자는 0.
 */
(function (root, factory) {
  var data = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = data;
  }
  if (root) {
    root.NEULPUM_APP = root.NEULPUM_APP || {};
    Object.keys(data).forEach(function (key) {
      root.NEULPUM_APP[key] = data[key];
    });
  }
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null, function () {
  'use strict';

  var Q = '2026 Q4';

  var POLICIES = [
    {
      id: 'naeil_card',
      supportType: 'voucher',
      status: 'always',
      name: '국민내일배움카드',
      icon: 'card',
      tone: 'mint',
      categories: ['훈련'],
      stages: ['train'],
      stageLabel: '만 15~74세 (제외 대상 제외)',
      ageMin: 15,
      ageMax: 74,
      statusTypes: ['jobseeker', 'worker'],
      incomeTypes: ['none', 'basic', 'median120', 'median180'],
      regionScope: 'all',
      amountWon: 5000000,
      timing: '상시 신청 · 발급 후 5년',
      summary: '직업훈련이 필요하면 누구나 훈련비를 지원받는 계좌. 재직자와 구직자 구분 없이 한 장.',
      benefit:
        '5년간 300만 원, 한도를 다 쓰고 대상이 되면 200만 원을 더해 최대 500만 원. 일반 과정은 훈련비의 15~55%를 본인이 부담하고, 우대 대상(수급자·차상위·장애인·한부모 등)은 0~20%로 줄거나 면제됩니다. 2026년부터 국가기간·전략산업·K-디지털 트레이닝·특화훈련은 훈련비의 90% 이상을 지원하고 본인부담 상한은 60만 원입니다.',
      highlights: ['5년간 300~500만 원'],
      channel: '고용24(work24.go.kr) 또는 거주지 관할 고용센터',
      officialUrl: 'https://www.work24.go.kr/hr/h/a/1100/selectIssuGudn.do',
      urlLabel: '고용24 국민내일배움카드 발급안내',
      docs: [
        { label: '신분증', type: 'required' },
        { label: '직업능력개발계좌(내일배움카드) 발급 신청서', type: 'required', note: '고용24 신청서로 갈음되는 경우가 많아요.' },
        { label: '구직 신청', type: 'conditional', note: '일자리가 없는 상태에서 신청할 때. 고용24에서 먼저 구직 등록.' },
        { label: '우대 유형 증빙', type: 'conditional', note: '기초수급자 증명원, 차상위 확인서, 장애인 추천서, 한부모가정증명서 등.' }
      ],
      overlapTags: ['사업주·지자체 훈련비 지원과 중복 불가', 'KDT는 계좌에서 300만 원 사용으로 간주', '국민취업지원제도 참여 중이면 상담 먼저'],
      ageRules: [
        '공무원·사립학교 교직원, 만 75세 이상은 발급 제외',
        '대규모기업(45세 미만·월 임금 300만 원 이상), 연 매출 4억 원 이상 자영업자 제외',
        '졸업까지 수업연한이 2년 넘게 남은 대학(원)생은 제외, 고3과 졸업예정자는 가능'
      ],
      caution:
        '훈련비를 결제하기 전에 과정별 본인부담률을 꼭 확인하세요. 우대 대상인데도 모르고 자부담을 내는 경우가 가장 아까워요. 카드 유효기간(5년)이 지나면 잔액은 사라집니다.',
      table: {
        title: '2026년 훈련비 지원 구조',
        head: ['과정', '지원', '본인부담'],
        rows: [
          ['일반 과정', '훈련비의 45~85%', '15~55% (직종 취업률에 따라)'],
          ['국가기간·전략산업·KDT·특화', '훈련비의 90% 이상', '최대 60만 원'],
          ['우대 대상', '본인부담률 0~20% 또는 면제', '0~20%'],
          ['K-디지털 기초역량훈련', '계좌와 별도 50만 원', '10%']
        ]
      },
      verifiedQuarter: Q,
      localOverrides: {
        seoul: '서울: 관할은 서울동부지청(강남·서초·송파·강동·동작 등). 상도동·신림 쪽은 가까운 고용복지플러스센터에서 상담·발급할 수 있어요.',
        gyeonggi: '경기: 관할은 경기지청. 수원 등 가까운 고용복지플러스센터에서 상담·발급받으세요.',
        default: '전국 공통: 고용24에서 온라인 발급. 거주지 관할 고용센터는 마이페이지에서 확인할 수 있어요.'
      }
    },

    {
      id: 'kdt',
      supportType: 'voucher',
      status: 'always',
      name: 'K-디지털 트레이닝',
      categories: ['훈련', '디지털'],
      stages: ['train'],
      stageLabel: '내일배움카드 보유자 (만 15~74세)',
      ageMin: 15,
      ageMax: 74,
      statusTypes: ['jobseeker', 'worker'],
      incomeTypes: ['none', 'basic', 'median120', 'median180'],
      regionScope: 'all',
      amountWon: 10000000,
      timing: '과정별 수시 모집 (고용24 공고)',
      summary: 'AI·클라우드·개발 같은 디지털 직무를 6개월 안팎으로 집중 훈련하는 국비 과정.',
      benefit:
        '훈련비의 90% 이상(본인부담 최대 60만 원)을 지원하고, 훈련장려금은 월 최대 20만 원입니다(하루 5시간 이상·출석률 80% 이상). 총 350시간 이상 과정은 특별훈련수당이 따로 붙어 인구감소지역 월 30만 원, 비수도권 20만 원, 수도권 10만 원입니다. 2026년 신설 AI 캠퍼스는 훈련기관 소재지에 따라 월 40만·60만·80만 원의 훈련수당을 지급합니다.',
      highlights: ['훈련비 90% 이상 + 월 20만 원'],
      channel: '고용24 훈련과정 검색 → 수강 신청',
      officialUrl: 'https://www.work24.go.kr',
      urlLabel: '고용24 K-디지털 트레이닝 과정',
      docs: [
        { label: '국민내일배움카드', type: 'required' },
        { label: '구직 신청', type: 'conditional', note: 'KDT는 구직 등록이 필요합니다.' },
        { label: '훈련 진단·상담', type: 'check', note: '140시간 이상 과정은 상담 후 수강 신청.' }
      ],
      overlapTags: ['계좌에서 300만 원 사용으로 간주', '국민취업지원제도 수당과 중복 지급 제한'],
      ageRules: ['내일배움카드 발급 대상과 같아요', '재직자도 야간·주말 과정을 들을 수 있어요'],
      caution:
        '등록만 하고 나오면 수당도 지원도 없습니다. 출석률 80%가 기준이고, 과정을 중간에 그만두면 다시 듣기 어려워요. 훈련기관 소재지 기준으로 수당이 달라지니 지방 과정이 유리한 경우가 있습니다.',
      table: {
        title: '2026년 KDT 수당',
        head: ['구분', '금액', '조건'],
        rows: [
          ['훈련장려금', '월 최대 20만 원', '하루 5시간 이상, 출석률 80% 이상'],
          ['특별훈련수당', '수도권 10 / 비수도권 20 / 인구감소 30만 원', '총 350시간 이상 과정'],
          ['AI 캠퍼스 수당', '수도권 40 / 비수도권 60 / 인구감소 80만 원', '훈련기관 소재지 기준']
        ]
      },
      verifiedQuarter: Q,
      localOverrides: {
        default: '전국 공통: 고용24에서 지역·직무로 과정을 검색할 수 있어요. 서울은 마포·강남·구로 쪽 과정이 많습니다.'
      }
    },

    {
      id: 'kdc',
      supportType: 'voucher',
      status: 'always',
      name: 'K-디지털 기초역량훈련',
      icon: 'laptop',
      tone: 'sky',
      categories: ['훈련', '디지털'],
      stages: ['train'],
      stageLabel: '내일배움카드 보유자',
      ageMin: 15,
      ageMax: 74,
      statusTypes: ['jobseeker', 'worker'],
      incomeTypes: ['none', 'basic', 'median120', 'median180'],
      regionScope: 'all',
      amountWon: 500000,
      timing: '상시 (매달 1·11·21일 개강)',
      summary: '100% 온라인으로 코딩·데이터·AI 입문을 배우는 기초 과정. 계좌 한도와 별도 50만 원.',
      benefit:
        '국민내일배움카드 한도(300~500만 원)와 별도로 50만 원을 추가 지급합니다(지급 후 1년 한도). 수강료의 10%는 본인이 부담하고, 진도율 80%를 넘겨야 수료입니다. 1년에 5회까지만 들을 수 있어요.',
      highlights: ['계좌와 별도 50만 원'],
      channel: '고용24 → 디지털 기초역량훈련 과정 신청',
      officialUrl: 'https://www.work24.go.kr',
      urlLabel: '고용24 디지털 기초역량훈련',
      docs: [
        { label: '국민내일배움카드', type: 'required' },
        { label: '수강 신청(온라인)', type: 'required' },
        { label: '자부담 10% 결제', type: 'required', note: '반드시 내일배움카드로 결제해야 인정됩니다.' }
      ],
      overlapTags: ['추가 50만 원은 이 과정에만 사용', '미수료 시 사용한 크레딧 전액 차감'],
      ageRules: ['내일배움카드 발급 대상과 같아요', '디지털·신기술 분야 훈련을 처음 받는 사람이 대상'],
      caution:
        '진도율 80%를 못 채우면 그 과정에 쓴 크레딧이 전액 차감됩니다. 2개월 안에 끝내야 하니 시간이 확보될 때 신청하세요.',
      verifiedQuarter: Q,
      localOverrides: {
        default: '전국 공통: 100% 원격이라 지역과 관계없이 수강할 수 있어요.'
      }
    },

    {
      id: 'lifelong_voucher',
      supportType: 'voucher',
      status: 'open',
      name: '평생교육이용권',
      categories: ['평생학습', '지원금'],
      stages: ['life'],
      stageLabel: '만 19세 이상 (유형별 대상)',
      ageMin: 19,
      ageMax: 79,
      statusTypes: ['jobseeker', 'worker', 'student', 'parent'],
      incomeTypes: ['basic', 'median120'],
      regionScope: 'all',
      amountWon: 350000,
      timing: '시·도별 3월 시작 · 2차 6월 · 우수이용자 9월',
      summary: '배우고 싶은 강좌 수강료로 쓰는 연 35만 원 이용권. 자격증·어학·문화예술 모두 가능.',
      benefit:
        '1인당 연 35만 원(카드 포인트)을 평생교육이용권 사용기관의 강좌 수강료·교재비로 씁니다. 우수이용자로 선정되면 70만 원까지. 2026년 지원 규모는 11만 5천 명(일반 8만 5천·장애인 1만 2천·노인 8천·AI디지털 1만)이고, 올해부터 국가장학금과 중복 수혜가 허용됩니다.',
      highlights: ['연 35만 원'],
      channel: '평생교육이용권 누리집(lllcard.kr) · 장애인 이용권은 정부24',
      officialUrl: 'https://www.lllcard.kr',
      urlLabel: '평생교육이용권 누리집',
      docs: [
        { label: '평생교육이용권 신청서', type: 'required', note: '온라인 신청서로 갈음.' },
        { label: '이용자 준수사항 안내 확인 동의서', type: 'required' },
        { label: '학업계획서', type: 'conditional', note: '선택 제출. 지역별로 요구할 수 있어요.' },
        { label: '수급자·차상위·장애인 확인', type: 'check', note: '행정정보로 확인되면 따로 내지 않아도 됩니다.' }
      ],
      overlapTags: ['다른 평생교육이용권(일반·장애인·노인·AI디지털)과 중복 불가', '2026년부터 국가장학금과는 중복 가능'],
      ageRules: [
        '일반 이용권: 19세 이상 저소득층(기초수급·차상위) 우선',
        '장애인 이용권: 19세 이상 등록장애인',
        '노인 이용권: 65세 이상, AI·디지털 이용권: 30세 이상'
      ],
      caution:
        '시·도마다 신청 시작일이 다릅니다(3월 9일 대전·충북·전북 시작, 서울은 3월 중순). 사용기관으로 등록된 곳에서만 결제되고, 교재 단독 구매·재료비·전자기기 구매는 안 됩니다.',
      table: {
        title: '2026년 이용권 유형',
        head: ['유형', '대상', '신청처'],
        rows: [
          ['일반(지역특화)', '19세 이상 저소득층 우선', 'lllcard.kr'],
          ['장애인', '19세 이상 등록장애인', '정부24'],
          ['노인', '65세 이상', 'lllcard.kr'],
          ['AI·디지털', '30세 이상', 'lllcard.kr']
        ]
      },
      verifiedQuarter: Q,
      localOverrides: {
        seoul: '서울: 2026년 3월 16일~4월 9일 접수(서울형 일정). 동작·관악구 평생학습관과 복지관이 사용기관으로 등록되어 있어요.',
        gyeonggi: '경기: 2026년 3월 11일~3월 31일 접수. 시·군 평생학습관·복지관에서 사용할 수 있어요.',
        default: '전국 공통: 시·도별 공고 일정이 달라요. lllcard.kr 첫 화면의 지역 바로가기에서 우리 지역 일정을 확인하세요.'
      }
    },

    {
      id: 'scholarship1',
      supportType: 'cash',
      status: 'always',
      name: '국가장학금 Ⅰ유형',
      categories: ['장학', '학자금'],
      stages: ['tuition'],
      stageLabel: '학자금 지원 9구간 이하 대학생',
      ageMin: 17,
      ageMax: 45,
      statusTypes: ['student'],
      incomeTypes: ['basic', 'median120', 'median180'],
      regionScope: 'all',
      amountWon: 6000000,
      timing: '1학기 1차 11~1월 · 2차 2~3월 / 2학기 1차 5~6월 · 2차 8~9월',
      summary: '소득 구간에 따라 등록금을 직접 지원하는 대표 장학금. 성적 기준은 학점 80점(B).',
      benefit:
        '2026년 연간 단가: 기초·차상위는 등록금 전액, 1~3구간 600만 원, 4~6구간 440만 원, 7~8구간 360만 원, 9구간 100만 원. 2027년 1학기부터 학자금 지원구간이 10구간에서 5구간(가~마)으로 개편될 예정입니다.',
      highlights: ['연 최대 600만 원'],
      channel: '한국장학재단(kosaf.go.kr) 또는 모바일 앱',
      officialUrl: 'https://www.kosaf.go.kr',
      urlLabel: '한국장학재단 국가장학금',
      docs: [
        { label: '학자금 지원구간 신청(가구원 정보제공 동의)', type: 'required', note: '구간 산정에 약 8주가 걸려요.' },
        { label: '재학증명서·학적 확인', type: 'check', note: '대학 학사정보로 확인.' },
        { label: '성적증명서', type: 'check', note: '직전 학기 12학점·100점 만점 80점(B) 이상. 기초·차상위는 70점(C).' },
        { label: '장애 대학생·자립준비청년 확인서', type: 'conditional', note: '장애 대학생은 성적·이수학점 기준을 적용하지 않아요. 자립준비청년(보호아동 포함)은 점수 기준만 면제되고 이수학점 기준은 적용돼요.' }
      ],
      overlapTags: ['Ⅱ유형·다자녀 장학금과 함께 신청', '평생교육이용권과 2026년부터 중복 가능'],
      ageRules: [
        '대한민국 국적, 국내대학 재학 중 학자금 지원 9구간 이하',
        '신·편입생은 첫 학기 성적 기준 미적용',
        '2026학년도 학자금 지원 제한대학의 신·편입생은 제외'
      ],
      caution:
        '신청만 하고 가구원 동의를 안 하면 심사가 시작되지 않아요. 1차 신청을 놓치면 2차로 밀리고, 등록금을 먼저 내야 하는 경우가 생깁니다.',
      table: {
        title: '2026년 Ⅰ유형 연간 지원금액',
        head: ['학자금 지원구간', '연간 지원'],
        rows: [
          ['기초·차상위', '등록금 전액'],
          ['1~3구간', '600만 원'],
          ['4~6구간', '440만 원'],
          ['7~8구간', '360만 원'],
          ['9구간', '100만 원']
        ]
      },
      verifiedQuarter: Q,
      localOverrides: {
        default: '전국 공통: 소속 대학이 한국장학재단 참여대학이어야 합니다. 대학별 등록금 수납 일정을 함께 확인하세요.'
      }
    },

    {
      id: 'scholarship2',
      supportType: 'cash',
      status: 'always',
      name: '국가장학금 Ⅱ유형',
      categories: ['장학'],
      stages: ['tuition'],
      stageLabel: '대학별 기준 (재학생)',
      ageMin: 17,
      ageMax: 45,
      statusTypes: ['student'],
      incomeTypes: ['none', 'basic', 'median120', 'median180'],
      regionScope: 'all',
      amountWon: 2000000,
      timing: '1학기 1·2차, 2학기 1·2차 (Ⅰ유형과 같은 신청 기간)',
      summary: '대학이 자체 기준으로 나눠 주는 장학금. 금액과 선발 기준은 학교마다 달라요.',
      benefit:
        '대학이 등록금 부담 완화 노력과 연계해 운영하는 장학금으로, 선발 기준과 금액은 대학이 정합니다. 한국장학재단에 Ⅰ유형을 신청하면 Ⅱ유형 심사도 함께 진행되는 경우가 많아요. 2026년 Ⅰ·Ⅱ유형 지원단가는 2025년 2학기 인상분을 그대로 유지합니다.',
      highlights: ['대학별 등록금 지원'],
      channel: '한국장학재단 신청 후 소속 대학 공지 확인',
      officialUrl: 'https://www.kosaf.go.kr',
      urlLabel: '한국장학재단 장학금 안내',
      docs: [
        { label: '학자금 지원구간 산정', type: 'required' },
        { label: '소속 대학 장학 공지 확인', type: 'required', note: 'Ⅱ유형은 대학 자체 선발기준이 있어요.' },
        { label: '대학별 추가 서류', type: 'conditional', note: '성적·봉사·가계 상황 등 학교가 정한 서류.' }
      ],
      overlapTags: ['Ⅰ유형과 함께 심사되는 경우가 많음', '교내 장학금과 등록금 범위에서 조정'],
      ageRules: ['소속 대학이 Ⅱ유형 참여대학이어야 해요', '대학별로 성적·소득 기준이 달라요'],
      caution:
        'Ⅱ유형은 금액을 미리 알 수 없어요. 우리 학교 장학 공지를 확인하고, 등록금 고지서에서 감면 내역을 꼭 대조하세요.',
      verifiedQuarter: Q,
      localOverrides: {
        default: '전국 공통: 대학별 공지가 기준입니다. Ⅰ유형 신청 시 Ⅱ유형도 함께 신청되는지 소속 대학에 확인하세요.'
      }
    },

    {
      id: 'multi_child',
      supportType: 'cash',
      status: 'open',
      name: '다자녀 국가장학금',
      categories: ['장학'],
      stages: ['tuition'],
      stageLabel: '다자녀 가구 대학생',
      ageMin: 17,
      ageMax: 45,
      statusTypes: ['student'],
      incomeTypes: ['basic', 'median120', 'median180'],
      regionScope: 'all',
      amountWon: 6100000,
      timing: '국가장학금 신청 기간과 동일',
      summary: '자녀가 3명 이상인 가구의 대학생에게 Ⅰ유형보다 더 주는 장학금.',
      benefit:
        '8구간 이하 셋째 이상은 등록금 전액. 첫째·둘째는 1~3구간 610만 원, 4~6구간 505만 원, 7~8구간 465만 원, 9구간 135만 원, 셋째 이상 9구간은 200만 원입니다.',
      highlights: ['1~3구간 연 610만 원'],
      channel: '한국장학재단(kosaf.go.kr)',
      officialUrl: 'https://www.kosaf.go.kr',
      urlLabel: '한국장학재단 다자녀 장학금',
      docs: [
        { label: '가족관계증명서', type: 'check', note: '행정정보로 확인되는 경우가 많아요.' },
        { label: '학자금 지원구간 산정', type: 'required' }
      ],
      overlapTags: ['Ⅰ유형과 동시 신청(중복 수혜 아님, 더 유리한 금액 적용)'],
      ageRules: ['대한민국 국적 자녀 3명 이상 가구', '8구간 이하 셋째 이상은 등록금 전액'],
      caution:
        '다자녀 기준은 부모 기준 자녀 수예요. 재혼·입양 등으로 가구 구성이 바뀌었다면 가족관계증명서를 미리 준비하세요.',
      table: {
        title: '2026년 다자녀 장학금',
        head: ['구간', '첫째·둘째', '셋째 이상'],
        rows: [
          ['1~3구간', '610만 원', '등록금 전액'],
          ['4~6구간', '505만 원', '등록금 전액'],
          ['7~8구간', '465만 원', '등록금 전액'],
          ['9구간', '135만 원', '200만 원']
        ]
      },
      verifiedQuarter: Q,
      localOverrides: { default: '전국 공통 기준입니다.' }
    },

    {
      id: 'icl',
      supportType: 'loan',
      status: 'always',
      name: '취업 후 상환 학자금대출',
      categories: ['학자금'],
      stages: ['tuition'],
      stageLabel: '학부생 만 35세 이하 · 대학원생 만 40세 이하',
      ageMin: 17,
      ageMax: 45,
      statusTypes: ['student'],
      incomeTypes: ['none', 'basic', 'median120', 'median180'],
      regionScope: 'all',
      amountWon: 0,
      timing: '1학기 1~2월·2~3월 / 2학기 7~11월',
      summary: '등록금을 먼저 빌리고, 취업해서 소득이 생기면 갚는 대출. 이자 부담이 낮아요.',
      benefit:
        '2026년 2학기 금리 연 1.7%(변동). 등록금은 소요액 전액(학부 한도 없음), 생활비는 학기당 200만 원. 소득이 상환기준을 넘으면 국세청이 고지하는 방식으로 갚습니다. 기초·차상위, 다자녀, 자립준비청년, 기준중위 130% 이하(2026.7.1.부터)는 이자가 면제됩니다.',
      highlights: ['연 1.7% · 등록금 전액'],
      channel: '한국장학재단(kosaf.go.kr)',
      officialUrl: 'https://www.kosaf.go.kr/ko/tuition.do?pg=tuition04_01_01',
      urlLabel: '한국장학재단 취업 후 상환 학자금대출',
      docs: [
        { label: '대출 신청서·협약', type: 'required', note: '취업 후 상환 협약 체결 대학이어야 해요.' },
        { label: '가구원 정보제공 동의', type: 'required' },
        { label: '재학증명서·학적 확인', type: 'check' },
        { label: '이자면제 대상 확인서', type: 'conditional', note: '수급자·차상위·다자녀·자립준비청년 등.' }
      ],
      overlapTags: ['일반 상환 대출과 합산해 한도 적용', '생활비 대출은 소득구간 제한 있어요'],
      ageRules: [
        '학부생 만 35세 이하, 대학원생 만 40세 이하(신청일 기준)',
        '성적 기준 없음(취업 후 상환)',
        '생활비 대출은 학자금 지원 다구간 이하 또는 라구간 중 긴급생계곤란자'
      ],
      caution:
        '등록 마감 8주 전에 신청해야 구간 산정을 기다리지 않아요. 대학 미등록 시 대출금을 전액 반환해야 하고, 늦으면 다음 학기 대출이 제한됩니다.',
      table: {
        title: '2026년 2학기 학자금대출 금리',
        head: ['상품', '금리', '비고'],
        rows: [
          ['취업 후 상환', '연 1.7%', '변동금리'],
          ['일반 상환', '연 1.7%', '고정금리'],
          ['AI학업장려', '연 1.7%', 'AI·SW 관련 학과']
        ]
      },
      verifiedQuarter: Q,
      localOverrides: { default: '전국 공통: 협약을 맺은 국내 고등교육기관 재학생만 신청할 수 있어요.' }
    },

    {
      id: 'general_loan',
      supportType: 'loan',
      status: 'always',
      name: '일반 상환 학자금대출',
      categories: ['학자금'],
      stages: ['tuition'],
      stageLabel: '만 55세 이하 대학(원)생',
      ageMin: 17,
      ageMax: 55,
      statusTypes: ['student'],
      incomeTypes: ['none'],
      regionScope: 'all',
      amountWon: 0,
      timing: '1학기 1월~ / 2학기 7.1.~11.17.',
      summary: '소득 제한 없이 등록금·생활비를 빌리는 고정금리 대출. 거치·상환 기간을 고를 수 있어요.',
      benefit:
        '2026년 2학기 고정금리 연 1.7%. 등록금은 학제에 따라 4천만~1억2천만 원, 생활비는 연 400만 원(학기 200만 원)까지. 거치기간과 상환기간을 각각 최장 10년까지 고를 수 있습니다.',
      highlights: ['고정 연 1.7% · 등록금 전액'],
      channel: '한국장학재단(kosaf.go.kr)',
      officialUrl: 'https://www.gov.kr/portal/service/serviceInfo/GES000000100',
      urlLabel: '정부24 일반 상환 학자금대출',
      docs: [
        { label: '대출 신청서', type: 'required' },
        { label: '성적증명서', type: 'required', note: '직전 학기 70점(C) 이상, 12학점 이상(신입생 제외).' },
        { label: '신분증·본인 계좌', type: 'required' },
        { label: '신용 심사', type: 'check', note: '학자금대출 연체·금융채무불이행자는 제한.' }
      ],
      overlapTags: ['취업 후 상환 대출과 등록금 한도 합산'],
      ageRules: ['만 55세 이하(입학 후 계속 학업 시 만 59세까지 예외)', '재학생은 12학점 이상 이수'],
      caution:
        '성적 기준(70점·12학점)은 신입생에게 적용되지 않지만 2학기부터는 적용돼요. 생활비 대출은 등록 후에 실행됩니다.',
      verifiedQuarter: Q,
      localOverrides: { default: '전국 공통 기준입니다.' }
    },

    {
      id: 'cert_fee',
      supportType: 'discount',
      status: 'open',
      name: '청년 국가기술자격 응시료 지원',
      categories: ['자격증', '지원금'],
      stages: ['cert'],
      stageLabel: '만 34세 이하 청년',
      ageMin: 15,
      ageMax: 34,
      statusTypes: ['jobseeker', 'worker', 'student'],
      incomeTypes: ['none', 'basic', 'median120', 'median180'],
      regionScope: 'all',
      amountWon: 100000,
      timing: '2026.1.6.~ 예산 소진 시까지 · 원서접수 시 자동 적용',
      summary: '국가기술자격 시험을 볼 때 응시료의 절반을 국가가 대신 내 줍니다.',
      benefit:
        '한국산업인력공단이 시행하는 국가기술자격 시험 응시료의 50%를 지원합니다. 1인당 연 3회(만 34세 이하 청년). 큐넷 원서접수 때 따로 신청하지 않아도 자동으로 할인됩니다.',
      highlights: ['응시료 50% · 연 3회'],
      channel: '큐넷(q-net.or.kr) 원서접수 시 자동 적용',
      officialUrl: 'https://www.q-net.or.kr',
      urlLabel: '큐넷 청년 응시료 지원 안내',
      docs: [
        { label: '큐넷 회원가입·본인인증', type: 'required' },
        { label: '응시원서 접수·결제', type: 'required', note: '감면된 금액으로 결제하면 지원 횟수가 차감됩니다.' }
      ],
      overlapTags: ['응시료 감면(장애인·수급자)과 중복 적용 여부는 큐넷 공지 확인'],
      ageRules: ['만 34세 이하(1991.1.1. 이후 출생)', '한국산업인력공단 시행 종목만 해당'],
      caution:
        '접수만 하고 시험에 응시하지 않으면 지원 횟수가 복구되지 않아요. 일정이 바뀌면 응시 전에 접수를 취소하세요. 예산이 소진되면 조기 종료됩니다.',
      table: {
        title: '지원 예시 (2026년 기능사 1회 필기)',
        head: ['구분', '금액'],
        rows: [
          ['정상 응시료', '14,500원'],
          ['청년 지원 후 결제', '7,250원'],
          ['연간 지원 횟수', '3회']
        ]
      },
      verifiedQuarter: Q,
      localOverrides: { default: '전국 공통: 큐넷에서 접수하면 자동 적용됩니다.' }
    },

    {
      id: 'seoulrun',
      supportType: 'voucher',
      status: 'always',
      name: '서울런',
      categories: ['평생학습', '지원금'],
      stages: ['life'],
      stageLabel: '서울 거주 만 6~24세',
      ageMin: 6,
      ageMax: 24,
      statusTypes: ['student', 'parent'],
      incomeTypes: ['basic', 'median120', 'median180'],
      regionScope: 'seoul',
      amountWon: 500000,
      timing: '상시 가입 (2026년 7월 20일부터 대상 확대)',
      summary: '서울시가 인강·멘토링·진로 프로그램을 무료로 열어 주는 교육 복지 플랫폼.',
      benefit:
        '교과·EBS·강남인강·어학·자격증·AI·진로·독서 등 28개 학습사이트 가운데 최대 8개를 무료로 이용하고, 1:1 멘토링(주 1회 1시간)과 진로캠퍼스에 참여할 수 있습니다. 2026년 7월부터 소득 기준이 기준중위 80% 이하로 완화되고 다자녀(3자녀 이상)·지역아동센터 아동·국가보훈 손자녀·한부모복지시설 입소자까지 늘어 대상이 약 17만 명이 됐어요.',
      highlights: ['무료 인강 + 1:1 멘토링'],
      channel: '서울런 누리집(slearn.seoul.go.kr)',
      officialUrl: 'https://slearn.seoul.go.kr',
      urlLabel: '서울런 누리집',
      docs: [
        { label: '자격 조회(회원가입)', type: 'required' },
        { label: '가입 유형별 증빙 서류', type: 'conditional', note: '자동 확인이 안 될 때만 제출.' },
        { label: '법정대리인 동의', type: 'conditional', note: '만 14세 미만.' }
      ],
      overlapTags: ['서울시 다른 교육 지원과 중복 가능', '생성형 AI 지원은 고등학생 이상'],
      ageRules: [
        '서울 거주 만 6~24세 + 아래 하나: 기준중위 80% 이하, 학교 밖 청소년, 다문화가족, 북한이탈주민, 국가보훈대상, 건강장애학생, 가족돌봄청년(중위 120% 이하), 다자녀(3자녀 이상·중위 100% 이하) 등',
        '2026년 6월부터 고등학생 이상은 생성형 AI 9종 무료 이용(2027.2.까지)'
      ],
      caution:
        '가입만 하면 끝이 아니라 학습사이트를 직접 골라야 시작됩니다. 멘토링은 4개월 단위라 신청 시기를 놓치면 다음 기수까지 기다려야 해요.',
      verifiedQuarter: Q,
      localOverrides: {
        seoul: '서울: 서울런 가입 대상이에요. 상도·사당·신림 쪽 오프라인 멘토링 장소는 신청할 때 고를 수 있어요.',
        default: '서울시 거주자만 가입할 수 있어요. 다른 지역은 지역 교육청의 유사 사업을 확인하세요.'
      }
    },

    {
      id: 'digital_baeumteo',
      supportType: 'voucher',
      status: 'closed',
      name: 'AI디지털배움터',
      categories: ['디지털', '평생학습'],
      stages: ['life'],
      stageLabel: '전 국민 무료',
      ageMin: 6,
      ageMax: 79,
      statusTypes: ['jobseeker', 'worker', 'student', 'parent'],
      incomeTypes: ['none', 'basic', 'median120', 'median180'],
      regionScope: 'all',
      amountWon: 0,
      timing: '2026.6.8.~12.11. (지역별 상이) · 수시 모집',
      summary: '스마트폰 기초부터 생성형 AI 활용까지, 동네 배움터에서 무료로 배우는 디지털 교육.',
      benefit:
        '전 국민 누구나 무료. 스마트폰 기초, 키오스크, 생성형 AI 문서작성·이미지 제작, 온라인 쇼핑 등 실생활 중심 과정을 집합·온라인으로 운영합니다. 집합교육이 어려운 중증 장애인을 위한 1:1 방문교육도 있으니 1800-0096으로 문의하세요.',
      highlights: ['무료 디지털 교육'],
      channel: '디지털배움터 누리집 또는 콜센터 1800-0096',
      officialUrl: 'https://www.xn--2z1bw8k1pjz5ccumkb.kr',
      urlLabel: 'AI디지털배움터',
      docs: [{ label: '없음', type: 'check', note: '홈페이지 가입 후 교육 신청만 하면 됩니다.' }],
      overlapTags: ['다른 무료 교육과 중복 참여 가능'],
      ageRules: ['전 국민', '과정별로 수준(초급·중급)이 나뉘어 있어요'],
      caution:
        '수강 인원이 적으면 폐강될 수 있어요. 과정명·수강 장소·일정을 신청 전에 확인하세요.',
      verifiedQuarter: Q,
      localOverrides: {
        default: '전국 공통: 디지털배움터 누리집에서 가까운 배움터를 찾을 수 있어요. 지자체 정보화교육장과 함께 운영됩니다.'
      }
    },

    {
      id: 'adult_literacy',
      supportType: 'inkind',
      status: 'always',
      name: '성인문해교육',
      categories: ['평생학습'],
      stages: ['life'],
      stageLabel: '배움의 기회를 놓친 성인',
      ageMin: 19,
      ageMax: 79,
      statusTypes: ['jobseeker', 'worker', 'parent'],
      incomeTypes: ['none', 'basic', 'median120', 'median180'],
      regionScope: 'all',
      amountWon: 0,
      timing: '연중 (기관별 학기 운영)',
      summary: '읽기·쓰기·셈하기부터 키오스크·AI 활용까지, 동네 문해교실에서 무료로 배워요.',
      benefit:
        '2026년 전국 446개 기관이 기초 문해, 생활 문해(건강·안전·금융), AI·디지털 문해 프로그램을 운영합니다. 문해교육기관이 없는 지역에는 한글햇살버스가 찾아가고(2026년 10개 시도), 교재는 국가문해교육센터에서 무상으로 받을 수 있어요(1600-6759).',
      highlights: ['무료 문해·디지털 교실'],
      channel: '거주지 구청 평생교육 부서·문해교육기관',
      officialUrl: 'https://le.or.kr',
      urlLabel: '국가문해교육센터',
      docs: [
        { label: '없음', type: 'check', note: '기관 방문 또는 전화로 학습자 등록.' },
        { label: '교재 신청(개인)', type: 'conditional', note: '전화 1600-6759 또는 le.or.kr에서 무상 신청.' }
      ],
      overlapTags: ['평생교육이용권과 별개로 참여 가능'],
      ageRules: ['성인(기관별로 19세 이상 또는 60세 이상 반 운영)', '비문해·저학력 성인 우선'],
      caution:
        '기관마다 학기 시작이 달라요. 3월·9월에 개강하는 곳이 많으니 구청 평생교육 담당에 문의하세요.',
      verifiedQuarter: Q,
      localOverrides: {
        seoul: '서울: 동작·관악구 평생학습관과 복지관 문해교실. 구청 교육지원과에서 운영 기관을 안내해요.',
        gyeonggi: '경기: 시·군 평생학습관 문해교실. 경기도평생교육진흥원(031-547-6500)에 문의하세요.',
        default: '전국 공통: 국가문해교육센터(le.or.kr)에서 우리 지역 문해교육기관을 찾을 수 있어요.'
      }
    },

    {
      id: 'ged',
      supportType: 'inkind',
      status: 'open',
      name: '검정고시 (초졸·중졸·고졸)',
      categories: ['검정고시'],
      stages: ['school'],
      stageLabel: '학력 인정이 필요한 사람',
      ageMin: 11,
      ageMax: 79,
      statusTypes: ['student', 'jobseeker', 'worker'],
      incomeTypes: ['none', 'basic', 'median120', 'median180'],
      regionScope: 'all',
      amountWon: 20000,
      timing: '연 2회 (1회 2월 원서·4월 시험 / 2회 6~7월 원서·8월 시험)',
      summary: '학교에 다니지 않아도 초·중·고 졸업 학력을 인정받는 시험.',
      benefit:
        '전 과목 평균 60점 이상이면 합격, 60점 넘은 과목은 과목합격으로 다음 회차가 면제됩니다. 응시수수료는 시·도 조례로 정하고, 기초수급자·한부모가족 지원 대상자는 면제됩니다(2026년 경기 등 일부 교육청은 무료). 만 18세 이후 평생교육 평가인정 과정을 90시간 이상 이수하면 일부 과목이 면제돼요.',
      highlights: ['응시수수료 무료·면제'],
      channel: '소속 시·도교육청 검정고시 접수 (온라인·현장)',
      officialUrl: 'https://www.goe.go.kr',
      urlLabel: '교육청 검정고시 공고',
      docs: [
        { label: '응시원서', type: 'required' },
        { label: '사진 2장', type: 'required' },
        { label: '최종학력 증명서(제적·졸업·수료)', type: 'required' },
        { label: '과목면제 증빙', type: 'conditional', note: '평생학습이력증명서·자격증 사본 등.' },
        { label: '수수료 면제 확인', type: 'conditional', note: '수급자·한부모가족 증명.' }
      ],
      overlapTags: ['평생교육이용권으로 검정고시 강좌 수강 가능', '서울런에서도 검정고시 강의 제공'],
      ageRules: [
        '초졸: 시행 전년도 기준 만 11세 이상',
        '중졸: 초등학교 졸업자 또는 동등 학력',
        '고졸: 중학교 졸업자 또는 동등 학력, 정원 외 학적 관리 특수교육대상자는 예외'
      ],
      caution:
        '고졸 검정고시는 학교 제적 후 6개월이 지나야 응시할 수 있어요. 원서접수 기간이 짧아(약 1주) 교육청 공고를 미리 확인하세요.',
      table: {
        title: '시험 과목',
        head: ['구분', '필수', '선택'],
        rows: [
          ['초졸', '국어·사회·수학·과학', '도덕·체육·음악·미술·실과·영어 중 2'],
          ['중졸', '국어·수학·영어·사회·과학', '도덕·기술가정·체육·음악·미술·정보 중 1'],
          ['고졸', '국어·수학·영어·사회·과학·한국사', '도덕·기술가정·체육·음악·미술 중 1']
        ]
      },
      verifiedQuarter: Q,
      localOverrides: {
        seoul: '서울: 서울특별시교육청이 연 2회 시행. 원서접수는 교육청 누리집 온라인 또는 지정 장소.',
        gyeonggi: '경기: 경기도교육청 공고 기준 1회 원서 2.9.~2.13., 시험 4.4., 합격자 5.8.(2026년 1회). 응시수수료 무료였어요.',
        default: '전국 공통: 시·도교육청마다 일정·수수료가 달라요. 거주지 교육청 공고를 확인하세요.'
      }
    },

    {
      id: 'work_study',
      supportType: 'inkind',
      status: 'always',
      name: '일학습병행',
      categories: ['훈련', '자격증'],
      stages: ['train', 'cert'],
      stageLabel: '만 15세 이상 취업희망자·재직자',
      ageMin: 15,
      ageMax: 64,
      statusTypes: ['jobseeker', 'worker'],
      incomeTypes: ['none', 'basic', 'median120', 'median180'],
      regionScope: 'all',
      amountWon: 3600000,
      timing: '기업·과정별 수시 모집',
      summary: '기업에 먼저 채용되고, 일하면서 배우고, 평가를 통과하면 자격(학위)을 받는 제도.',
      benefit:
        '학습근로자는 훈련지원금 월 20만 원을 받고, 최종평가에 합격하면 월 20만 원 × 훈련기간(총 360만 원 한도)을 더 받습니다. 기업에는 훈련비(OJT 4,000원·Off-JT 6,500원 × 시간), 기업현장교사 수당 등이 지원돼요.',
      highlights: ['월 20만 원 + 자격 취득'],
      channel: '한국산업인력공단 · 일학습병행 포털(pdms.ncs.go.kr)',
      officialUrl: 'https://pdms.ncs.go.kr',
      urlLabel: '일학습병행 포털',
      docs: [
        { label: '훈련근로계약서', type: 'required', note: '기업과 학습근로자가 체결.' },
        { label: '기업의 참여신청서·현장실사', type: 'check', note: '기업이 학습기업으로 지정되어야 해요.' }
      ],
      overlapTags: ['국민내일배움카드 훈련과 동시 수강 제한', '청년일자리도약장려금과는 별개'],
      ageRules: ['재직단계는 훈련 시작일 기준 1년 이내 채용된 근로자', '재학단계는 특성화고 2~3학년·전문대·4년제 최종학년'],
      caution:
        '기업이 학습기업으로 지정돼야 시작할 수 있어요. 채용 공고에 일학습병행이 적혀 있는지 확인하고, 훈련기간 중 임금·근로조건을 계약서로 확인하세요.',
      verifiedQuarter: Q,
      localOverrides: { default: '전국 공통: 일학습병행 포털에서 모집 중인 학습기업을 찾을 수 있어요.' }
    },

    {
      id: 'national_training',
      supportType: 'inkind',
      status: 'always',
      name: '국가기간·전략산업직종훈련',
      categories: ['훈련'],
      stages: ['train'],
      stageLabel: '내일배움카드 보유 구직자',
      ageMin: 15,
      ageMax: 74,
      statusTypes: ['jobseeker'],
      incomeTypes: ['none', 'basic', 'median120', 'median180'],
      regionScope: 'all',
      amountWon: 2400000,
      timing: '과정별 수시 모집',
      summary: '취업이 잘 되는 직종을 길게(6개월~1년) 무료로 배우고 훈련장려금도 받는 국비 과정.',
      benefit:
        '훈련비의 90% 이상을 지원하고(본인부담 최대 60만 원), 140시간 이상 과정은 출석률 80% 이상일 때 훈련장려금 월 최대 20만 원을 받습니다. 총 350시간 이상이면 특별훈련수당이 더해집니다.',
      highlights: ['훈련비 90% + 월 20만 원'],
      channel: '고용24 훈련과정 검색',
      officialUrl: 'https://www.work24.go.kr',
      urlLabel: '고용24 국가기간·전략산업직종훈련',
      docs: [
        { label: '국민내일배움카드', type: 'required' },
        { label: '구직 신청', type: 'required' },
        { label: '훈련 진단·상담', type: 'check' }
      ],
      overlapTags: ['KDT·특화훈련과 계좌 사용이 겹칩니다'],
      ageRules: ['내일배움카드 발급 대상과 같아요', '과정별로 학력·경력 요건이 있을 수 있어요'],
      caution:
        '훈련기간이 길어 생활비가 필요해요. 장려금만으로 생활이 어렵다면 국민취업지원제도 구직촉진수당을 함께 검토하세요(중복 지급 제한 확인).',
      verifiedQuarter: Q,
      localOverrides: { default: '전국 공통: 고용24에서 직종·지역으로 검색할 수 있어요.' }
    },

    {
      id: 'saeil',
      supportType: 'inkind',
      status: 'always',
      name: '새일센터 직업교육훈련',
      categories: ['훈련', '지원금'],
      stages: ['train'],
      stageLabel: '취·창업을 원하는 여성',
      ageMin: 19,
      ageMax: 79,
      statusTypes: ['jobseeker', 'worker'],
      incomeTypes: ['none', 'basic', 'median120', 'median180'],
      regionScope: 'all',
      amountWon: 400000,
      timing: '센터별 연중 모집 (과정마다 접수 기간)',
      summary: '경력이 끊긴 여성이 지역 기업이 원하는 직무를 무료로 배우고 취업까지 연결되는 과정.',
      benefit:
        '2026년 전국 159개 새일센터가 744개 과정을 운영하며 교육비는 전액 무료입니다. 성실히 수료하면 참여촉진수당을 최대 40만 원까지 받고, 취업상담·인턴십·취업연계가 이어집니다. AI 활용, 지역핵심산업, 기업맞춤형 과정이 늘었어요.',
      highlights: ['교육비 전액 무료 + 40만 원'],
      channel: '새일센터 누리집(saeil.mogef.go.kr) · 1544-1199',
      officialUrl: 'https://saeil.mogef.go.kr',
      urlLabel: '여성새로일하기센터',
      docs: [
        { label: '직업교육훈련 신청서(자기소개서 포함)', type: 'required' },
        { label: '신분증 사본·사진', type: 'required' },
        { label: '구직 신청', type: 'check', note: '센터에서 함께 접수해요.' }
      ],
      overlapTags: ['국민내일배움카드 훈련과 같은 기간 중복 수강 제한'],
      ageRules: ['취·창업을 원하는 여성(경력보유여성 우선)', '직무전환이 필요한 재직여성도 참여 가능'],
      caution:
        '과정마다 접수 기간이 짧아요(2주 안팎). 관심 직종이 있으면 센터 알림을 신청해 두세요. 출석 80%를 못 채우면 수료가 안 됩니다.',
      verifiedQuarter: Q,
      localOverrides: {
        seoul: '서울: 동작새일센터·서울남부권 센터에서 사무·회계, 사회복지, AI 활용 과정을 운영해요. 1544-1199로 관할 센터를 확인하세요.',
        gyeonggi: '경기: 수원 등 권역 새일센터에서 사무·회계, 제조·품질, 창업 과정을 운영해요. 경기 지역 과정은 saeil.mogef.go.kr에서 검색하세요.',
        default: '전국 공통: saeil.mogef.go.kr에서 지역·직종으로 과정을 검색할 수 있어요.'
      }
    },

    {
      id: 'work_scholarship',
      supportType: 'loan',
      status: 'always',
      name: '국가근로장학금',
      categories: ['근로', '장학'],
      stages: ['tuition'],
      stageLabel: '학자금 지원 9구간 이하 재학생',
      ageMin: 17,
      ageMax: 45,
      statusTypes: ['student'],
      incomeTypes: ['basic', 'median120', 'median180'],
      regionScope: 'all',
      amountWon: 6000000,
      timing: '1학기·2학기별 1·2차 신청 (예: 2학기 1차 5.22.~6.22.)',
      summary: '학교 안팎에서 일한 시간만큼 장학금을 받는 근로장학. 시간당 1만 원대.',
      benefit:
        '2026년 시급은 교내 10,320원, 교외 12,790원입니다. 1일 8시간, 학기 중 월 80시간(방학 중 주 40시간), 학기당 640시간까지 인정. 장애대학생·다자녀·가족돌봄청년 등은 학기당 최대 800시간까지 가능해요.',
      highlights: ['시급 10,320~12,790원'],
      channel: '한국장학재단(kosaf.go.kr) 신청 후 대학 선발',
      officialUrl: 'https://www.kosaf.go.kr',
      urlLabel: '한국장학재단 국가근로장학금',
      docs: [
        { label: '국가근로장학금 신청', type: 'required' },
        { label: '학자금 지원구간 산정·가구원 동의', type: 'required' },
        { label: '성적 기준 확인', type: 'check', note: '직전 학기 C0(70점) 이상.' }
      ],
      overlapTags: ['교내·교외 근로 동시 배정 불가', '다른 근로장학과 중복 제한'],
      ageRules: ['참여대학 재학생, 학자금 지원 9구간 이하, 성적 C0 이상', '신입생·편입생은 첫 학기 성적 기준 미적용'],
      caution:
        '신청 기간이 지나면 학기 중에는 다시 신청할 수 없어요. 방학 집중근로를 원하면 1·2차 신청 기간에 미리 신청해야 합니다.',
      verifiedQuarter: Q,
      localOverrides: { default: '전국 공통: 소속 대학이 참여대학이어야 하고, 선발은 대학 자체 기준으로 이뤄집니다.' }
    },

    {
      id: 'credit_bank',
      supportType: 'inkind',
      status: 'always',
      name: '학점은행제',
      categories: ['학점', '평생학습'],
      stages: ['school'],
      stageLabel: '학위가 필요한 성인',
      ageMin: 19,
      ageMax: 79,
      statusTypes: ['jobseeker', 'worker', 'parent'],
      incomeTypes: ['none', 'basic', 'median120', 'median180'],
      regionScope: 'all',
      amountWon: 0,
      timing: '연중 (학점은행제 평가인정 기관 학기)',
      summary: '대학에 다니지 않아도 학점을 모아 전문학사·학사 학위를 받는 제도.',
      benefit:
        '학사 학위는 140학점(전공 60·교양 30·일반선택 50), 전문학사는 80학점(전공 45·교양 15·일반선택 20)을 채우면 됩니다. 자격증, 시간제·원격 수업, 독학사 시험으로도 학점을 인정받을 수 있어요. 학위 취득 시 학사학위는 교육부장관 명의로 발급됩니다.',
      highlights: ['학점으로 학위 취득'],
      channel: '국가평생교육진흥원 학점은행제(1600-0400)',
      officialUrl: 'https://www.cb.or.kr',
      urlLabel: '학점은행제 누리집',
      docs: [
        { label: '학점은행제 학습자 등록', type: 'required', note: '등록비가 있어요(연 1회).' },
        { label: '학점인정 신청', type: 'required', note: '평가인정 학습과정·자격증별로 인정 학점이 달라요.' },
        { label: '최종학력 증명서', type: 'required', note: '고졸 이상 확인.' }
      ],
      overlapTags: ['평생교육이용권으로 평가인정 강좌 수강 가능', '방송통신대·사이버대와 별개 제도'],
      ageRules: ['고등학교 졸업 이상이면 학습자 등록 가능', '전공별로 필요한 학점 구성이 달라요'],
      caution:
        '아무 강좌나 학점으로 인정되지는 않아요. 평가인정 학습과정인지, 전공·교양 구분이 맞는지 먼저 확인하세요. 인정 학점은 기관·자격증마다 다릅니다.',
      table: {
        title: '학위별 필요 학점',
        head: ['학위', '총 학점', '전공', '교양'],
        rows: [
          ['전문학사', '80', '45', '15'],
          ['학사', '140', '60', '30']
        ]
      },
      verifiedQuarter: Q,
      localOverrides: {
        default: '전국 공통: 학점은행제 누리집에서 평가인정 기관·강좌를 확인할 수 있어요. 오프라인 수업은 지역 교육원에서 열립니다.'
      }
    },

    {
      id: 'local_lifelong',
      supportType: 'inkind',
      status: 'always',
      name: '우리 동네 평생학습',
      categories: ['평생학습'],
      stages: ['life'],
      stageLabel: '지역 주민 누구나',
      ageMin: 6,
      ageMax: 79,
      statusTypes: ['jobseeker', 'worker', 'student', 'parent'],
      incomeTypes: ['none', 'basic', 'median120', 'median180'],
      regionScope: 'all',
      amountWon: 0,
      timing: '분기별 모집 (3·6·9·12월)',
      summary: '구청 평생학습관·주민자치 프로그램으로 자격증·어학·취미를 무료나 재료비만 내고 배워요.',
      benefit:
        '지자체 평생학습관과 주민자치센터가 분기마다 강좌를 열고, 수강료는 무료이거나 재료비 정도만 받는 경우가 많습니다. 전국 강좌는 평생교육이용권 누리집(lllcard.kr)의 사용기관 검색과 국가평생교육진흥원(1600-0400)에서 확인할 수 있고, 서울은 서울시평생학습포털(sll.seoul.go.kr), 경기는 경기도평생교육진흥원(031-547-6500)에서 지역 강좌를 한 번에 검색할 수 있어요.',
      highlights: ['무료~소액 평생학습 강좌'],
      channel: '거주지 시·군·구 평생교육 부서 · 시·도 평생교육진흥원 · lllcard.kr',
      officialUrl: 'https://www.lllcard.kr',
      urlLabel: '평생교육이용권 누리집(전국)',
      docs: [
        { label: '없음', type: 'check', note: '포털 회원가입 후 강좌별로 신청.' },
        { label: '수강료·재료비', type: 'conditional', note: '강좌마다 달라요.' }
      ],
      overlapTags: ['평생교육이용권 사용기관과 겹치는 강좌가 많아요'],
      ageRules: ['지역 주민 누구나(강좌·프로그램별 대상 상이)', '일부 강좌는 60세 이상·학부모 등 우선'],
      caution:
        '인기 강좌는 접수 시작 몇 분 만에 마감돼요. 알림 신청을 해 두고, 재료비가 있는 강좌는 환불 규정을 확인하세요.',
      verifiedQuarter: Q,
      localOverrides: {
        seoul: '서울: 동작·관악·서초구 평생학습관과 주민자치센터 프로그램을 구청 교육지원과 공지에서 확인하세요. 서울시평생학습포털(sll.seoul.go.kr)에서도 검색돼요.',
        gyeonggi: '경기: 시·군 평생학습관과 주민자치센터 프로그램을 경기도평생교육진흥원(031-547-6500)과 경기도평생학습포털에서 통합 검색하세요.',
        default: '전국 공통: 거주지 구청 평생교육 부서에 분기 강좌표를 요청하면 가장 정확해요.'
      }
    }
  ];

  return { POLICIES: POLICIES };
});
