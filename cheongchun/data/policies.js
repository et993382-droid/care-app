/**
 * 늘품청춘 — 정책 데이터 (2026 Q4 검수, 2026-12-15 · 웹 검색 교차 확인)
 * stages: work(취업·일경험) | housing(주거) | finance(금융·자산) | life(생활·교통) | culture(문화·마음)
 * statusTypes: jobseeker | worker | student | founder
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
      id: 'youth_future_saving',
      supportType: 'cash',
      status: 'open',
      name: '청년미래적금',
      icon: 'coin',
      tone: 'butter',
      categories: ['자산', '금융'],
      stages: ['finance'],
      stageLabel: '만 19~34세 청년',
      ageMin: 19,
      ageMax: 34,
      statusTypes: ['jobseeker', 'worker', 'student', 'founder'],
      incomeTypes: ['none', 'basic', 'median120', 'median180'],
      regionScope: 'all',
      amountWon: 2160000,
      timing: '2026년 6월 출시 · 반기별 모집 (2차 10.7.~10.16. 신청)',
      summary: '청년도약계좌를 잇는 3년 만기 적금. 정부기여금과 비과세로 목돈을 만듭니다.',
      benefit:
        '월 1천 원에서 50만 원까지 자유롭게 넣고 3년 만기에 받습니다. 정부기여금은 일반형 납입액의 6%, 우대형 12%(중소기업 신규·재직 청년, 연매출 1억 원 이하 소상공인)이고 이자소득은 비과세입니다. 총급여가 6,000만 원을 넘는 구간(7,500만 원 이하)은 정부기여금 없이 비과세만 적용됩니다. 소득 요건은 총급여 7,500만 원 이하(종합소득 6,300만 원) 또는 연매출 3억 원 이하 소상공인이면서 가구 중위소득 200% 이하(맞벌이 2인 가구는 250%)입니다.',
      highlights: ['정부기여금 최대 12% + 비과세'],
      channel: '취급은행 앱·영업점 (서민금융진흥원 안내)',
      officialUrl: 'https://www.fsc.go.kr',
      urlLabel: '금융위원회 청년미래적금 안내',
      docs: [
        { label: '신분증', type: 'required' },
        { label: '소득 확인(국세청 확정소득)', type: 'check', note: '직전년도 소득으로 심사해요.' },
        { label: '병적증명서', type: 'conditional', note: '병역기간을 빼고 나이를 계산할 때.' },
        { label: '중소기업 재직·신규 취업 증빙', type: 'conditional', note: '우대형(12%) 신청 시.' }
      ],
      overlapTags: ['청년도약계좌와 중복 가입 불가', '청년내일저축계좌와 중복 불가'],
      ageRules: [
        '만 19~34세(병역 이행 기간 최대 6년은 나이 계산에서 제외)',
        '청년도약계좌 가입자는 특별중도해지로 갈아타기 가능(2026년 최초 가입 기간(6~8월)과 2차 가입 기간(10~11월) 한정)',
        '만기 후에도 청년미래적금 재가입은 안 돼요'
      ],
      caution:
        '청년도약계좌 신규 가입은 2025년 12월 31일로 끝났어요. 이미 가입했다면 만기까지 혜택이 유지되니 해지하지 마세요. 모집은 반기별로만 열립니다.',
      table: {
        title: '청년미래적금 vs 청년도약계좌',
        head: ['구분', '청년미래적금', '청년도약계좌'],
        rows: [
          ['만기', '3년', '5년'],
          ['월 납입', '최대 50만 원', '최대 70만 원'],
          ['정부기여금', '6% / 우대 12%', '소득구간별 3~6%'],
          ['비과세', '이자소득 면제', '이자소득 면제']
        ]
      },
      verifiedQuarter: Q,
      localOverrides: {
        default: '전국 공통: 우리·KB국민·신한·하나·NH농협 등 취급은행에서 가입. 모집 일정은 은행 앱 공지로 확인하세요.'
      }
    },

    {
      id: 'youth_tomorrow_account',
      supportType: 'cash',
      status: 'closed',
      name: '청년내일저축계좌',
      icon: 'piggy',
      tone: 'peach',
      categories: ['자산', '지원금'],
      stages: ['finance'],
      stageLabel: '만 15~39세 저소득 근로청년',
      ageMin: 15,
      ageMax: 39,
      statusTypes: ['jobseeker', 'worker'],
      incomeTypes: ['basic'],
      regionScope: 'all',
      amountWon: 10800000,
      timing: '연 1회 모집 (2026년 5.4.~5.20.)',
      summary: '매달 10만 원 저축하면 정부가 30만 원을 함께 넣어 주는 3년짜리 통장.',
      benefit:
        '기준중위소득 50% 이하 가구의 만 15~39세 청년이 월 10만 원 이상 근로·사업소득이 있으면 신청할 수 있습니다. 본인 저축액(월 10~50만 원)에 정부지원금 월 30만 원을 매칭해 3년 만기 때 1,440만 원과 이자(최대 연 5%)를 받아요. 2026년에는 2만 4,145명을 선정했습니다.',
      highlights: ['3년 1,440만 원 + 이자'],
      channel: '복지로 또는 주소지 읍·면·동 주민센터',
      officialUrl: 'https://hope.welfareinfo.or.kr',
      urlLabel: '자산형성포털',
      docs: [
        { label: '사회보장급여 신청서', type: 'required' },
        { label: '신분증·본인 명의 통장', type: 'required' },
        { label: '소득·재산 확인 서류', type: 'required', note: '근로·사업소득 증빙.' },
        { label: '자립역량교육 10시간 이수', type: 'check', note: '만기 지급 요건.' },
        { label: '자금사용계획서', type: 'check', note: '만기 지급 요건.' }
      ],
      overlapTags: ['청년미래적금과 중복 불가', '희망저축계좌 등 다른 자산형성사업과 중복 불가'],
      ageRules: [
        '만 15~39세, 가구 소득인정액 기준중위 50% 이하',
        '월 10만 원 이상 근로·사업소득',
        '2026년부터 차상위 초과(중위 50~100%) 신규 모집은 중단'
      ],
      caution:
        '3년 중 최소 24개월은 저축해야 만기금을 받아요. 실직 등으로 어려우면 적립 중지(최대 12개월)를 신청하세요. 군 입대·출산·육아는 특별적립중지로 최대 2년 늘릴 수 있습니다.',
      verifiedQuarter: Q,
      localOverrides: {
        seoul: '서울: 동 주민센터 접수 후 소득·재산 조사. 하나은행에서 통장 개설.',
        default: '전국 공통: 복지로 온라인 신청 또는 주민센터 방문. 선정 후 하나은행에서 통장을 만듭니다.'
      }
    },

    {
      id: 'youth_rent',
      supportType: 'inkind',
      status: 'closed',
      name: '청년월세 지원',
      categories: ['주거', '지원금'],
      stages: ['housing'],
      stageLabel: '만 19~34세 독립거주 무주택 청년',
      ageMin: 19,
      ageMax: 34,
      statusTypes: ['jobseeker', 'worker', 'student', 'founder'],
      incomeTypes: ['basic', 'median120'],
      regionScope: 'all',
      amountWon: 4800000,
      timing: '2026.3.30.~5.29. 접수 (2027년 일정 미정)',
      summary: '부모와 따로 사는 무주택 청년에게 월세를 최대 24개월, 월 20만 원까지 지원.',
      benefit:
        '실제 내는 월세의 최대 20만 원을 월 단위로 지원합니다(보증금·관리비 제외). 2026년 신규 수혜자는 전국 6만 명 규모이고, 2026년 선정자는 2028년 12월까지 24회까지 받을 수 있어요. 5월분부터 소급 지급됩니다.',
      highlights: ['월 최대 20만 원 · 24개월'],
      channel: '복지로 또는 주소지 행정복지센터',
      officialUrl: 'https://www.bokjiro.go.kr',
      urlLabel: '복지로 청년월세 지원',
      docs: [
        { label: '월세지원 신청서·확인서·소득재산 신고서', type: 'required' },
        { label: '임대차계약서(전대차는 등기부등본·건축물대장 추가)', type: 'required' },
        { label: '최근 3개월 월세 이체 내역', type: 'required' },
        { label: '가족관계증명서·주민등록등본(원가구 포함)', type: 'required' },
        { label: '본인 명의 통장사본', type: 'required' },
        { label: '전입신고', type: 'check', note: '임차 건물에 전입돼 있어야 해요.' }
      ],
      overlapTags: ['지자체 청년월세 사업과 중복 불가(서울시 청년월세 등)', '주거급여를 받으면 월차임분은 제외'],
      ageRules: [
        '만 19~34세(2026년 신청은 1991~2007년생), 부모와 별도 거주 무주택',
        '청년가구 소득 기준중위 60% 이하 + 원가구 100% 이하',
        '청년가구 재산 1억 2,200만 원, 원가구 4억 7,000만 원 이하',
        '2026년 신규 모집부터 청약통장 가입 요건은 폐지'
      ],
      caution:
        '부모 소득까지 함께 봅니다. 원가구와 별도보장가구로 인정되면 청년가구 소득만 봐요. 임차보증금 5천만 원·월세 60만 원(환산 시 70만 원) 이하 주택이어야 합니다.',
      table: {
        title: '2026년 지원 조건',
        head: ['구분', '기준'],
        rows: [
          ['지원 금액', '월 최대 20만 원 (실제 월세 한도)'],
          ['지원 기간', '최대 24회 (2028년 12월까지)'],
          ['청년가구 소득', '기준중위 60% 이하'],
          ['원가구 소득', '기준중위 100% 이하']
        ]
      },
      verifiedQuarter: Q,
      localOverrides: {
        seoul: '서울: 복지로 또는 동 주민센터에서 신청하고 서울시 청년월세지원(월 20만·12개월)과는 중복 수령할 수 없어요.',
        gyeonggi: '경기: 복지로 신청, 시·군 담당 부서 심사. 경기도 청년월세 사업과 중복 확인 필요.',
        default: '전국 공통: 복지로 온라인 신청(본인 인증) 또는 주민센터 방문. 심사에 2~3주 걸립니다.'
      }
    },

    {
      id: 'housing_dream_account',
      supportType: 'loan',
      status: 'always',
      name: '청년 주택드림 청약통장',
      icon: 'shield',
      tone: 'sky',
      categories: ['주거', '자산'],
      stages: ['housing', 'finance'],
      stageLabel: '만 19~34세 무주택 청년',
      ageMin: 19,
      ageMax: 34,
      statusTypes: ['jobseeker', 'worker', 'student', 'founder'],
      incomeTypes: ['none', 'basic', 'median120', 'median180'],
      regionScope: 'all',
      amountWon: 0,
      timing: '상시 가입 (2028.12.31.까지)',
      summary: '일반 청약저축보다 금리가 높고 비과세·소득공제까지 되는 청년 전용 청약통장.',
      benefit:
        '월 2만 원에서 100만 원까지 넣을 수 있고, 2년 이상 유지하면 납입원금 5,000만 원까지 최대 연 4.5% 금리가 적용됩니다. 이자소득 500만 원까지 비과세(총급여 3,600만 원 이하 등 요건), 연 납입액 300만 원의 40% 소득공제. 2026년 11월 30일부터 가입 소득 기준이 연 7,000만 원 이하로 완화됐어요.',
      highlights: ['최대 연 4.5% + 비과세'],
      channel: '주택도시기금 취급은행(우리·KB국민·신한·하나·NH농협 등)',
      officialUrl: 'https://nhuf.molit.go.kr',
      urlLabel: '주택도시기금 청년 주택드림 청약통장',
      docs: [
        { label: '신분증', type: 'required' },
        { label: '소득확인증명서(청년우대형 가입·과세특례용)', type: 'required' },
        { label: '병적증명서', type: 'conditional', note: '병역기간 차감.' },
        { label: '무주택확인서', type: 'conditional', note: '소득공제를 받으려면 다음 연도 2월 말까지 제출.' }
      ],
      overlapTags: ['주택청약종합저축과 1인 1계좌(전환 가능)', '기존 통장의 가입기간·납입 회차는 그대로 인정'],
      ageRules: [
        '만 19~34세 무주택자(병역 최대 6년 차감)',
        '직전년도 총급여 7,000만 원 이하(2026.11.30.부터)',
        '청약에 당첨된 계좌는 전환 불가'
      ],
      caution:
        '2년을 채우지 못하면 우대금리를 못 받아요. 비과세는 총급여 3,600만 원 이하 요건이 따로 있으니 가입 전에 확인하세요.',
      verifiedQuarter: Q,
      localOverrides: { default: '전국 공통: 취급은행 영업점 또는 비대면 채널. 기존 청약통장은 전환 신규로 옮길 수 있어요.' }
    },

    {
      id: 'jeonse_loan',
      supportType: 'loan',
      status: 'always',
      name: '청년전용 버팀목 전세자금대출',
      icon: 'loan',
      tone: 'lavender',
      categories: ['주거', '금융'],
      stages: ['housing'],
      stageLabel: '만 19~34세 무주택 세대주',
      ageMin: 19,
      ageMax: 34,
      statusTypes: ['jobseeker', 'worker', 'student', 'founder'],
      incomeTypes: ['basic', 'median120', 'median180'],
      regionScope: 'all',
      amountWon: 0,
      timing: '연중 상시 (기금e든든·취급은행)',
      summary: '전세보증금의 80%까지, 연 2%대 금리로 빌리는 청년 전용 전세대출.',
      benefit:
        '보증금 3억 원 이하·전용 85㎡ 이하 주택에 대해 최대 1억 5천만 원(보증금의 80% 이내, 만 25세 미만 단독세대주 1억 2천만 원)까지 빌립니다. 금리는 부부합산 소득에 따라 연 2.2~3.3%, 우대 적용 시 최저 연 1.0%. 2년 단위로 최장 10년까지 연장됩니다.',
      highlights: ['최대 1억 5천만 원 · 연 2.2~3.3%'],
      channel: '기금e든든 또는 수탁은행(우리·KB국민·신한·하나·NH농협)',
      officialUrl: 'https://nhuf.molit.go.kr',
      urlLabel: '주택도시기금 청년전용 버팀목',
      docs: [
        { label: '신분증·주민등록등본(세대주 확인)', type: 'required' },
        { label: '임대차계약서·계약금 5% 이상 납부 영수증', type: 'required' },
        { label: '소득금액증명원·원천징수영수증', type: 'required' },
        { label: '자산 심사 동의서', type: 'check' }
      ],
      overlapTags: ['전세자금대출 중복 불가(대환은 가능)', '공공임대 거주 시 제한'],
      ageRules: [
        '만 19~34세 무주택 세대주(예비 세대주 포함)',
        '부부합산 연소득 5,000만 원 이하, 순자산 3억 4,500만 원 이하',
        '신혼 7,500만 원, 2자녀 이상·혁신도시 이전 공공기관 등 6,000만 원까지 완화'
      ],
      caution:
        '2025년 6월 27일 이후 계약한 집은 한도가 2억 원에서 1억 5천만 원으로 줄었어요. 예전 글의 2억 원 조건과 헷갈리지 마세요.',
      table: {
        title: '2026년 소득구간별 기본금리',
        head: ['부부합산 연소득', '금리'],
        rows: [
          ['2,000만 원 이하', '연 2.2%'],
          ['2,000만~4,000만 원', '연 2.5%'],
          ['4,000만~6,000만 원', '연 2.9%'],
          ['6,000만~7,500만 원(신혼 등)', '연 3.3%']
        ]
      },
      verifiedQuarter: Q,
      localOverrides: { default: '전국 공통: 기금e든든에서 한도·금리를 먼저 조회하고 은행에서 실행하세요.' }
    },

    {
      id: 'kua_1',
      supportType: 'cash',
      status: 'always',
      name: '국민취업지원제도 Ⅰ유형',
      categories: ['취업', '지원금'],
      stages: ['work'],
      stageLabel: '만 15~69세 저소득 구직자',
      ageMin: 15,
      ageMax: 69,
      statusTypes: ['jobseeker'],
      incomeTypes: ['basic', 'median120'],
      regionScope: 'all',
      amountWon: 3600000,
      timing: '상시 신청 (고용24·고용센터)',
      summary: '구직활동을 성실히 하면 매달 60만 원씩 6개월, 최대 360만 원을 받는 취업지원 제도.',
      benefit:
        '2026년 1월부터 구직촉진수당이 월 50만 원에서 60만 원으로 올랐습니다(6개월, 최대 360만 원). 부양가족(18세 이하·70세 이상·중증장애인) 1인당 월 10만 원, 최대 40만 원 추가. 취업지원 프로그램과 직업훈련도 함께 받아요.',
      highlights: ['월 60만 원 × 6개월'],
      channel: '고용24(work24.go.kr) 또는 거주지 고용센터',
      officialUrl: 'https://www.work24.go.kr',
      urlLabel: '고용24 국민취업지원제도',
      docs: [
        { label: '신청서·개인정보 동의서', type: 'required' },
        { label: '구직 신청', type: 'required' },
        { label: '소득·재산 확인', type: 'check', note: '행정정보로 확인.' },
        { label: '취업경험 증빙', type: 'conditional', note: '최근 2년 100일 또는 800시간 확인.' }
      ],
      overlapTags: ['구직급여(실업급여) 수급 중이거나 종료 후 6개월 미만이면 참여 불가', '국민내일배움카드와 함께 사용 가능'],
      ageRules: [
        '요건심사형: 중위 60% 이하·재산 4억 원 이하(청년 5억) + 최근 2년 100일 또는 800시간 취업경험',
        '청년 선발형: 만 15~34세, 중위 120% 이하·재산 5억 원 이하',
        '청년은 병역기간을 더해 최대 37세까지 인정'
      ],
      caution:
        '수당은 취업활동계획을 세우고 이행보고서를 내야 지급돼요. 정당한 사유 없이 3회 중단되면 남은 수당이 소멸합니다.',
      table: {
        title: '2026년 Ⅰ유형 요건',
        head: ['구분', '소득', '재산', '취업경험'],
        rows: [
          ['요건심사형', '중위 60% 이하', '4억 원 이하(청년 5억)', '2년 내 100일 또는 800시간'],
          ['청년 선발형', '중위 120% 이하', '5억 원 이하', '미충족 가능']
        ]
      },
      verifiedQuarter: Q,
      localOverrides: {
        seoul: '서울: 서울동부지청·상도동 고용복지플러스센터에서 상담·신청.',
        default: '전국 공통: 고용24 온라인 신청 후 관할 고용센터 상담. 예산에 따라 Ⅰ유형 선발이 제한될 수 있어요.'
      }
    },

    {
      id: 'kua_2',
      supportType: 'cash',
      status: 'always',
      name: '국민취업지원제도 Ⅱ유형',
      icon: 'work',
      tone: 'sky',
      categories: ['취업'],
      stages: ['work'],
      stageLabel: '중위 100% 이하 (청년은 소득 무관)',
      ageMin: 15,
      ageMax: 69,
      statusTypes: ['jobseeker', 'worker'],
      incomeTypes: ['basic', 'median120', 'median180', 'none'],
      regionScope: 'all',
      amountWon: 250000,
      timing: '상시 신청',
      summary: '수당은 적지만 취업상담·훈련·일경험을 폭넓게 받을 수 있는 트랙.',
      benefit:
        '취업활동계획을 세우면 참여수당 15만 원에 프로그램 참여에 따라 3~10만 원이 더해집니다. 청년은 1개월 이상 직업훈련 후 빈일자리 업종에 취업하면 훈련참여지원수당(월 최대 20만 원, 6개월)과 취업성공수당 40만 원을 받을 수 있어요.',
      highlights: ['참여수당 최대 25만 원'],
      channel: '고용24 또는 고용센터',
      officialUrl: 'https://www.work24.go.kr',
      urlLabel: '고용24 국민취업지원제도',
      docs: [
        { label: '신청서·개인정보 동의서', type: 'required' },
        { label: '구직 신청', type: 'required' },
        { label: '특정계층 확인서', type: 'conditional', note: '청년·여성가구주·결혼이민자 등.' }
      ],
      overlapTags: ['Ⅰ유형과 동시 참여 불가', '구직촉진수당과 참여수당 중복 불가'],
      ageRules: [
        'Ⅰ유형에 해당하지 않는 중위 100% 이하 가구(청년은 소득 무관)',
        '특정계층(청년, 여성가구주, 결혼이민자, 구직단념청년 등)은 소득·재산 무관'
      ],
      caution:
        'Ⅱ유형은 현금 지원이 적어요. 훈련과 일경험을 함께 설계하려면 초기 상담에서 계획을 구체적으로 세우세요.',
      verifiedQuarter: Q,
      localOverrides: { default: '전국 공통: 고용센터 상담 후 참여. 청년은 소득 기준이 없어 문턱이 낮아요.' }
    },

    {
      id: 'youth_hiring_incentive',
      supportType: 'inkind',
      status: 'always',
      name: '청년일자리도약장려금',
      categories: ['취업', '지원금'],
      stages: ['work'],
      stageLabel: '만 15~34세 취업애로청년·비수도권 취업자',
      ageMin: 15,
      ageMax: 34,
      statusTypes: ['jobseeker'],
      incomeTypes: ['none', 'basic', 'median120', 'median180'],
      regionScope: 'all',
      amountWon: 7200000,
      timing: '2026.1.26. 시행 · 상시 (기업 신청)',
      summary: '중소기업이 청년을 채용해 유지하면 기업에, 비수도권에 취업한 청년에게는 근속 인센티브를 줍니다.',
      benefit:
        '기업은 청년을 채용하고 6개월 이상 고용을 유지하면 1년간 최대 720만 원(월 60만 원)을 받습니다. 비수도권 기업에 취업한 청년은 6개월 이상 재직하면 2년간 일반 480만 원, 우대지원지역 600만 원, 특별지원지역 720만 원을 받아요(반기별 지급).',
      highlights: ['비수도권 2년 최대 720만 원'],
      channel: '기업이 고용24에서 신청 (청년은 근속 확인)',
      officialUrl: 'https://www.work24.go.kr',
      urlLabel: '고용24 청년일자리도약장려금',
      docs: [
        { label: '기업 신청서·근로계약서', type: 'required', note: '기업이 접수해요.' },
        { label: '고용보험 가입 확인', type: 'check' },
        { label: '청년 근속 확인(6개월)', type: 'check', note: '비수도권 인센티브 지급 요건.' }
      ],
      overlapTags: ['청년내일채움공제 등 다른 인건비 지원과 중복 제한', '일학습병행과는 별개'],
      ageRules: [
        '만 15~34세(병역기간 가산)',
        '수도권 유형은 취업애로청년(4개월 이상 실업·고졸 이하) 채용 기업이 대상',
        '비수도권 유형은 우선지원대상기업과 산업단지 입주 중견기업까지'
      ],
      caution:
        '신청 주체가 기업이라 청년이 직접 받는 돈이 아니에요. 입사 전에 회사가 이 장려금을 신청하는지, 근속 인센티브 요건(비수도권)을 확인하세요.',
      table: {
        title: '2026년 비수도권 청년 근속 인센티브',
        head: ['지역 구분', '2년 합계', '반기별'],
        rows: [
          ['일반 비수도권', '480만 원', '120만 원'],
          ['우대지원지역', '600만 원', '150만 원'],
          ['특별지원지역', '720만 원', '180만 원']
        ]
      },
      verifiedQuarter: Q,
      localOverrides: {
        seoul: '서울(수도권): 기업 지원만 있고 청년 근속 인센티브는 없어요.',
        gyeonggi: '경기(수도권): 기업 지원만 해당. 비수도권 취업이면 청년 인센티브 대상.',
        default: '전국 공통: 기업이 고용24에서 신청하고, 청년 인센티브는 비수도권 취업자에게만 지급됩니다.'
      }
    },

    {
      id: 'kpass',
      supportType: 'voucher',
      status: 'always',
      name: 'K-패스',
      categories: ['교통', '지원금'],
      stages: ['life'],
      stageLabel: '월 15회 이상 대중교통 이용자',
      ageMin: 19,
      ageMax: 79,
      statusTypes: ['jobseeker', 'worker', 'student', 'founder'],
      incomeTypes: ['none', 'basic', 'median120', 'median180'],
      regionScope: 'all',
      amountWon: 240000,
      timing: '연중 (카드 발급 후 회원가입)',
      summary: '대중교통을 달마다 15번 넘게 타면 교통비의 20~53%를 다음 달에 돌려받는 카드.',
      benefit:
        '월 15회 이상 이용하면 기본형(정률)은 지출액의 20%(일반), 30%(청년·2자녀·어르신), 50%(3자녀 이상), 53.3%(저소득층)를 환급합니다. 2026년부터 K-패스에 정액형(일반형·플러스형)이 더해져, 한 달 이용액이 기준금액(수도권 일반형 6만 2,000원)을 넘으면 초과분을 100% 환급하는 방식까지 함께 계산해 가장 큰 금액이 자동 적용됩니다. 2026년 4~9월 이용분에 한시 적용된 정액형 기준금액 50% 인하(반값 모두의카드)는 2026년 9월 이용분으로 끝났고, 10월 이용분부터 기준금액이 원래대로 돌아갔습니다. 출퇴근 시차시간대(05:30~06:30, 09:00~10:00, 16:00~17:00, 19:00~20:00)에는 기본형 환급률이 30%p 더해지며, 이 혜택은 2026년 12월 31일 이용분까지입니다.',
      highlights: ['청년 30% 환급'],
      channel: 'K-패스 앱·누리집(korea-pass.kr)',
      officialUrl: 'https://korea-pass.kr',
      urlLabel: 'K-패스 누리집',
      docs: [
        { label: 'K-패스 카드 발급', type: 'required', note: '카드사 앱에서 신청.' },
        { label: 'K-패스 회원가입', type: 'required' },
        { label: '없음', type: 'check', note: '청년·저소득·다자녀 유형은 가입 시 자동 적용.' }
      ],
      overlapTags: ['지자체 추가 환급과 함께 적용되는 경우가 있어요', '고속·시외버스, KTX는 미적용'],
      ageRules: [
        '청년: 만 19~34세 / 어르신: 만 65세 이상 / 2자녀·3자녀 이상: 미성년 자녀 수 기준',
        '저소득: 기초수급·차상위 (기본형 53.3%)',
        '청소년(만 13~18세): 2026년 12월 1일부터 이용 가능(일반형 기준금액 적용)'
      ],
      caution:
        '알뜰폰·일부 카드는 환급 대상이 아닐 수 있어요. 가입 첫 달은 15회를 못 채워도 환급됩니다. 정액형 기준금액과 시차시간 혜택 기간은 정부 예산에 따라 바뀌니, 환급액을 계산하기 전에 모두의카드 누리집(korea-pass.kr) 공지에서 기준금액을 확인하세요.',
      table: {
        title: '2026년 환급률',
        head: ['유형', '기본', '출퇴근 시차(4~12월)'],
        rows: [
          ['일반', '20%', '50%'],
          ['청년·2자녀·어르신', '30%', '60%'],
          ['3자녀 이상', '50%', '80%'],
          ['저소득층', '53.3%', '83.3%']
        ]
      },
      verifiedQuarter: Q,
      localOverrides: {
        seoul: '서울: 지하철·시내버스 모두 환급 대상. 일부 지자체는 추가 환급을 운영해요.',
        default: '전국 공통: korea-pass.kr에서 카드부터 발급하세요. 지자체 추가 혜택은 별도 공지 확인.'
      }
    },

    {
      id: 'culture_pass',
      supportType: 'voucher',
      status: 'closed',
      name: '청년문화예술패스',
      icon: 'ticket',
      tone: 'lavender',
      categories: ['문화', '지원금'],
      stages: ['culture'],
      stageLabel: '19~20세 청년',
      ageMin: 19,
      ageMax: 20,
      statusTypes: ['student', 'jobseeker', 'worker'],
      incomeTypes: ['none', 'basic', 'median120', 'median180'],
      regionScope: 'all',
      amountWon: 200000,
      timing: '2026.2.25.~6.30. + 추가 발급 8.10·11.23 (선착순)',
      summary: '스무 살 무렵 한 번, 공연·전시·영화·도서에 쓸 수 있는 문화 이용권.',
      benefit:
        '2006·2007년생 대한민국 청년에게 수도권 15만 원, 비수도권 20만 원을 지원합니다. NOL티켓·티켓링크·yes24·멜론티켓·메가박스·CGV·롯데시네마와 서점ON·yes24 도서에서 사용. 생애 1회 지원이고 2027년부터는 19~34세 매년 지원이 추진 중입니다.',
      highlights: ['최대 20만 원'],
      channel: '청년문화예술패스 누리집(youthculturepass.or.kr)',
      officialUrl: 'https://youthculturepass.or.kr',
      urlLabel: '청년문화예술패스',
      docs: [
        { label: '회원가입·본인인증', type: 'required', note: '별도 서류는 없어요.' },
        { label: '잔액 사용', type: 'check', note: '12월 31일까지 사용, 결제는 12/31·관람은 2027.2.28.까지 가능.' }
      ],
      overlapTags: ['다른 문화 바우처(문화누리카드 등)와 별개'],
      ageRules: ['2006~2007년생(2026년 기준 19~20세)', '2025~2026년에 이미 발급받아 사용한 사람은 제외'],
      caution:
        '예산이 지역별로 배정돼 선착순 마감됩니다. 발급 후 전액 미사용이면 회수돼요.',
      verifiedQuarter: Q,
      localOverrides: {
        seoul: '서울(수도권): 15만 원. 2026년 1차 2.25.~6.30., 추가 8.10., 11.23. 발급.',
        gyeonggi: '경기(수도권): 15만 원. 지자체 발급 일정은 누리집 공지 확인.',
        default: '전국 공통: 비수도권 거주자는 20만 원. 주민등록 주소지 기준이에요.'
      }
    },

    {
      id: 'seoul_allowance',
      supportType: 'cash',
      status: 'closed',
      name: '서울 청년수당',
      categories: ['취업', '지원금'],
      stages: ['work', 'finance'],
      stageLabel: '서울 거주 만 19~34세 미취업자',
      ageMin: 19,
      ageMax: 34,
      statusTypes: ['jobseeker'],
      incomeTypes: ['basic', 'median120', 'median180'],
      regionScope: 'seoul',
      amountWon: 3000000,
      timing: '연 2회 모집 (2026년 3.6.~3.13. 2만 명, 5.27.~5.29. 6천 명)',
      summary: '서울에 살며 취업을 준비하는 청년에게 매달 50만 원을 6개월 동안 주는 활동지원금.',
      benefit:
        '최종학력 졸업 후 미취업 상태(주 30시간 이하·3개월 이하 단기근로는 가능)인 만 19~34세 서울 거주 청년에게 월 50만 원씩 최대 6개월(300만 원)을 줍니다. 중위소득 150% 이하가 대상이고, 생애 1회만 받을 수 있어요. 참여 중 취업하면 잔여 지원금의 절반을 취업성공금으로 지급합니다.',
      highlights: ['월 50만 원 × 6개월'],
      channel: '청년몽땅정보통(youth.seoul.go.kr)',
      officialUrl: 'https://youth.seoul.go.kr',
      urlLabel: '청년몽땅정보통 청년수당',
      docs: [
        { label: '최종학력 졸업증명서(또는 수료증)', type: 'required' },
        { label: '근로계약서', type: 'conditional', note: '단기근로자만.' },
        { label: '병적증명서·주민등록초본', type: 'conditional', note: '만 35~37세 제대군인.' },
        { label: '전용 신한은행 계좌·체크카드', type: 'check', note: '선정 후 개설.' }
      ],
      overlapTags: ['서울시 청년월세·희망두배 청년통장·국민취업지원제도와 동시 참여 불가', '생애 1회'],
      ageRules: [
        '신청일 기준 서울 거주, 만 19~34세(제대군인 최대 3년 연장)',
        '최종학력 졸업(중퇴·제적·수료 포함) 후 미취업자',
        '기초수급·차상위, 재학·휴학생, 실업급여 수급자는 제외'
      ],
      caution:
        '매달 자기성장기록서를 내야 그 달 수당이 나옵니다. 마감일을 넘기면 그달부터 지급이 멈춰요.',
      table: {
        title: '2026년 모집',
        head: ['차수', '기간', '인원'],
        rows: [
          ['1차', '3.6.~3.13.', '2만 명 내외'],
          ['2차', '5.27.~5.29.', '6천 명 내외']
        ]
      },
      verifiedQuarter: Q,
      localOverrides: {
        seoul: '서울: 서울시 사업이라 거주지 요건만 충족하면 신청할 수 있어요. 청년몽땅정보통에서 온라인 접수하고, 가까운 서울청년센터(관악 등)에서 신청 도움을 받을 수 있어요.',
        default: '서울시 거주자만 신청할 수 있어요. 다른 지역은 지역 청년수당·구직활동지원을 확인하세요.'
      }
    },

    {
      id: 'youth_mind',
      supportType: 'inkind',
      status: 'always',
      name: '청년마음건강지원',
      icon: 'heart',
      tone: 'peach',
      categories: ['마음', '지원금'],
      stages: ['culture'],
      stageLabel: '만 19~34세 청년 (서울은 39세)',
      ageMin: 19,
      ageMax: 39,
      statusTypes: ['jobseeker', 'worker', 'student', 'founder'],
      incomeTypes: ['none', 'basic', 'median120', 'median180'],
      regionScope: 'all',
      amountWon: 630000,
      timing: '연중 (지자체 분기 모집 · 서울은 1·3·7·9월)',
      summary: '소득 기준 없이 전문 심리상담 10회를 국가가 90% 부담해 주는 바우처.',
      benefit:
        'A형(회당 6만 원)은 본인 6,000원, B형(회당 7만 원)은 본인 7,000원만 내고 10회 상담을 받습니다. 사전·사후 심리검사 2회가 포함되고, 기초수급·차상위와 자립준비청년은 본인부담이 면제됩니다. 서울시 사업은 만 39세까지, 1:1 자기이해 상담 6회기와 검사 2종을 제공합니다.',
      highlights: ['심리상담 10회 · 본인부담 10%'],
      channel: '복지로 또는 주소지 행정복지센터 (서울은 청년몽땅정보통)',
      officialUrl: 'https://www.bokjiro.go.kr',
      urlLabel: '복지로 청년마음건강지원',
      docs: [
        { label: '사회보장급여(사회서비스이용권) 신청서', type: 'required' },
        { label: '서비스 이용자 준수사항 동의서', type: 'required' },
        { label: '자립준비청년·정신건강복지센터 연계 확인서', type: 'conditional', note: '우선 지원 대상.' }
      ],
      overlapTags: ['전국민 마음투자 지원사업 등 다른 상담 바우처와 중복 불가', '1인 1회(10회) 기본, 고위험군은 연장 가능'],
      ageRules: [
        '만 19~34세(지자체 조례에 따라 39세까지), 소득·재산 기준 없음',
        '우선 지원: 자립준비청년, 정신건강복지센터 연계 청년',
        '중증 정신질환·자살 위기 등은 의료기관 우선 연계'
      ],
      caution:
        '상담사 배정까지 시간이 걸려요. 신청 후 검사를 미루면 참여가 취소될 수 있습니다. 서울시 사업과 전국 사업은 별개라 중복 참여가 안 됩니다.',
      verifiedQuarter: Q,
      localOverrides: {
        seoul: '서울: 청년몽땅정보통에서 서울시 청년 마음건강 지원(만 19~39세, 6회기) 신청. 연 4회 모집.',
        default: '전국 공통: 복지로에서 청년마음건강지원 신청 후 거주지 시·군·구가 선정. 기관은 사회서비스 전자바우처에서 검색.'
      }
    },

    {
      id: 'hope_account',
      supportType: 'cash',
      status: 'closed',
      name: '희망두배 청년통장',
      icon: 'bank',
      tone: 'mint',
      categories: ['자산', '지원금'],
      stages: ['finance'],
      stageLabel: '서울 거주 만 18~34세 근로청년',
      ageMin: 18,
      ageMax: 34,
      statusTypes: ['worker'],
      incomeTypes: ['basic', 'median120'],
      regionScope: 'seoul',
      amountWon: 5400000,
      timing: '2026.6.8.~6.19. 모집 · 11.3. 발표',
      summary: '매달 15만 원을 저축하면 서울시가 같은 금액을 더해 주는 2·3년 만기 통장.',
      benefit:
        '월 15만 원을 저축하면 15만 원을 매칭해 2년 720만 원, 3년 1,080만 원을 만기 적립금으로 받습니다(이자 별도). 서울 거주 만 18~34세 근로청년으로 본인 소득 월 255만 원(세전) 이하, 최근 1년 내 3개월 이상 근로 증빙이 필요해요. 2026년 1만 명 모집.',
      highlights: ['3년 1,080만 원'],
      channel: '서울시 자산형성지원사업(account.welfare.seoul.kr)',
      officialUrl: 'https://account.welfare.seoul.kr',
      urlLabel: '서울시 자산형성지원사업',
      docs: [
        { label: '신청서·개인정보 동의서', type: 'required' },
        { label: '근로 증빙(4대보험 가입내역·원천징수영수증·고용임금확인서)', type: 'required' },
        { label: '주민등록등본·가족관계증명서', type: 'check', note: '공공마이데이터로 제출 가능.' },
        { label: '금융교육 연 1회 이수', type: 'check', note: '약정 기간 중.' }
      ],
      overlapTags: ['서울시 청년수당·청년월세와 동시 참여 불가', '청년내일저축계좌 등 다른 자산형성사업과 중복 불가'],
      ageRules: [
        '서울 거주 만 18~34세(1991.1.1.~2008.12.31. 출생)',
        '본인 소득 월 255만 원 이하, 부양의무자 소득 연 1억 원·재산 9억 원 미만',
        '최근 1년 내 3개월 이상 근로'
      ],
      caution:
        '적립 기간의 50% 이상 저축·근로를 지켜야 만기 매칭을 받아요. 저축 목적(주거·교육·창업·결혼)을 정하고 신청하세요.',
      verifiedQuarter: Q,
      localOverrides: {
        seoul: '서울: 서울시 사업. 계좌 개설은 우리은행 등 협약은행. 동 주민센터 상담 가능.',
        default: '서울시 거주자만 신청할 수 있어요. 다른 지역은 지역 자산형성사업(청년내일저축계좌 등)을 확인하세요.'
      }
    },

    {
      id: 'work_experience',
      supportType: 'inkind',
      status: 'open',
      name: '미래내일 일경험',
      categories: ['일경험', '취업'],
      stages: ['work'],
      stageLabel: '만 15~34세 미취업 청년',
      ageMin: 15,
      ageMax: 34,
      statusTypes: ['jobseeker', 'student'],
      incomeTypes: ['none', 'basic', 'median120', 'median180'],
      regionScope: 'all',
      amountWon: 5100000,
      timing: '2026.3.1.~2027.2.28. 사업 · 청년 신청 5~11월',
      summary: '기업에서 실제 일을 해 보면서 참여수당을 받는 청년 일경험 프로그램.',
      benefit:
        '인턴형은 주 37.5만 원(주 25시간 기준)에 체류지원비 주 5만 원(왕복 60km 이상·출석 90% 이상)이 더해집니다. 프로젝트형은 개인수당 월 40만 원과 팀지원비 월 90만 원, ESG지원형은 월 최대 100만 원. 사전직무교육 수당 1일 1만 원도 별도입니다.',
      highlights: ['인턴형 주 37.5만 원'],
      channel: '청년일경험 포털',
      officialUrl: 'https://www.work24.go.kr',
      urlLabel: '청년일경험 포털 안내',
      docs: [
        { label: '포털 회원가입·프로그램 신청', type: 'required' },
        { label: '선수교육(인턴 6시간·프로젝트 2시간)', type: 'required' },
        { label: '사전직무교육 15시간', type: 'required', note: '유사 훈련 이수 시 면제 가능.' },
        { label: '일경험 표준계약', type: 'check', note: '참여기업과 체결.' }
      ],
      overlapTags: ['국민취업지원제도와 동시 참여 가능하나 수당은 택1', '실업급여 수급 기간에는 청년지원금 미지급'],
      ageRules: [
        '만 15~34세(군 복무기간에 따라 최대 39세)',
        '미취업자(주 30시간 미만 근로는 미취업으로 봄)',
        '사업기간 중 최대 2회 참여 가능'
      ],
      caution:
        '2026년 청년 신청은 11월에 마감됐어요. 지금은 2027년 모집 공고를 기다려야 합니다. 단순 변심으로 2회 중도 이탈하면 이후 참여가 제한됩니다.',
      verifiedQuarter: Q,
      localOverrides: {
        default: '전국 공통: 청년일경험 포털에서 직무·지역으로 프로그램을 찾아 신청합니다. 2027년 일정은 미공지.'
      }
    },

    {
      id: 'youth_rental_house',
      supportType: 'inkind',
      status: 'always',
      name: '청년 매입임대주택',
      categories: ['주거'],
      stages: ['housing'],
      stageLabel: '만 19~39세 미혼 무주택 청년',
      ageMin: 19,
      ageMax: 39,
      statusTypes: ['jobseeker', 'worker', 'student', 'founder'],
      incomeTypes: ['basic', 'median120', 'median180'],
      regionScope: 'all',
      amountWon: 0,
      timing: '분기별 공급 (3·6·9·12월) · LH청약플러스',
      summary: 'LH가 사들인 집을 시세의 40~50% 임대료로 빌려 주는 청년 공공임대.',
      benefit:
        '1순위(수급자·차상위·한부모)는 보증금 100만 원에 시세의 40%, 2·3순위는 보증금 200만 원에 50% 수준입니다. 처음 2년 계약 후 요건을 갖추면 재계약 4회로 최장 10년, 입주 후 혼인하면 최장 20년까지 살 수 있어요. 행복주택은 시세 60~80%에 최장 10년입니다.',
      highlights: ['시세 40~50% 임대료'],
      channel: 'LH청약플러스(apply.lh.or.kr)',
      officialUrl: 'https://www.lh.or.kr',
      urlLabel: 'LH 청년매입임대주택',
      docs: [
        { label: '주민등록등본·가족관계증명서', type: 'required' },
        { label: '개인정보·금융정보 제공 동의서', type: 'required' },
        { label: '수급자·차상위·한부모 증명', type: 'conditional', note: '1순위.' },
        { label: '재학·졸업증명서, 건강보험 자격득실확인서', type: 'conditional', note: '대학생·취업준비생으로 신청할 때.' }
      ],
      overlapTags: ['공공임대 거주 중이면 신청 제한', '같은 유형 공고 중복 신청 불가'],
      ageRules: [
        '만 19~39세 미혼 무주택 청년, 대학생·취업준비생 포함',
        '1순위 수급자·차상위·한부모, 2순위 본인+부모 소득 100% 이하, 3순위 본인 소득 100% 이하',
        '2026년 행복주택 청년 자산기준 총자산 2억 5,100만 원·자동차 4,542만 원 이하'
      ],
      caution:
        '공고마다 접수 방식(인터넷·현장)이 달라요. 예비입주자는 순번이 오래 걸릴 수 있고, 계약 후 60일 안에 입주해야 합니다.',
      verifiedQuarter: Q,
      localOverrides: {
        seoul: '서울: LH 서울지역본부 공고 확인. 상도·사당 권역 매입임대는 경쟁이 높아 예비 순번을 확인하세요.',
        gyeonggi: '경기: 경기남부 공고에서 청년 매입임대 신청. 3·6·9·12월 분기 공급.',
        default: '전국 공통: LH청약플러스에서 지역 공고를 확인하고, 소득·자산은 사회보장정보시스템으로 검증됩니다.'
      }
    },

    {
      id: 'youth_jeonse_rental',
      supportType: 'inkind',
      status: 'always',
      name: '청년 전세임대주택',
      icon: 'key',
      tone: 'mint',
      categories: ['주거'],
      stages: ['housing'],
      stageLabel: '만 19~39세 무주택 청년',
      ageMin: 19,
      ageMax: 39,
      statusTypes: ['jobseeker', 'worker', 'student', 'founder'],
      incomeTypes: ['basic', 'median120'],
      regionScope: 'all',
      amountWon: 0,
      timing: '1순위 수시 모집 (2026.12.31. 18시까지)',
      summary: '내가 고른 집을 LH가 전세로 계약해 다시 빌려 주는 방식. 수도권 최대 1억 2천만 원.',
      benefit:
        '전용 85㎡ 이하 집을 LH가 전세 계약하고 청년에게 재임대합니다. 지원 한도는 수도권 1억 2천만 원 수준이고, 보증금 100만 원(1순위)에 지원금 규모별 연 1.2~2.2% 이자(1순위 0.5%p 우대)를 부담합니다. 최장 10년, 혼인하면 20년까지 거주할 수 있어요.',
      highlights: ['수도권 최대 1억 2천만 원'],
      channel: 'LH청약플러스 인터넷 접수',
      officialUrl: 'https://apply.lh.or.kr',
      urlLabel: 'LH청약플러스 청년 전세임대',
      docs: [
        { label: '주민등록등본·가족관계증명서', type: 'required' },
        { label: '수급자·차상위·한부모 증명', type: 'conditional', note: '1순위.' },
        { label: '임대차 예정 주택 서류', type: 'check', note: '선정 후 집을 찾아 계약.' }
      ],
      overlapTags: ['전세자금대출과 중복 이용 제한', '공공임대 거주 중이면 제한'],
      ageRules: [
        '만 19~39세 무주택 청년(혼인 중이면 제외)',
        '1순위 수급자·차상위·한부모 가구의 청년, 그 외 순위는 소득 기준 충족',
        '대학생·취업준비생도 신청 가능'
      ],
      caution:
        '선정된 뒤 집을 직접 구해야 해요. 집주인이 LH 전세임대를 거부하면 다른 집을 찾아야 하고, 기간이 지나면 선정이 취소됩니다.',
      verifiedQuarter: Q,
      localOverrides: {
        default: '전국 공통: LH청약플러스에서 1순위 수시 모집 공고를 확인하세요. 수도권 한도가 가장 큽니다.'
      }
    },

    {
      id: 'startup_package',
      supportType: 'inkind',
      status: 'closed',
      name: '예비창업패키지',
      categories: ['창업', '지원금'],
      stages: ['work'],
      stageLabel: '사업자등록 없는 예비창업자',
      ageMin: 19,
      ageMax: 79,
      statusTypes: ['founder', 'jobseeker', 'student'],
      incomeTypes: ['none', 'basic', 'median120', 'median180'],
      regionScope: 'all',
      amountWon: 80000000,
      timing: '2026.3.6.~3.24. 접수 · 협약 6월~2027.1.',
      summary: '사업자등록 전 아이디어만 있는 예비창업자에게 시제품·마케팅 자금을 주는 사업.',
      benefit:
        '1단계에서 2,000만 원을 먼저 주고, 중간평가를 통과하면 추가 사업비를 받아 평균 4,000만 원(최대 8,000만 원)까지 지원합니다. 자기부담은 없고, 협약기간은 8개월(2026.6.~2027.1.). 2026년 300명 내외(일반 110, 여성·소셜벤처·사내벤처 190).',
      highlights: ['사업화 자금 최대 8천만 원'],
      channel: 'K-Startup(k-startup.go.kr)',
      officialUrl: 'https://www.k-startup.go.kr',
      urlLabel: 'K-Startup 예비창업패키지',
      docs: [
        { label: '사업계획서', type: 'required' },
        { label: '신청자 명의 사업자등록 없음 확인', type: 'check', note: '기준일 2026.1.22.' },
        { label: '증빙서류(경력·자격·가점)', type: 'conditional' }
      ],
      overlapTags: ['초기창업패키지·창업도약패키지와 동시 수행 불가', '청년창업사관학교와 중복 지원 제한'],
      ageRules: [
        '공고일 기준 사업자등록·법인 대표권이 없는 예비창업자',
        '기준일 이후(1.23.~) 사업자등록·법인 설립은 신청 가능',
        '공고 전 1개월 내 폐업·해산 이력이 있으면 제외'
      ],
      caution:
        '2026년 접수는 3월에 끝났어요. 다음 공고는 2027년 2월 말 예정이니 사업계획서를 미리 준비하세요. 사업비로 배우자·직계존비속 인건비는 쓸 수 없습니다.',
      table: {
        title: '2026년 지원 구조',
        head: ['구분', '금액', '비고'],
        rows: [
          ['1단계', '2,000만 원', '차등 없이 지급'],
          ['2단계', '추가 지원', '중간평가 후 50% 내외 선정'],
          ['평균/최대', '4,000만 원 / 8,000만 원', '자부담 없음']
        ]
      },
      verifiedQuarter: Q,
      localOverrides: { default: '전국 공통: K-Startup에서 주관기관별 공고를 확인해 신청합니다.' }
    },

    {
      id: 'sme_tax',
      supportType: 'discount',
      status: 'open',
      name: '중소기업 취업자 소득세 감면',
      categories: ['감면', '취업'],
      stages: ['work'],
      stageLabel: '만 15~34세 청년 (중소기업 취업)',
      ageMin: 15,
      ageMax: 34,
      statusTypes: ['worker'],
      incomeTypes: ['none', 'basic', 'median120', 'median180'],
      regionScope: 'all',
      amountWon: 10000000,
      timing: '2026.12.31.까지 취업분 · 회사에 신청서 제출',
      summary: '중소기업에 취업한 청년은 5년 동안 소득세의 90%를 돌려받습니다.',
      benefit:
        '근로계약 체결일 기준 만 15~34세(병역 최대 6년 차감) 청년이 중소기업에 취업하면 5년간 소득세의 90%를 감면합니다(연 200만 원 한도). 2026년 12월 31일까지 취업한 경우에 적용되고, 신청서를 회사에 내면 다음 달부터 원천징수에 반영됩니다.',
      highlights: ['5년간 소득세 90% 감면'],
      channel: '회사(원천징수의무자)에 감면신청서 제출',
      officialUrl: 'https://www.nts.go.kr',
      urlLabel: '국세청 중소기업 취업자 소득세 감면',
      docs: [
        { label: '중소기업 취업자 소득세 감면신청서', type: 'required', note: '취업일이 속한 달의 다음 달 말일까지.' },
        { label: '병적증명서', type: 'conditional', note: '병역기간을 빼고 나이를 계산할 때.' },
        { label: '원천징수영수증', type: 'conditional', note: '감면받다가 다른 중소기업으로 옮겼을 때.' }
      ],
      overlapTags: ['청년일자리도약장려금(기업 지원)과 별개', '임원·최대주주 특수관계인은 제외'],
      ageRules: [
        '근로계약 체결일 현재 만 15~34세',
        '중소기업기본법상 중소기업 + 감면 대상 업종',
        '일용근로자, 최대주주·대표의 배우자·직계존비속은 제외'
      ],
      caution:
        '신청을 놓쳤어도 경정청구로 5년 안에 돌려받을 수 있어요. 다만 회사가 대상 업종인지 먼저 확인해야 합니다(금융·보험업, 병의원 등은 제외).',
      verifiedQuarter: Q,
      localOverrides: { default: '전국 공통: 회사에 신청서를 내고, 회사가 감면명세서를 세무서에 제출합니다.' }
    },

    {
      id: 'deposit_fee',
      supportType: 'cash',
      status: 'always',
      name: '전세보증금 반환보증 보증료 지원',
      categories: ['보증', '주거'],
      stages: ['housing'],
      stageLabel: '보증금 3억 원 이하 무주택 임차인',
      ageMin: 19,
      ageMax: 79,
      statusTypes: ['jobseeker', 'worker', 'student', 'founder'],
      incomeTypes: ['basic', 'median120', 'median180'],
      regionScope: 'all',
      amountWon: 400000,
      timing: '연중 (지자체 예산 소진 시까지)',
      summary: '전세보증금 반환보증에 가입하며 낸 보증료를 최대 40만 원까지 돌려받아요.',
      benefit:
        '전세보증금 3억 원 이하, 연 소득 청년 5천만 원(청년 외 6천만 원, 신혼 7천5백만 원) 이하인 무주택 임차인이 HUG·HF·SGI 반환보증에 가입했다면 보증료를 지원합니다. 청년·신혼부부는 납부액 전액(최대 40만 원), 청년 외는 90%. 2025년 3월 31일 이후 가입분부터 40만 원 한도입니다.',
      highlights: ['보증료 최대 40만 원'],
      channel: '정부24 · 안심전세포털 또는 주소지 구청·주민센터',
      officialUrl: 'https://www.khug.or.kr/jeonse/web/s05/s050601.jsp',
      urlLabel: 'HUG 전세보증금반환보증 보증료 지원',
      docs: [
        { label: '보증료 지원 신청서·서약서', type: 'required' },
        { label: '전세보증금반환보증 보증서', type: 'required', note: 'HUG·SGI는 보증서에 보증료가 적혀 있어요.' },
        { label: '임대차계약서·등기사항전부증명서', type: 'required' },
        { label: '주민등록등본·혼인관계증명서', type: 'required' },
        { label: '소득 증빙(원천징수영수증 등)', type: 'required' }
      ],
      overlapTags: ['같은 보증서 번호로 재신청 불가', '등록임대사업자 임대주택은 제외'],
      ageRules: [
        '청년은 지자체 조례에 따라 만 19~39세(지역마다 다름)',
        '신혼부부는 혼인신고 7년 이내',
        '주택 소유자(분양권·입주권 포함)는 제외'
      ],
      caution:
        '보증에 가입만 하면 자동 지급되지 않아요. 납부 후 신청해야 하고, 예산이 떨어지면 조기 마감됩니다.',
      verifiedQuarter: Q,
      localOverrides: {
        seoul: '서울: 주소지 구청 또는 정부24 신청. 서울은 청년 만 19~39세·연소득 5천만 원 이하.',
        default: '전국 공통: 정부24 또는 안심전세포털에서 신청. 지자체별 예산에 따라 마감이 달라요.'
      }
    },

    {
      id: 'housing_benefit_split',
      supportType: 'cash',
      status: 'always',
      name: '청년 주거급여 분리지급',
      categories: ['주거', '지원금'],
      stages: ['housing'],
      stageLabel: '수급가구의 만 19~29세 미혼 자녀',
      ageMin: 19,
      ageMax: 29,
      statusTypes: ['student', 'jobseeker', 'worker'],
      incomeTypes: ['basic'],
      regionScope: 'all',
      amountWon: 4428000,
      timing: '연중 (부모 주소지 주민센터)',
      summary: '부모가 주거급여를 받는 집의 자녀가 따로 살면, 청년 몫 월세를 청년에게 직접 줍니다.',
      benefit:
        '주거급여 수급가구의 만 19~29세 미혼 자녀가 부모와 다른 시·군에 살면 청년 몫 임차급여를 따로 지급합니다. 2026년 1인 기준임대료는 서울 369,000원, 경기·인천 300,000원, 광역시 247,000원, 그 외 212,000원이고, 실제 임차료가 더 적으면 그 금액만 지급해요. 매월 20일 청년 계좌로 들어옵니다.',
      highlights: ['서울 월 최대 36만 9천 원'],
      channel: '부모 주소지 읍·면·동 주민센터',
      officialUrl: 'https://www.myhome.go.kr',
      urlLabel: '마이홈 주거급여 안내',
      docs: [
        { label: '주거급여 분리지급 신청서', type: 'required' },
        { label: '청년 명의 임대차계약서', type: 'required', note: '부모와 맺은 계약은 인정되지 않아요.' },
        { label: '주민등록등본(부모·청년)', type: 'required' },
        { label: '재학·구직 확인 서류', type: 'conditional', note: '분리거주 사유 확인.' }
      ],
      overlapTags: ['부모 가구가 주거급여를 받아야 성립', '청년월세 지원과 중복 시 월차임분 제외'],
      ageRules: [
        '만 19세가 되는 해 1월 1일 ~ 만 30세 생일 전월, 미혼',
        '부모 가구가 주거급여 임차·수선유지급여 수급자',
        '부모와 주민등록상 시·군이 달라야 함(같은 시·군이라도 통학·통근 곤란 등은 예외 인정)'
      ],
      caution:
        '서울 안에서 구만 옮기면 같은 시로 봐서 대상이 아니에요. 전입신고와 청년 명의 계약이 꼭 필요합니다.',
      table: {
        title: '2026년 청년 1인 기준임대료(월)',
        head: ['지역', '금액'],
        rows: [
          ['서울', '369,000원'],
          ['경기·인천', '300,000원'],
          ['광역시·세종·특례시', '247,000원'],
          ['그 외', '212,000원']
        ]
      },
      verifiedQuarter: Q,
      localOverrides: {
        seoul: '서울: 부모 주소지 주민센터에서 신청. 서울 기준임대료 월 36만 9천 원.',
        default: '전국 공통: 부모 주민등록지 주민센터에 신청하고, 부모·청년 소득을 합산해 판정합니다.'
      }
    }
  ];

  return { POLICIES: POLICIES };
});
