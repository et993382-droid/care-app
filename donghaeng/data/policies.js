/**
 * 늘품동행 — 정책 데이터 (2026 Q4 검수, 2026-12-15 · 웹 검색 교차 확인)
 * stages: income | care | health | relief | family
 * statusTypes: self(당사자) | guardian(보호자·가족)
 * 늘품보물(아동)과 구분해 성인 장애인·보호자 중심으로 구성했습니다.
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
      id: 'disability_pension',
      supportType: 'cash',
      status: 'always',
      name: '장애인연금',
      categories: ['소득', '수당'],
      stages: ['income'],
      stageLabel: '만 18세 이상 중증장애인',
      ageMin: 18,
      ageMax: 79,
      statusTypes: ['self'],
      incomeTypes: ['basic', 'median120'],
      regionScope: 'all',
      amountWon: 5276400,
      timing: '상시 신청 · 매월 20일 지급',
      summary: '일할 수 없는 중증장애인의 소득을 보전하는 매달 나오는 연금.',
      benefit:
        '2026년 기초급여는 월 349,700원(2025년 342,510원에서 7,190원 인상), 부가급여는 3만~9만 원이 더해져 최대 월 439,700원입니다. 부가급여는 기초수급 9만 원, 차상위 8만 원, 차상위 초과 3만 원. 부부가 함께 받으면 각각 20%씩 줄어요.',
      highlights: ['월 최대 43만 9,700원'],
      channel: '주소지 읍·면·동 주민센터 (복지로 신청 가능)',
      officialUrl: 'https://www.bokjiro.go.kr',
      urlLabel: '복지로 장애인연금',
      docs: [
        { label: '사회보장급여 신청서·소득재산 신고서', type: 'required' },
        { label: '장애인등록증(복지카드)', type: 'check', note: '등록 정보로 확인.' },
        { label: '본인 명의 통장사본', type: 'required' },
        { label: '신분증', type: 'required' }
      ],
      overlapTags: ['기초생활보장 생계급여와 함께 받을 수 있어요', '장애수당과 중복 지급 불가(연금 우선)'],
      ageRules: [
        '만 18세 이상, 장애인복지법상 중증(장애 정도가 심한 장애인)',
        '소득인정액이 선정기준액 이하: 단독가구 월 140만 원, 부부가구 224만 원',
        '18세 미만은 장애아동수당(늘품보물 참고)'
      ],
      caution:
        '소득·재산이 기준을 넘으면 탈락해요. 금융재산·자동차 기준도 함께 봅니다. 65세가 되면 기초연금과 비교해 유리한 쪽만 지급됩니다.',
      table: {
        title: '2026년 월 지급액',
        head: ['구분', '금액'],
        rows: [
          ['기초급여', '349,700원'],
          ['부가급여(기초수급)', '90,000원'],
          ['부가급여(차상위)', '80,000원'],
          ['부가급여(차상위 초과)', '30,000원']
        ]
      },
      verifiedQuarter: Q,
      localOverrides: {
        seoul: '서울: 동 주민센터 접수 → 구청 장애인복지과 심사. 매월 20일 지급.',
        default: '전국 공통: 주민센터에서 신청하고 소득·재산 조사 후 결정됩니다. 연 1회 정기 확인이 있어요.'
      }
    },

    {
      id: 'disability_allowance',
      supportType: 'cash',
      status: 'always',
      name: '장애수당',
      icon: 'cash',
      tone: 'peach',
      categories: ['수당'],
      stages: ['income'],
      stageLabel: '만 18세 이상 경증장애인 (수급·차상위)',
      ageMin: 18,
      ageMax: 79,
      statusTypes: ['self'],
      incomeTypes: ['basic'],
      regionScope: 'all',
      amountWon: 720000,
      timing: '상시 신청 · 매월 20일 지급',
      summary: '경증장애인의 추가 비용을 보전하는 월 6만 원 수당. 기초수급·차상위가 대상.',
      benefit:
        '월 6만 원(시설 거주자는 3만 원)을 지급합니다. 장애인연금 대상이 아닌 경증장애인이 기초생활보장 수급자나 차상위계층이면 받을 수 있어요.',
      highlights: ['월 6만 원'],
      channel: '주소지 읍·면·동 주민센터',
      officialUrl: 'https://www.bokjiro.go.kr',
      urlLabel: '복지로 장애수당',
      docs: [
        { label: '사회보장급여 신청서', type: 'required' },
        { label: '수급자·차상위 확인', type: 'check', note: '행정정보로 확인.' },
        { label: '통장사본', type: 'required' }
      ],
      overlapTags: ['장애인연금과 중복 불가', '장애아동수당과는 대상이 달라요'],
      ageRules: ['만 18세 이상 장애 정도가 심하지 않은 장애인', '기초수급자 또는 차상위계층', '18~20세 재학생은 제외'],
      caution:
        '차상위 확인이 끊기면 수당도 멈춰요. 생계급여가 중지되면 장애수당도 함께 확인해야 합니다.',
      verifiedQuarter: Q,
      localOverrides: { default: '전국 공통: 주민센터에서 신청. 수급자·차상위 자격과 연동됩니다.' }
    },

    {
      id: 'activity_support',
      supportType: 'discount',
      status: 'always',
      name: '장애인 활동지원서비스',
      categories: ['활동지원', '돌봄'],
      stages: ['care'],
      stageLabel: '만 6~65세 미만 등록장애인',
      ageMin: 6,
      ageMax: 64,
      statusTypes: ['self', 'guardian'],
      incomeTypes: ['none', 'basic', 'median120', 'median180'],
      regionScope: 'all',
      amountWon: 0,
      timing: '연중 신청 (주민센터 → 국민연금공단 조사)',
      summary: '혼자서 일상생활이 어려운 장애인에게 활동지원사가 찾아가는 돌봄 서비스.',
      benefit:
        '종합조사 점수(42점 이상)에 따라 월 60~480시간을 받습니다. 2026년 1구간 월 한도는 8,293,000원, 시간당 단가 17,270원(심야·공휴일 25,900원). 가산급여 인정시간은 205시간에서 258시간으로 늘었고, 본인부담 상한은 월 216,200원입니다. 생계·의료급여 수급자는 면제, 차상위는 월 2만 원.',
      highlights: ['월 최대 480시간'],
      channel: '주소지 읍·면·동 주민센터',
      officialUrl: 'https://www.bokjiro.go.kr',
      urlLabel: '복지로 장애인활동지원',
      docs: [
        { label: '활동지원 신청서·개인정보 동의서', type: 'required' },
        { label: '장애인등록증', type: 'check' },
        { label: '수급자·차상위 증명', type: 'conditional', note: '본인부담 경감.' },
        { label: '보호자 의견서', type: 'conditional', note: '의사소통이 어려운 경우.' }
      ],
      overlapTags: ['24시간 활동지원을 받으면 응급안전안심서비스는 종료', '가사활동지원도 서비스에 포함(생활시설 거주자는 신청 불가)'],
      ageRules: [
        '만 6세 이상 65세 미만 등록장애인(65세 이상은 노인장기요양으로 전환)',
        '혼자 일상생활이 어려운 정도(종합점수 42점 이상)',
        '수급자·차상위, 등록장애인 모두 신청 가능'
      ],
      caution:
        '신청 후 국민연금공단의 방문 조사까지 1~2개월 걸려요. 급하면 긴급지원을 먼저 신청하세요. 활동지원사가 구해지지 않으면 시간이 남아도 못 씁니다.',
      table: {
        title: '2026년 활동지원 한도(월)',
        head: ['구간', '시간', '금액'],
        rows: [
          ['1구간', '480시간', '8,293,000원'],
          ['중간 구간', '구간별 차등', '—'],
          ['15구간', '60시간', '1,040,000원'],
          ['본인부담 상한', '—', '216,200원']
        ]
      },
      verifiedQuarter: Q,
      localOverrides: {
        seoul: '서울: 동 주민센터 신청 → 국민연금공단 서울남부지사 조사. 지역 활동지원기관은 구청에서 안내.',
        default: '전국 공통: 주민센터 신청 후 국민연금공단이 조사합니다. 활동지원기관은 사회서비스 전자바우처에서 검색.'
      }
    },

    {
      id: 'total_care',
      supportType: 'inkind',
      status: 'always',
      name: '최중증 발달장애인 통합돌봄',
      icon: 'home',
      tone: 'peach',
      categories: ['통합돌봄', '돌봄'],
      stages: ['care'],
      stageLabel: '만 18~65세 지적·자폐성 장애인',
      ageMin: 18,
      ageMax: 64,
      statusTypes: ['self', 'guardian'],
      incomeTypes: ['none', 'basic', 'median120', 'median180'],
      regionScope: 'all',
      amountWon: 0,
      timing: '연중 (시·군·구 선정) · 2026년 2,340명',
      summary: '도전행동이 심해 다른 서비스를 쓰기 어려운 발달장애인에게 1:1 돌봄을 붙여 주는 사업.',
      benefit:
        '24시간 개별 1:1 돌봄, 주간 개별 1:1, 주간 그룹 1:1 중 하나를 받습니다. 2026년 주간 그룹 단가가 25% 올라 31,086원이 됐고, 종사자 전문수당은 2026년 기준 월 15만 원이며 2027년에 월 20만 원으로 올리는 안이 나와 있어요. 예산은 920억 원 규모로 편성됐어요.',
      highlights: ['1:1 전담 돌봄'],
      channel: '주소지 읍·면·동 주민센터 · 발달장애인지원센터',
      officialUrl: 'https://www.bokjiro.go.kr',
      urlLabel: '복지로 최중증 발달장애인 통합돌봄',
      docs: [
        { label: '신청서·개인정보 동의서', type: 'required' },
        { label: '장애 정도·도전행동 관련 의사 소견', type: 'conditional' },
        { label: '보호자 돌봄 부담 확인서', type: 'check' },
        { label: '서비스 지원 종합조사 결과', type: 'check' }
      ],
      overlapTags: ['주간활동서비스와 중복 이용 제한', '24시간 서비스는 활동지원 24시간 수급자와 조정'],
      ageRules: [
        '만 18~65세 지적장애인·자폐성장애인',
        '24시간·주간 개별형은 선정점수 80점 이상, 주간 그룹형은 50~80점',
        '가정 내 보호체계가 취약한 경우 우선'
      ],
      caution:
        '인원이 정해져 있어 대기하는 경우가 많아요. 신청은 되지만 선정은 시·군·구 심사 순서를 따라야 합니다. 서비스 제공기관이 없는 지역은 이용이 어려울 수 있어요.',
      verifiedQuarter: Q,
      localOverrides: {
        seoul: '서울: 구청 장애인복지과에서 신청·선정. 서울시 발달장애인지원센터와 함께 서비스 기관을 정합니다.',
        default: '전국 공통: 주민센터 신청 → 시·군·구 선정. 2026년 전국 2,340명 규모예요.'
      }
    },

    {
      id: 'daytime_activity',
      supportType: 'inkind',
      status: 'always',
      name: '성인 발달장애인 주간활동서비스',
      icon: 'sun',
      tone: 'peach',
      categories: ['주간활동', '돌봄'],
      stages: ['care'],
      stageLabel: '만 18세 이상 성인 발달장애인',
      ageMin: 18,
      ageMax: 79,
      statusTypes: ['self', 'guardian'],
      incomeTypes: ['none', 'basic', 'median120', 'median180'],
      regionScope: 'all',
      amountWon: 0,
      timing: '연중 신청 (주민센터)',
      summary: '낮 시간에 사회활동·자립훈련을 할 수 있게 지원하는 성인 발달장애인 서비스.',
      benefit:
        '기본형 월 132시간, 확장형 월 176시간을 이용합니다(활동지원 이용자는 22시간 차감). 단가는 시간당 17,270원이며 1인 집중형 25,910원, 3인 그룹형 13,820원이에요. 소득과 관계없이 본인부담이 없고, 2026년 대상은 1만 5,000명입니다.',
      highlights: ['월 132~176시간'],
      channel: '주소지 읍·면·동 주민센터',
      officialUrl: 'https://www.bokjiro.go.kr',
      urlLabel: '복지로 주간활동서비스',
      docs: [
        { label: '주간활동서비스 신청서', type: 'required' },
        { label: '장애인등록증', type: 'check' },
        { label: '서비스 지원 종합조사 결과', type: 'check' },
        { label: '학교·직업재활 이용 확인', type: 'conditional', note: '중복 이용 제한 확인.' }
      ],
      overlapTags: ['주간보호센터·직업재활시설과 중복 이용 제한', '최중증 통합돌봄과 중복 불가'],
      ageRules: [
        '만 18세 이상 성인 지적·자폐성 장애인',
        '주간활동 욕구와 지원 필요성이 확인된 경우',
        '학령기(18세 미만)는 방과후활동서비스 이용'
      ],
      caution:
        '이용할 수 있는 기관이 있어야 실제로 시작됩니다. 배정 후에도 자리가 없으면 대기해야 하고, 3개월 이상 이용하지 않으면 자격이 정지될 수 있어요.',
      verifiedQuarter: Q,
      localOverrides: {
        seoul: '서울: 주민센터 신청 → 발달장애인지원센터 연계. 동작·관악 권역 주간활동센터 확인.',
        default: '전국 공통: 주민센터 신청 후 종합조사 → 기관 배정. 2026년 1만 5,000명 규모.'
      }
    },

    {
      id: 'developmental_emergency',
      supportType: 'inkind',
      status: 'always',
      name: '발달장애인 긴급돌봄',
      categories: ['긴급돌봄', '돌봄'],
      stages: ['care'],
      stageLabel: '만 6~65세 미만 등록 발달장애인',
      ageMin: 6,
      ageMax: 64,
      statusTypes: ['self', 'guardian'],
      incomeTypes: ['none', 'basic', 'median120', 'median180'],
      regionScope: 'all',
      amountWon: 0,
      timing: '연중 · 이용 3일 전 예약',
      summary: '보호자가 갑자기 돌볼 수 없게 됐을 때 발달장애인을 일정 기간 맡아 주는 서비스.',
      benefit:
        '보호자 입원·경조사·소진·재난 등으로 돌봄 공백이 생기면 1회 최대 7일, 연 30일까지 이용합니다. 이용료는 1일 15,000원과 식비 15,000원(수급자·차상위는 이용료 면제, 식비만 부담).',
      highlights: ['1회 7일 · 연 30일'],
      channel: '지역 발달장애인지원센터 · 긴급돌봄센터',
      officialUrl: 'https://www.bokjiro.go.kr',
      urlLabel: '복지로 발달장애인 긴급돌봄',
      docs: [
        { label: '긴급돌봄 신청서', type: 'required' },
        { label: '긴급 사유 증빙(입원확인서·부고장 등)', type: 'conditional' },
        { label: '장애인등록증·복지카드', type: 'required' },
        { label: '수급자·차상위 증명', type: 'conditional', note: '이용료 면제.' }
      ],
      overlapTags: ['사회서비스원 긴급돌봄과 상황에 따라 선택', '활동지원과 별개로 이용 가능'],
      ageRules: ['만 6세 이상 65세 미만 등록 발달장애인', '보호자의 입원·경조사·질병·재난 등 긴급 사유 필요'],
      caution:
        '사흘 전에 예약해야 해요. 갑작스러운 응급 상황은 119 또는 지역 긴급돌봄센터에 먼저 연락하세요.',
      verifiedQuarter: Q,
      localOverrides: {
        seoul: '서울: 서울시 발달장애인긴급돌봄센터(권역별)로 신청. 129로 관할 센터 확인 가능.',
        default: '전국 공통: 지역 발달장애인지원센터에 3일 전 예약. 지역별 운영 기관이 달라요.'
      }
    },

    {
      id: 'emergency_care_service',
      supportType: 'inkind',
      status: 'always',
      name: '긴급돌봄 지원사업 (사회서비스원)',
      categories: ['긴급돌봄', '돌봄'],
      stages: ['care'],
      stageLabel: '만 13세 이상 돌봄 필요자',
      ageMin: 13,
      ageMax: 79,
      statusTypes: ['self', 'guardian'],
      incomeTypes: ['none', 'basic', 'median120', 'median180'],
      regionScope: 'all',
      amountWon: 0,
      timing: '연중 24시간 접수 (1522-0365)',
      summary: '주돌봄자가 쓰러지거나 사고가 났을 때 최대 72시간 급하게 사람을 보내는 서비스.',
      benefit:
        '주돌봄자의 부재·질병·재난 등으로 돌봄 공백이 생기면 30일 이내 최대 72시간 긴급돌봄을 제공합니다. 기본돌봄 시간당 19,000원, 방문목욕 회당 88,000원. 수급자·차상위는 본인부담 면제, 기준중위 160% 초과는 전액 본인부담.',
      highlights: ['최대 72시간 긴급 파견'],
      channel: '사회서비스원 긴급돌봄 상담 1522-0365',
      officialUrl: 'https://www.socialservice.or.kr',
      urlLabel: '사회서비스원 긴급돌봄',
      docs: [
        { label: '긴급돌봄 신청서', type: 'required' },
        { label: '긴급 사유 확인서', type: 'conditional' },
        { label: '수급자·차상위 증명', type: 'conditional' }
      ],
      overlapTags: ['발달장애인 긴급돌봄과 상황에 따라 선택', '노인장기요양·활동지원과 별개'],
      ageRules: ['만 13세 이상 돌봄이 필요한 사람', '주돌봄자의 부재·질병·재난 등 사유 필요'],
      caution:
        '72시간은 응급 대응이에요. 그 뒤로 계속 돌봄이 필요하면 활동지원·주간활동 등 정식 서비스를 신청해야 합니다.',
      verifiedQuarter: Q,
      localOverrides: { default: '전국 공통: 1522-0365로 전화해 지역 수행기관을 배정받습니다. 24시간 운영.' }
    },

    {
      id: 'device_allowance',
      supportType: 'voucher',
      status: 'always',
      name: '장애인 보조기기 교부',
      categories: ['보조기기', '건강'],
      stages: ['health'],
      stageLabel: '기초수급·차상위 등록장애인',
      ageMin: 6,
      ageMax: 79,
      statusTypes: ['self', 'guardian'],
      incomeTypes: ['basic'],
      regionScope: 'all',
      amountWon: 2000000,
      timing: '연중 (2026.1.5.부터 복지로 온라인 신청)',
      summary: '휠체어·보청기·의사소통 기기 등을 연 200만 원까지 지원받는 사업.',
      benefit:
        '2026년 46개 품목을 연 200만 원 한도(최대 3품목)로 지원합니다. 품목별 기준액이 정해져 있어 기준액을 넘는 비용은 본인이 부담해요. 기초수급·차상위 등록장애인이 대상입니다.',
      highlights: ['연 200만 원 · 3품목'],
      channel: '복지로 온라인 신청 또는 주소지 주민센터',
      officialUrl: 'https://www.bokjiro.go.kr',
      urlLabel: '복지로 보조기기 교부',
      docs: [
        { label: '보조기기 교부 신청서', type: 'required' },
        { label: '장애인등록증·수급자 증명', type: 'required' },
        { label: '의사 진단서·검안서', type: 'conditional', note: '품목에 따라 필요.' },
        { label: '견적서(2곳 이상)', type: 'conditional' }
      ],
      overlapTags: ['건강보험 보조기기 급여와 같은 품목은 중복 지원 불가', '내구연한이 지나야 재교부'],
      ageRules: ['등록장애인 중 기초수급자·차상위계층', '품목별 대상 연령·장애유형 조건이 있어요'],
      caution:
        '결제 전에 교부 결정을 먼저 받아야 해요. 사고 나서 청구하면 지원되지 않습니다. 품목 기준액과 내구연한을 미리 확인하세요.',
      verifiedQuarter: Q,
      localOverrides: {
        seoul: '서울: 지역보조기기센터(서울권)에서 상담 후 복지로 신청. 1670-5529.',
        default: '전국 공통: 복지로 또는 주민센터 신청 → 심사 → 구입 후 청구. 중앙보조기기센터 1670-5529.'
      }
    },

    {
      id: 'device_insurance',
      supportType: 'voucher',
      status: 'always',
      name: '건강보험 보조기기 급여',
      categories: ['보조기기', '건강'],
      stages: ['health'],
      stageLabel: '국민건강보험 가입 등록장애인',
      ageMin: 6,
      ageMax: 79,
      statusTypes: ['self', 'guardian'],
      incomeTypes: ['none', 'basic', 'median120', 'median180'],
      regionScope: 'all',
      amountWon: 2090000,
      timing: '연중 (처방·지급 의뢰 후 구입)',
      summary: '휠체어·보청기 등 88개 품목을 건강보험이 기준액의 90%까지 부담하는 제도.',
      benefit:
        '9개 분류 88품목이 대상이고, 기준액의 90%를 공단이 부담합니다(희귀난치성질환이 있거나 18세 미만이면서 경감 요건을 충족하면 100%). 수동휠체어 48만 원, 전동휠체어 209만 원, 보청기 131만 원 수준. 2026년 3월 25일 아동용 전동휠체어(380만 원) 등 3종이 새로 들어왔어요.',
      highlights: ['기준액의 90% 지원'],
      channel: '건강보험공단 지사 · 보조기기 판매업소',
      officialUrl: 'https://www.nhis.or.kr',
      urlLabel: '국민건강보험 보조기기 급여',
      docs: [
        { label: '급여비용 지급 의뢰서(의사·보장구처방전)', type: 'required' },
        { label: '장애인등록증', type: 'required' },
        { label: '사전 승인 신청서', type: 'conditional', note: '고가·특수 품목.' },
        { label: '영수증·판매확인서', type: 'required', note: '구입 후 청구.' }
      ],
      overlapTags: ['보조기기 교부와 같은 품목 중복 불가', '내구연한 내 재지급 제한'],
      ageRules: ['건강보험 가입자·피부양자 중 등록장애인', '품목별 처방·검안 요건과 내구연한이 있어요'],
      caution:
        '반드시 의사 처방과 지급 의뢰서가 있어야 해요. 인터넷에서 먼저 사면 급여를 못 받습니다. 등록된 업소에서 구입하세요.',
      table: {
        title: '2026년 기준액 예시',
        head: ['품목', '기준액'],
        rows: [
          ['수동휠체어', '480,000원'],
          ['전동휠체어', '2,090,000원'],
          ['보청기', '1,310,000원'],
          ['아동용 전동휠체어(신설)', '3,800,000원']
        ]
      },
      verifiedQuarter: Q,
      localOverrides: { default: '전국 공통: 공단 지사에서 사전 승인 여부를 확인하고 등록 업소에서 구입하세요.' }
    },

    {
      id: 'vehicle_excise',
      supportType: 'discount',
      status: 'always',
      name: '장애인 차량 개별소비세 면제',
      categories: ['차량', '감면'],
      stages: ['relief'],
      stageLabel: '장애 정도가 심한 장애인 본인·가족 공동명의 차량',
      ageMin: 6,
      ageMax: 79,
      statusTypes: ['self', 'guardian'],
      incomeTypes: ['none', 'basic', 'median120', 'median180'],
      regionScope: 'all',
      amountWon: 5000000,
      timing: '차량 구입·등록 시 (수시)',
      summary: '장애인이 살 때 자동차 개별소비세를 500만 원까지 빼 줍니다.',
      benefit:
        '장애 정도가 심한 장애인이 본인 명의(또는 생계를 같이하는 가족과 공동명의)로 승용차 1대를 등록하면 개별소비세를 500만 원 한도로 면제하고, 그에 딸린 교육세도 30% 한도에서 함께 감면합니다. 2,000cc 이하 승용차 등 요건을 충족해야 해요.',
      highlights: ['개별소비세 최대 500만 원'],
      channel: '차량 구입 시 판매사에 장애인 증명 제출',
      officialUrl: 'https://www.nts.go.kr',
      urlLabel: '국세청 장애인 차량 감면',
      docs: [
        { label: '장애인등록증(복지카드)', type: 'required' },
        { label: '주민등록등본(부양가족 확인)', type: 'conditional' },
        { label: '매매계약서·세금계산서', type: 'required' }
      ],
      overlapTags: ['취득세·자동차세 감면과 함께 적용 가능', '1인 1대'],
      ageRules: ['장애 정도가 심한 장애인 본인 명의 또는 생계를 같이하는 가족과 공동명의', '2,000cc 이하 승용차 등 감면 대상 차종'],
      caution:
        '5년 안에 팔거나 다른 사람에게 넘기면 남은 기간분의 세금을 내야 해요. 차량을 바꿀 때도 요건을 다시 확인하세요.',
      verifiedQuarter: Q,
      localOverrides: { default: '전국 공통: 판매사가 감면 신청을 대행합니다. 차종 요건을 먼저 확인하세요.' }
    },

    {
      id: 'vehicle_local_tax',
      supportType: 'discount',
      status: 'open',
      name: '장애인 차량 취득세·자동차세 감면',
      categories: ['차량', '감면'],
      stages: ['relief'],
      stageLabel: '장애 정도가 심한 장애인 1대',
      ageMin: 6,
      ageMax: 79,
      statusTypes: ['self', 'guardian'],
      incomeTypes: ['none', 'basic', 'median120', 'median180'],
      regionScope: 'all',
      amountWon: 0,
      timing: '2027.12.31.까지 취득·등록분',
      summary: '장애인 차량 1대에 대해 취득세와 자동차세를 면제(감면)해 주는 지방세 혜택.',
      benefit:
        '장애 정도가 심한 장애인 본인(또는 배우자·함께 사는 직계존비속과 공동) 명의 차량 1대에 대해 취득세와 자동차세를 면제합니다. 2,000cc 이하 승용차, 7~10인승 승용, 15인승 이하 승합, 1톤 이하 화물, 250cc 이하 이륜차가 대상이고 2027년 12월 31일까지 적용됩니다.',
      highlights: ['취득세·자동차세 면제'],
      channel: '차량 등록 시 시·군·구 세무부서',
      officialUrl: 'https://www.gov.kr',
      urlLabel: '정부24 장애인 자동차 감면',
      docs: [
        { label: '장애인등록증', type: 'required' },
        { label: '자동차 매매계약서·등록신청서', type: 'required' },
        { label: '감면 신청서', type: 'required' }
      ],
      overlapTags: ['개별소비세 면제와 중복 적용 가능', '세대 내 1대만'],
      ageRules: ['장애 정도가 심한 장애인 본인 또는 배우자·함께 사는 직계존비속과의 공동명의', '차종·배기량 요건 충족'],
      caution:
        '취득 후 1년 안에 팔면 감면받은 취득세를 다시 내야 해요. 공동명의로 사면 이후 처분이 복잡해질 수 있습니다.',
      verifiedQuarter: Q,
      localOverrides: {
        seoul: '서울: 구청 세무과에서 감면 신청. 차량 등록과 함께 처리하면 편해요.',
        default: '전국 공통: 시·군·구 세무부서에서 차량 등록과 함께 신청합니다. 2027.12.31.까지 적용.'
      }
    },

    {
      id: 'telecom_discount',
      supportType: 'discount',
      status: 'always',
      name: '통신요금 감면',
      categories: ['감면'],
      stages: ['relief'],
      stageLabel: '등록장애인',
      ageMin: 6,
      ageMax: 79,
      statusTypes: ['self'],
      incomeTypes: ['none', 'basic', 'median120', 'median180'],
      regionScope: 'all',
      amountWon: 0,
      timing: '연중 (통신사 신청)',
      summary: '휴대폰·인터넷·집전화 요금을 30~50% 깎아 주는 감면 제도.',
      benefit:
        '이동통신 기본료·통화료 35%, 시내전화 50%, 초고속인터넷 30%를 감면합니다. TV 수신료는 시각·청각장애인인 경우 면제됩니다. 알뜰폰은 감면 대상이 아니에요.',
      highlights: ['통신비 35~50% 감면'],
      channel: '이동통신사 고객센터·대리점 (복지카드 제시)',
      officialUrl: 'https://www.gov.kr',
      urlLabel: '정부24 통신요금 감면',
      docs: [
        { label: '장애인등록증(복지카드)', type: 'required' },
        { label: '감면 신청서', type: 'required', note: '통신사 양식.' },
        { label: '가족관계증명서', type: 'conditional', note: '세대 대표로 신청할 때.' }
      ],
      overlapTags: ['기초수급 통신비 감면과 중복 선택 불가', '인터넷+TV 결합 상품은 감면 방식이 달라요'],
      ageRules: ['등록장애인 본인 명의 회선', '세대 단위 인터넷 감면은 세대주 명의로 신청'],
      caution:
        '이미 다른 감면(기초수급 등)을 받고 있으면 유리한 쪽 하나만 선택됩니다. 통신사마다 적용 방식이 달라 상담이 필요해요.',
      verifiedQuarter: Q,
      localOverrides: { default: '전국 공통: 통신사 고객센터에서 복지감면 신청. 알뜰폰은 제외됩니다.' }
    },

    {
      id: 'utility_discount',
      supportType: 'discount',
      status: 'always',
      name: '전기·도시가스 요금 감면',
      categories: ['감면'],
      stages: ['relief'],
      stageLabel: '장애 정도가 심한 장애인',
      ageMin: 6,
      ageMax: 79,
      statusTypes: ['self'],
      incomeTypes: ['none', 'basic', 'median120', 'median180'],
      regionScope: 'all',
      amountWon: 240000,
      timing: '연중 (한전·도시가스사 신청)',
      summary: '전기요금과 도시가스 요금을 매달 깎아 주는 감면. 여름엔 전기 감면이 더 커져요.',
      benefit:
        '전기요금은 월 16,000원(6~8월 20,000원)을 감면하고, 도시가스는 취사용·개별난방용 요금을 할인합니다. 장애 정도가 심한 장애인이 대상이고, 세대 단위로 1회 적용됩니다.',
      highlights: ['전기 월 1만 6천~2만 원'],
      channel: '한국전력(123)·도시가스사 고객센터',
      officialUrl: 'https://www.kepco.co.kr',
      urlLabel: '한국전력 복지할인',
      docs: [
        { label: '장애인등록증', type: 'required' },
        { label: '주민등록등본(세대 확인)', type: 'required' },
        { label: '감면 신청서', type: 'required' }
      ],
      overlapTags: ['기초수급 복지할인과 중복 불가(한쪽 선택)', '생명유지장치 사용자는 추가 할인 가능'],
      ageRules: ['장애 정도가 심한 장애인(중증)', '세대당 1회, 계약자 명의 기준'],
      caution:
        '집 계약 명의와 장애인 명의가 다르면 신청이 막힐 수 있어요. 이사하면 새 주소로 다시 신청해야 합니다.',
      verifiedQuarter: Q,
      localOverrides: { default: '전국 공통: 한전 123, 도시가스사 고객센터에서 신청. 여름철 감면액이 더 큽니다.' }
    },

    {
      id: 'highway_discount',
      supportType: 'discount',
      status: 'always',
      name: '고속도로 통행료 감면',
      categories: ['교통', '감면'],
      stages: ['relief'],
      ageMin: 6,
      ageMax: 79,
      statusTypes: ['self'],
      incomeTypes: ['none', 'basic', 'median120', 'median180'],
      regionScope: 'all',
      amountWon: 0,
      timing: '연중 (한국도로공사 등록)',
      stageLabel: '등록장애인 1대',
      summary: '장애인 차량 1대의 고속도로 통행료를 50% 깎아 주는 제도.',
      benefit:
        '등록장애인 명의(또는 가족 공동명의) 차량 1대에 대해 고속도로 통행료의 50%를 감면합니다. 하이패스를 쓰면 지문 인증이나 통합복지카드로 자동 적용돼요.',
      highlights: ['통행료 50%'],
      channel: '한국도로공사 1588-2504 · 영업소',
      officialUrl: 'https://www.ex.co.kr',
      urlLabel: '한국도로공사 감면 안내',
      docs: [
        { label: '장애인등록증', type: 'required' },
        { label: '차량등록증·감면카드 신청서', type: 'required' },
        { label: '통합복지카드 또는 지문 등록', type: 'check' }
      ],
      overlapTags: ['지자체 통행료 지원과 중복 제한', '1인 1대'],
      ageRules: ['등록장애인 본인 또는 가족 공동명의 차량', '감면 차량 1대'],
      caution:
        '하이패스 단말기에 지문을 등록하지 않으면 감면이 안 될 수 있어요. 장애인 본인이 차에 타고 있어야 감면이 적용됩니다.',
      verifiedQuarter: Q,
      localOverrides: { default: '전국 공통: 한국도로공사 영업소에서 감면 등록. 하이패스 지문 인증을 함께 신청하세요.' }
    },

    {
      id: 'rail_discount',
      supportType: 'discount',
      status: 'always',
      name: '철도·도시철도 운임 감면',
      categories: ['교통', '감면'],
      stages: ['relief'],
      stageLabel: '등록장애인 + 동행 보호자 1인',
      ageMin: 6,
      ageMax: 79,
      statusTypes: ['self', 'guardian'],
      incomeTypes: ['none', 'basic', 'median120', 'median180'],
      regionScope: 'all',
      amountWon: 0,
      timing: '연중 (역 창구·교통카드 등록)',
      summary: '기차표와 지하철 요금을 깎아 주고, 중증이면 보호자 1명도 함께 할인받아요.',
      benefit:
        '장애 정도가 심한 장애인과 동행 보호자 1명은 KTX·새마을·무궁화 등 철도 운임 50%를 감면받고, 도시철도는 무료입니다(GTX는 50%). 경증은 KTX·새마을 주중 30%, 무궁화 50% 감면. 지하철은 장애인 교통카드로 개찰구를 통과하면 됩니다.',
      highlights: ['철도 50% · 지하철 무료'],
      channel: '코레일 역 창구 · 지자체 교통카드 등록',
      officialUrl: 'https://www.korail.com',
      urlLabel: '코레일 장애인 감면',
      docs: [
        { label: '장애인등록증(복지카드)', type: 'required' },
        { label: '보호자 동행 시 신분증', type: 'conditional' },
        { label: '장애인 전용 교통카드', type: 'check', note: '지하철 무료 이용.' }
      ],
      overlapTags: ['다른 할인(청소년·경로)과 중복 적용 불가', '보호자 감면은 1인'],
      ageRules: ['등록장애인(중증·경증 감면율 차등)', '중증은 보호자 1인 동반 감면'],
      caution:
        '보호자 감면은 함께 탑승할 때만 적용돼요. 예매할 때 감면 권종으로 발권해야 하고, 역 창구에서 확인을 요청받을 수 있습니다.',
      verifiedQuarter: Q,
      localOverrides: { default: '전국 공통: 코레일 역 창구 또는 앱에서 감면 권종 선택. 지하철은 지자체 교통카드 등록.' }
    },

    {
      id: 'family_care_leave',
      supportType: 'inkind',
      status: 'always',
      name: '가족돌봄휴가·휴직',
      categories: ['가족'],
      stages: ['family'],
      stageLabel: '돌봄이 필요한 가족이 있는 근로자',
      ageMin: 19,
      ageMax: 79,
      statusTypes: ['guardian'],
      incomeTypes: ['none'],
      regionScope: 'all',
      amountWon: 0,
      timing: '연중 (회사 신청)',
      summary: '가족이 아플 때 쓸 수 있는 연 10일 휴가와 최대 90일 휴직. 무급이지만 고용은 유지돼요.',
      benefit:
        '가족돌봄휴가는 연 최대 10일(재난 시 20일, 한부모 25일), 1일 단위로 쓸 수 있습니다. 가족돌봄휴직은 90일이고 1회에 30일 이상이면 나눠 쓸 수 있어요. 둘 다 무급이지만 근속기간에 포함되고, 근속 6개월 미만 근로자도 사용할 수 있습니다.',
      highlights: ['연 10일 + 휴직 90일'],
      channel: '회사 인사부서 (근로기준법상 신청권)',
      officialUrl: 'https://www.moel.go.kr',
      urlLabel: '고용노동부 가족돌봄휴가',
      docs: [
        { label: '가족돌봄휴가 신청서', type: 'required', note: '회사 양식.' },
        { label: '돌봄 필요 증빙(진단서·요양확인서)', type: 'conditional' },
        { label: '가족관계 증명', type: 'check' }
      ],
      overlapTags: ['연차휴가와 별도로 사용', '가족돌봄휴직과 휴가를 합쳐 쓸 수 있어요'],
      ageRules: [
        '부모·배우자·자녀·조부모 등 가족의 질병·사고·노령 돌봄 대상',
        '근속 6개월 미만도 사용 가능(휴직은 사업주 거부 사유 있음)'
      ],
      caution:
        '무급이라 소득 공백이 생깁니다. 회사가 거부하면 고용노동부(1350)에 진정할 수 있어요. 가족돌봄청년이라면 자기돌봄비도 함께 확인하세요.',
      verifiedQuarter: Q,
      localOverrides: { default: '전국 공통: 회사에 신청하고, 거부·불이익이 있으면 1350으로 상담하세요.' }
    },

    {
      id: 'family_youth_selfcare',
      supportType: 'inkind',
      status: 'always',
      name: '가족돌봄청년 자기돌봄비',
      categories: ['가족', '지원금'],
      stages: ['family'],
      stageLabel: '만 13~34세 가족돌봄청년',
      ageMin: 13,
      ageMax: 34,
      statusTypes: ['self'],
      incomeTypes: ['basic', 'median120', 'median180'],
      regionScope: 'seoul',
      amountWon: 2000000,
      timing: '서울형 5.6.~5.26. / 청년미래센터형 10.1.부터 상시',
      summary: '가족을 돌보느라 자기 삶을 미뤄 온 청년에게 쉼과 회복을 위한 비용을 줍니다.',
      benefit:
        '서울형은 중위 150% 이하 가족돌봄청년에게 월 30만 원(고부담 40만 원)을 최대 6~8개월 지급합니다. 청년미래센터형은 중위 100% 이하 청년에게 1인 200만 원을 생애 1회 지급해요. 2026년 서울형은 210명 규모.',
      highlights: ['1인 최대 200만 원'],
      channel: '서울시 가족돌봄청년 지원 (청년미래센터 · wis.seoul.go.kr)',
      officialUrl: 'https://wis.seoul.go.kr',
      urlLabel: '서울시 가족돌봄청년 지원',
      docs: [
        { label: '신청서·개인정보 동의서', type: 'required' },
        { label: '가족관계증명서·주민등록등본', type: 'required' },
        { label: '돌봄 필요 증빙(장애인등록증·의료급여증·진단서)', type: 'conditional' },
        { label: '소득 증빙', type: 'conditional' }
      ],
      overlapTags: ['서울형과 청년미래센터형은 별개 사업', '청년수당 등 다른 현금 지원과 조정될 수 있어요'],
      ageRules: [
        '서울형: 만 9~39세(2026년 기준), 중위 150% 이하',
        '청년미래센터형: 만 13~34세, 중위 100% 이하, 35세 이상 가구원이 없는 가구',
        '질병·장애·정신건강 문제가 있는 가족을 돌보는 청년'
      ],
      caution:
        '2026년 서울형 접수는 5월에 끝났어요. 지금은 청년미래센터형(10월부터 상시)으로 신청할 수 있습니다. 돌봄 증빙이 없으면 선정이 어려워요.',
      verifiedQuarter: Q,
      localOverrides: {
        seoul: '서울: 서울시 사업. 청년미래센터(02-497-5104) 상담 후 wis.seoul.go.kr에서 신청.',
        default: '서울시 사업이에요. 다른 지역은 지역 청년미래센터나 가족돌봄 지원 사업을 확인하세요.'
      }
    },

    {
      id: 'self_reliance_fund',
      supportType: 'loan',
      status: 'always',
      name: '장애인 자립자금 대여',
      categories: ['자립', '소득'],
      stages: ['family'],
      stageLabel: '만 19세 이상 등록장애인',
      ageMin: 19,
      ageMax: 79,
      statusTypes: ['self'],
      incomeTypes: ['basic', 'median120'],
      regionScope: 'all',
      amountWon: 0,
      timing: '연중 (복지로·주민센터 → KB국민은행)',
      summary: '자동차 개조·창업·주거 마련에 쓰는 저리 대출. 연 2%에 5년 거치 5년 분할.',
      benefit:
        '무보증 1,200만 원(자동차 특수설비는 1,500만 원), 담보 5,000만 원까지 빌릴 수 있습니다. 금리는 연 2%, 5년 거치 후 5년 분할상환. 소득인정액이 기준중위 50% 초과~100% 이하인 등록장애인이 대상이에요.',
      highlights: ['최대 5,000만 원 · 연 2%'],
      channel: '복지로 또는 주민센터 신청 → KB국민은행 대출',
      officialUrl: 'https://www.bokjiro.go.kr',
      urlLabel: '복지로 장애인 자립자금',
      docs: [
        { label: '자립자금 대여 신청서', type: 'required' },
        { label: '사업계획서(창업) 또는 견적서(차량·주택)', type: 'conditional' },
        { label: '소득·재산 확인서', type: 'required' },
        { label: '장애인등록증', type: 'required' }
      ],
      overlapTags: ['생계급여 수급자는 신청 제한(수급 탈락 우려)', '다른 정책자금과 중복 대출 제한'],
      ageRules: [
        '만 19세 이상 등록장애인',
        '소득인정액 기준중위 50% 초과 ~ 100% 이하',
        '생계·의료급여 수급자는 대상이 아니에요'
      ],
      caution:
        '대출이라 갚아야 하는 돈이에요. 창업 자금은 사업계획서 심사를 통과해야 하고, 용도 외 사용이 확인되면 회수됩니다.',
      verifiedQuarter: Q,
      localOverrides: { default: '전국 공통: 주민센터·복지로 신청 → 심사 → KB국민은행에서 실행. 연 2% 고정.' }
    },

    {
      id: 'employment_incentive',
      supportType: 'cash',
      status: 'always',
      name: '장애인 고용장려금',
      categories: ['고용', '일자리'],
      stages: ['job'],
      stageLabel: '의무고용률을 넘겨 고용한 사업주',
      ageMin: 19,
      ageMax: 79,
      statusTypes: ['guardian'],
      incomeTypes: ['none'],
      regionScope: 'all',
      amountWon: 1080000,
      timing: '월별 신청이 기본 (분기·반기·연 단위도 가능, 3년 안에 신청)',
      summary: '장애인을 의무고용률보다 더 고용한 회사에 1인당 월 최대 90만 원을 주는 지원금.',
      benefit:
        '2026년 의무고용률은 민간 3.1%, 공공 3.8%입니다. 이를 넘겨 장애인을 2명 이상 고용한 사업주에게 1인당 월 경증 남성 35만 원, 경증 여성 50만 원, 중증 남성 70만 원, 중증 여성 90만 원을 지급합니다(월 임금의 60%와 비교해 낮은 금액).',
      highlights: ['1인당 월 최대 90만 원'],
      channel: '한국장애인고용공단 1588-1519',
      officialUrl: 'https://www.kead.or.kr',
      urlLabel: '한국장애인고용공단 고용장려금',
      docs: [
        { label: '고용장려금 지급신청서', type: 'required', note: '사업주 신청.' },
        { label: '장애인 근로자 명부·임금대장', type: 'required' },
        { label: '장애인등록증 사본', type: 'check' }
      ],
      overlapTags: ['청년일자리도약장려금 등 다른 인건비 지원과 중복 제한', '최저임금 미만 근로자는 제외'],
      ageRules: ['상시근로자 5명 이상 사업주(일부 업종 제외)', '장애인 2명 이상 고용 + 의무고용률 초과'],
      caution:
        '근로자가 직접 받는 돈이 아니에요. 취업할 때 회사가 장려금을 받는지, 임금이 최저임금 이상인지 확인하세요.',
      verifiedQuarter: Q,
      localOverrides: { default: '전국 공통: 공단 지사에 e신고·우편·방문으로 신청. 월별 신청이 기본이고, 3년이 지나면 신청권이 소멸해요.' }
    },

    {
      id: 'health_doctor',
      supportType: 'inkind',
      status: 'always',
      name: '장애인 건강주치의',
      icon: 'medical',
      tone: 'sky',
      categories: ['건강'],
      stages: ['health'],
      stageLabel: '등록장애인 (경증은 일반건강관리)',
      ageMin: 6,
      ageMax: 79,
      statusTypes: ['self', 'guardian'],
      incomeTypes: ['none', 'basic', 'median120', 'median180'],
      regionScope: 'all',
      amountWon: 0,
      timing: '연중 (참여 의료기관 방문 신청)',
      summary: '단골 의사가 만성질환과 건강을 계속 관리해 주는 서비스. 방문 진료·재활도 포함.',
      benefit:
        '포괄평가 연 1회, 교육·상담 연 8회, 환자관리 월 1회, 방문 진료·간호·재활(중증 연 24회, 경증 4회), 맞춤형 검진바우처 연 1회를 제공합니다. 본인부담은 10%(차상위·의료급여는 면제). 2026년 12월 1일부터 시범사업에 방문재활(주치의가 필요하다고 본 지체·뇌병변 중증장애인 대상)이 새로 생겼어요.',
      highlights: ['방문진료·재활 본인부담 10%'],
      channel: '국민건강보험공단 참여 의료기관',
      officialUrl: 'https://www.nhis.or.kr',
      urlLabel: '건강보험 장애인 건강주치의',
      docs: [
        { label: '장애인등록증', type: 'required' },
        { label: '주치의 등록 신청서', type: 'required', note: '의료기관에서 작성.' },
        { label: '의료급여증', type: 'conditional', note: '본인부담 면제.' }
      ],
      overlapTags: ['일반 진료·검진과 별도', '중증장애인만 방문진료 대상'],
      ageRules: ['등록장애인 누구나(경증은 일반건강관리만)', '중증장애인은 방문 진료·간호·재활까지'],
      caution:
        '참여 의료기관이 동네에 없으면 이용이 어려워요. 공단(1577-1000)에 참여 기관을 확인하고 방문하세요.',
      verifiedQuarter: Q,
      localOverrides: { default: '전국 공통: 참여 의료기관 목록을 공단에서 확인. 방문진료는 중증장애인 대상.' }
    },

    {
      id: 'housing_renovation',
      supportType: 'inkind',
      status: 'always',
      name: '장애인 주택개조사업',
      categories: ['주거', '자립'],
      stages: ['family'],
      stageLabel: '등록장애인 가구',
      ageMin: 6,
      ageMax: 79,
      statusTypes: ['self', 'guardian'],
      incomeTypes: ['basic', 'median120', 'median180'],
      regionScope: 'all',
      amountWon: 3800000,
      timing: '연중 (지자체 모집 · 예산 소진 시 마감)',
      summary: '문턱을 없애고 화장실을 고치는 등 집을 장애에 맞게 바꿔 주는 공사비 지원.',
      benefit:
        '가구당 최대 380만 원을 지원합니다. 단차 제거, 화장실 개조, 보조손잡이 설치, 싱크대 높이 조절 등이 대상이에요. 전년도 도시근로자 가구당 월평균소득 이하 가구가 신청할 수 있습니다.',
      highlights: ['가구당 최대 380만 원'],
      channel: '주소지 읍·면·동 주민센터 맞춤형복지팀',
      officialUrl: 'https://www.bokjiro.go.kr',
      urlLabel: '복지로 주택개조사업',
      docs: [
        { label: '주택개조 신청서', type: 'required' },
        { label: '장애인등록증', type: 'required' },
        { label: '소득 확인서', type: 'required' },
        { label: '집 사진·견적서', type: 'conditional', note: '현장 조사 후 필요.' }
      ],
      overlapTags: ['주거급여 수선유지급여와 중복 제한', '임대주택은 LH 별도 신청'],
      ageRules: ['등록장애인이 있는 가구', '전년도 도시근로자 월평균소득 이하', '자가·전세·월세 모두 가능(임대인 동의 필요)'],
      caution:
        '임대 주택이면 집주인 동의서가 필요해요. 지자체 예산이 정해져 있어 상반기에 마감되는 곳이 많습니다.',
      verifiedQuarter: Q,
      localOverrides: {
        seoul: '서울: 동 주민센터 맞춤형복지팀 신청 → 구청 장애인복지과 현장 조사. 예산 소진 시 마감.',
        default: '전국 공통: 주민센터 신청 후 지자체가 공사를 시행. 임대인 동의가 필요해요.'
      }
    },

    {
      id: 'emergency_safety',
      supportType: 'inkind',
      status: 'always',
      name: '응급안전안심서비스',
      categories: ['안전', '돌봄'],
      stages: ['care'],
      stageLabel: '혼자 사는 장애인·취약가구',
      ageMin: 6,
      ageMax: 79,
      statusTypes: ['self', 'guardian'],
      incomeTypes: ['none', 'basic', 'median120', 'median180'],
      regionScope: 'all',
      amountWon: 0,
      timing: '연중 (주민센터·지역센터 신청)',
      summary: '집에 화재·활동 감지 센서와 응급호출기를 달아 119와 연결해 주는 서비스.',
      benefit:
        '게이트웨이, 활동량 감지기, 화재 감지기, 출입 감지기, 응급호출기, 웨어러블 기기를 설치하고 24시간 모니터링합니다. 응급 상황이 감지되면 119에 자동 신고하고 응급관리요원이 확인해요. 장애인은 활동지원 수급자이면서 독거·취약가구이거나, 지자체장이 상시 보호가 필요하다고 인정하면 대상이 됩니다.',
      highlights: ['댁내 센서 + 24시간 모니터링'],
      channel: '주소지 읍·면·동 주민센터 · 지역 응급안전안심센터',
      officialUrl: 'https://www.bokjiro.go.kr',
      urlLabel: '복지로 응급안전안심서비스',
      docs: [
        { label: '응급안전안심서비스 신청서(이용동의 포함)', type: 'required' },
        { label: '장애인등록증', type: 'required' },
        { label: '활동지원 수급 확인', type: 'conditional' }
      ],
      overlapTags: ['24시간 활동지원을 받으면 대상에서 제외(장비 철거)', '유사 응급신고 서비스와 중복 불가'],
      ageRules: [
        '장애인: 활동지원 수급자로서 독거·취약가구에 해당',
        '취약가구: 세대원 모두가 장애인이거나 18세 이하·65세 이상',
        '정부 재정으로 24시간 활동지원을 받는 경우 제외'
      ],
      caution:
        '댁내장비 물량이 한정돼 예비대상자로 대기할 수 있어요. 평일 낮에 장비 점검이 가능해야 설치됩니다.',
      verifiedQuarter: Q,
      localOverrides: {
        seoul: '서울: 동 주민센터 또는 지역센터 신청. 서울은 장애인 가구에 한해 서비스 제공.',
        default: '전국 공통: 주민센터 신청 → 시·군·구 승인 → 장비 설치. 중앙모니터링 1566-3232.'
      }
    },

    {
      id: 'women_childbirth',
      supportType: 'cash',
      status: 'always',
      name: '여성장애인 출산비용 지원',
      categories: ['출산', '지원금'],
      stages: ['family'],
      stageLabel: '등록 여성장애인 (출산·유산)',
      ageMin: 19,
      ageMax: 49,
      statusTypes: ['self'],
      incomeTypes: ['none', 'basic', 'median120', 'median180'],
      regionScope: 'all',
      amountWon: 1200000,
      timing: '상시 (출생일로부터 1년 이내)',
      summary: '여성장애인이 출산하면 태아 1인당 120만 원을 현금으로 지원합니다.',
      benefit:
        '등록 여성장애인이 출산하거나 임신 4개월(16주) 이상 태아를 유산·사산하면 태아 1인 기준 120만 원을 지원합니다. 인공 임신중절은 모자보건법 제14조 제1항 사유가 아니면 지원되지 않아요.',
      highlights: ['태아 1인당 120만 원'],
      channel: '주민센터 방문 또는 정부24·복지로',
      officialUrl: 'https://www.gov.kr/portal/rcvfvrSvc/dtlEx/GMW000000260',
      urlLabel: '정부24 여성장애인 출산비용지원',
      docs: [
        { label: '신청서·신분증', type: 'required' },
        { label: '출생증명서 또는 출생사실이 적힌 주민등록등본', type: 'required' },
        { label: '사산·유산 진단서(4개월 이상)', type: 'conditional' },
        { label: '본인 명의 통장사본', type: 'required', note: '부득이하면 배우자·직계혈족 계좌도 가능.' }
      ],
      overlapTags: ['지자체 출산지원금과 별개로 받을 수 있어요', '첫만남이용권·부모급여와 중복 가능'],
      ageRules: ['장애인복지법상 등록 여성장애인', '출산 또는 임신 4개월 이상 유산·사산', '출생일(유산일)로부터 1년 이내 신청'],
      caution:
        '신청 기한이 1년이라 놓치기 쉬워요. 출생신고 후 바로 신청하고, 대리 신청 시 위임장을 준비하세요.',
      verifiedQuarter: Q,
      localOverrides: { default: '전국 공통: 주민센터·정부24·복지로 신청. 태아 1인당 120만 원, 상시 접수.' }
    },

    {
      id: 'disability_lifelong',
      supportType: 'inkind',
      status: 'open',
      name: '장애인 평생교육이용권',
      icon: 'graduation',
      tone: 'mint',
      categories: ['교육', '지원금'],
      stages: ['family'],
      stageLabel: '만 19세 이상 등록장애인',
      ageMin: 19,
      ageMax: 79,
      statusTypes: ['self', 'guardian'],
      incomeTypes: ['basic', 'median120', 'median180'],
      regionScope: 'all',
      amountWon: 350000,
      timing: '시·도별 3월 접수 (예: 대전 3.16.~4.3.)',
      summary: '성인 장애인이 배우고 싶은 강좌를 들을 수 있게 연 35만 원을 주는 이용권.',
      benefit:
        '19세 이상 등록장애인에게 연 35만 원을 지원합니다. 2026년 장애인 이용권은 1만 2,000명 규모이고, 저소득층(기초수급·차상위)을 우선 선정해요. 다른 평생학습이용권과 중복 수혜는 안 되지만 국가장학금과는 중복 가능합니다. 선정되면 NH농협 채움카드로 포인트가 들어옵니다.',
      highlights: ['연 35만 원'],
      channel: '정부24 혜택알리미 (온라인) 또는 지자체 방문',
      officialUrl: 'https://www.gov.kr',
      urlLabel: '정부24 장애인 평생교육이용권',
      docs: [
        { label: '정부24 혜택알리미 신청서', type: 'required', note: '온라인 작성.' },
        { label: '장애인등록증', type: 'check', note: '행정정보로 확인.' },
        { label: 'NH농협 채움카드', type: 'check', note: '선정 후 발급(보유자는 그대로 사용).' }
      ],
      overlapTags: ['일반·노인·AI디지털 이용권과 중복 불가', '국가장학금과는 중복 가능'],
      ageRules: ['19세 이상 등록장애인', '타 평생교육이용권 수급자는 제외'],
      caution:
        '온라인 신청이 어려운 중증장애인은 가족·보호자·대리인이 도울 수 있고, 지자체 방문 접수도 됩니다. 사용기관으로 등록된 곳에서만 결제돼요.',
      verifiedQuarter: Q,
      localOverrides: {
        seoul: '서울: 3월 중순~4월 초 접수. 동작구 등 자치구 주민센터에서 방문 접수를 도와줘요. 이용권 상담 1668-0420.',
        default: '전국 공통: 정부24 혜택알리미에서 신청. 시·도별 접수 기간이 달라요.'
      }
    }
  ];

  return { POLICIES: POLICIES };
});
