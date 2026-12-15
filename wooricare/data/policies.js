/**
 * 우리가족케어 — 정책 데이터 (2026 Q4 검수 · 2026-12-15)
 *
 * 구조 원칙
 *  - 수치는 2026년 고시·사업안내·공식 안내 페이지에서 확인한 값입니다. 출처는 docs/SOURCES.md.
 *  - familyTypes: 'single_parent' | 'grandparent' | 'multicultural' | 'multi_child' (여러 개 가능)
 *  - incomeMax: 해당 가구 소득인정액 상한(기준중위소득 %). null이면 소득 무관.
 *  - incomeMin: 하한이 따로 있는 사업(예: 50% 초과~100% 이하)에만 사용.
 *  - childAgeMax: 대상 자녀 나이 상한(만 나이). 없으면 제한 없음.
 *  - childCountMin: 필요한 최소 자녀 수(다자녀 2·3명 기준).
 *  - estimate: 예상 지원 요약 바 계산용. unit = perChildMonthly | fixedMonthly | perChildAnnual | fixedAnnual | once | none
 *  - docs[].type: 'required'(필수) | 'conditional'(해당 시) | 'check'(기관 확인)
 *  - 3개월 갱신 순서: 수치(benefit/table) → docs → caution → localOverrides → verifiedQuarter
 */
(function (root, factory) {
  var data = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = data;
  }
  if (root) {
    root.WOORICARE = root.WOORICARE || {};
    Object.keys(data).forEach(function (key) {
      root.WOORICARE[key] = data[key];
    });
  }
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null, function () {
  'use strict';

  var Q = '2026 Q4';

  function local(seoul, gyeonggi, metro, nonmetro, declining, common) {
    return {
      seoul: seoul,
      gyeonggi: gyeonggi,
      metro: metro,
      nonmetro: nonmetro,
      declining: declining,
      default: common || '전국 공통 기준이 적용됩니다.'
    };
  }

  var POLICIES = [
    {
      id: 'single_parent_allowance',
      name: '한부모·조손가족 아동양육비',
      categories: ['현금지원', '한부모', '조손'],
      familyTypes: ['single_parent', 'grandparent'],
      childAgeMax: 22,
      incomeMax: 65,
      timing: '상시 신청 · 매월 지급',
      timingType: 'always',
      summary:
        '기준중위소득 65% 이하 한부모·조손가구에 자녀 1인당 월 23만원을 주고, 조손·청년 한부모는 월 10만원을 더 줍니다.',
      benefit:
        '아동양육비 자녀 1인당 월 23만원(만 18세 미만, 고3 12월까지는 22세 미만). 추가아동양육비 자녀 1인당 월 10만원(조손 및 35세 이상 미혼 한부모의 5세 이하 자녀, 25~34세 청년 한부모의 18세 미만 자녀). 아동교육지원비(학용품비) 초·중·고 자녀 1인당 연 10만원. 2026년 65% 기준: 2인 2,729,540원 / 3인 3,483,373원 / 4인 4,221,580원 / 5인 4,911,867원.',
      highlights: ['자녀 1인당 월 23만', '추가 월 10만', '학용품비 연 10만'],
      channel: '주민등록지 읍·면·동 행정복지센터, 복지로(www.bokjiro.go.kr)',
      officialUrl: 'https://www.mogef.go.kr/sp/fam/sp_fam_f006.do',
      urlLabel: '성평등가족부 한부모가족 자녀양육 지원',
      docs: [
        { label: '사회복지서비스 및 급여 제공 신청서', type: 'required' },
        { label: '신분증', type: 'required' },
        { label: '주민등록등본·가족관계증명서', type: 'required' },
        { label: '소득·재산 확인서류(임대차계약서 등)', type: 'required', note: '근로·사업소득은 30% 공제 후 소득인정액 계산' },
        { label: '금융정보 등 제공동의서', type: 'required' },
        { label: '한부모가족증명서', type: 'conditional', note: '이미 발급받았다면 지참' }
      ],
      overlapTags: ['가정위탁 양육보조금과 중복 불가', '학용품비는 교육급여·장애인 교육비와 중복 불가', '생계급여와는 별도로 받을 수 있음'],
      caution:
        '아동양육비를 받는 자녀가 만 18세가 되면(재학 중이면 고3 12월까지) 지원이 끝납니다. 소득·재산이 바뀌면 즉시 신고해야 하고, 1월에 새 기준중위소득으로 자격이 다시 계산됩니다.',
      table: {
        title: '2026년 한부모·조손 소득인정액 상한',
        head: ['가구원 수', '기준중위소득', '65% 이하', '72% 이하(청소년한부모 증명서)'],
        rows: [
          ['2인', '4,199,292원', '2,729,540원', '3,023,490원'],
          ['3인', '5,359,036원', '3,483,373원', '3,858,506원'],
          ['4인', '6,494,738원', '4,221,580원', '4,676,211원'],
          ['5인', '7,556,719원', '4,911,867원', '5,440,838원']
        ]
      },
      estimate: { unit: 'perChildMonthly', amount: 230000, note: '자녀 1인당' },
      localOverrides: local(
        '서울: 자치구 조례에 따라 한부모 가족 교육비·월세 보조가 추가되는 경우가 있습니다. 동작·관악·서초구는 관할 행정복지센터에서 신청하고, 서울시 한부모가족지원 사업은 자치구별로 다릅니다.',
        '경기·인천: 시·군·구 청소년한부모 자립지원과 한부모 주거 보조를 함께 확인하세요.',
        '광역시: 구·군별 한부모 가족 지원 조례와 가족센터 프로그램을 확인하세요.',
        '비수도권: 시·군 조례에 따른 학용품비·월세 보조 추가 여부를 확인하세요.',
        '인구감소지역: 지자체 추가 지원과 청년 정착 지원을 함께 확인하세요.',
        '전국 공통: 2026년 기준중위소득 65% 이하, 자녀 1인당 월 23만원.'
      ),
      verifiedQuarter: Q
    },

    {
      id: 'single_parent_teen',
      name: '청소년한부모 아동양육비·자립지원',
      categories: ['현금지원', '한부모', '자립'],
      familyTypes: ['single_parent'],
      parentAgeMax: 24,
      childAgeMax: 22,
      incomeMax: 72,
      timing: '상시 신청 · 매월 20일 지급',
      timingType: 'always',
      summary:
        '24세 이하 청소년한부모에게 아동양육비 월 37~40만원, 검정고시 학습지원 연 154만원, 자립촉진수당 월 10만원을 줍니다.',
      benefit:
        '아동양육비: 0~1세 자녀 월 40만원, 2세 이상 자녀 월 37만원(기준중위소득 65% 이하). 검정고시·재학 학습지원: 가구당 연 154만원 이내(학원 등록비·교통비·교복구입비 등). 자립촉진수당: 학업·직업훈련·취업활동을 하면 가구당 월 10만원. 한부모가족증명서는 72% 이하까지 발급: 4인 4,676,211원.',
      highlights: ['0~1세 월 40만', '학습지원 154만', '자립촉진수당 10만'],
      channel: '읍·면·동 행정복지센터, 복지로, 가족상담전화 1577-4206',
      officialUrl: 'https://www.mogef.go.kr/sp/fam/sp_fam_f007.do',
      urlLabel: '성평등가족부 청소년 한부모 아동양육 및 자립지원',
      docs: [
        { label: '사회복지서비스 및 급여 제공 신청서', type: 'required' },
        { label: '신분증·주민등록등본', type: 'required' },
        { label: '가족관계증명서(청소년한부모 확인)', type: 'required' },
        { label: '재학증명서·학원 등록증·재직증명서', type: 'conditional', note: '학습지원·자립촉진수당 신청 시' },
        { label: '소득·재산 확인서류', type: 'required' }
      ],
      overlapTags: ['일반 한부모 아동양육비와 중복 불가(청소년한부모 기준 적용)', '자립촉진수당은 학업·취업활동 기간에만 지급'],
      caution:
        '만 25세가 되면 청소년한부모 지원에서 일반 한부모 지원(월 23만원)으로 바뀝니다. 자립촉진수당은 최근 1년 내 학업·직업훈련·취업활동 실적이 있고 10일 이상 지속돼야 인정됩니다.',
      estimate: { unit: 'perChildMonthly', amount: 370000, note: '2세 이상 기준' },
      localOverrides: local(
        '서울: 자치구 가족센터에서 청소년한부모 자립 프로그램·검정고시반을 운영합니다. 동작·관악·서초구는 구 가족센터에 문의하세요.',
        '경기·인천: 청소년한부모 자립지원관(공동생활가정)과 취업 연계 프로그램을 함께 확인하세요.',
        '광역시: 구·군 청소년한부모 지원 사업과 위탁 기관을 확인하세요.',
        '비수도권: 시·군 청소년한부모 자립지원관 설치 여부를 확인하세요.',
        '인구감소지역: 청소년한부모 주거·취업 지원을 지자체와 함께 확인하세요.',
        '전국 공통: 65% 이하 아동양육비, 72% 이하 증명서.'
      ),
      verifiedQuarter: Q
    },

    {
      id: 'child_support_advance',
      name: '양육비 선지급·이행확보 지원',
      categories: ['현금지원', '한부모', '법률지원'],
      familyTypes: ['single_parent'],
      incomeMax: null,
      timing: '상시 신청 · 매월 25일 지급',
      timingType: 'urgent',
      summary:
        '양육비를 받지 못하는 한부모가구에 국가가 자녀 1인당 월 최대 20만원을 먼저 지급하고, 채무자에게 회수합니다.',
      benefit:
        '2025년 7월 1일 시행. 2026년 10월 29일부터 소득기준(기준중위소득 150% 이하)이 폐지되어 소득과 관계없이 신청할 수 있습니다. 자녀 1인당 월 최대 20만원(집행권원에 적힌 양육비를 초과할 수 없음), 만 18세까지. 매월 25일 지급. 양육비이행관리원은 선지급과 함께 법률지원·채권추심·면접교섭 지원을 제공합니다.',
      highlights: ['월 최대 20만', '소득기준 폐지', '만 18세까지'],
      channel: '양육비이행관리원 온라인(www.childsupport.or.kr), 우편(서울 중구 퇴계로 173, 24층)',
      officialUrl: 'https://www.childsupport.or.kr/lay1/S1T134C136/contents.do',
      urlLabel: '양육비이행관리원 선지급제 안내',
      docs: [
        { label: '양육비 선지급 신청서·개인정보 동의서', type: 'required' },
        { label: '집행권원 일체(양육비부담조서·조정조서·판결문)', type: 'required', note: '양육비 금액·지급일·지급 주체가 정해져 있어야 함' },
        { label: '양육비 입금통장 최근 3개월 내역', type: 'required' },
        { label: '양육비 이행확보 노력 증빙(법률지원·추심 신청 접수증 등)', type: 'required' },
        { label: '가족관계증명서·기본증명서·혼인관계증명서·주민등록등본', type: 'required' },
        { label: '통장사본', type: 'required' }
      ],
      overlapTags: ['양육비를 이미 받고 있으면(직전 3개월 평균이 선지급금 이상) 대상 아님', '과거 미지급 양육비는 소급 지급되지 않음'],
      caution:
        '집행권원이 있어야 합니다. 별거 중이거나 사별한 경우는 대상이 아니며, 양육비 채무자가 외국인이라도 자녀가 한국 국적이면 신청할 수 있습니다. 자격 조사에 1~2개월 걸릴 수 있습니다.',
      estimate: { unit: 'perChildMonthly', amount: 200000, note: '최대', conditional: true },
      localOverrides: local(
        '서울: 양육비이행관리원 본원(중구)과 서울시 한부모가족지원 상담 창구에서 서류 작성 상담을 받을 수 있습니다.',
        '경기·인천: 거주지 가까운 양육비이행관리원 지부·출장소에 우편·온라인으로 신청하세요.',
        '광역시: 양육비이행관리원 지역 사무소에서 대면 상담이 가능합니다.',
        '비수도권: 우편 신청이 원칙이며, 가족센터에서 서류 준비를 도와줍니다.',
        '인구감소지역: 우편·온라인 신청 후 담당자와 전화로 진행하세요.',
        '전국 공통: 2026.10.29 이후 소득기준 없음, 자녀 1인당 월 최대 20만원.'
      ),
      verifiedQuarter: Q
    },

    {
      id: 'single_parent_housing',
      name: '한부모 주거지원 (매입·전세임대·전세자금)',
      categories: ['주거', '한부모', '조손'],
      familyTypes: ['single_parent', 'grandparent'],
      incomeMax: 100,
      timing: '공고별 모집 · 대출 상시',
      timingType: 'deadline',
      summary:
        '보호대상 한부모가족은 매입·전세임대 1순위, 버팀목 전세자금 우대 1.0%p, 디딤돌 0.5%p를 받습니다.',
      benefit:
        'LH 기존주택 매입임대·전세임대 1순위(임대료 시세 30% 수준, 매입임대 보증금 지원(공고별 최대 1,200만원)). 버팀목 전세자금: 연소득 5천만원 이하 한부모 우대 1.0%p, 한도 수도권 1.2억원. 디딤돌: 부부합산 연소득 6천만원 이하 0.5%p. 주거급여: 소득인정액 기준중위소득 48% 이하 가구에 임차급여.',
      highlights: ['임대 1순위', '버팀목 1.0%p', '보증금 1,200만'],
      channel: 'LH청약플러스(apply.lh.or.kr), SH·지자체 공고, 기금e든든, 수탁은행',
      officialUrl: 'https://apply.lh.or.kr',
      urlLabel: 'LH청약플러스 임대주택 공고',
      docs: [
        { label: '한부모가족증명서(보호대상 확인)', type: 'required' },
        { label: '주민등록등본·가족관계증명서', type: 'required' },
        { label: '무주택 확인서(세대구성원 전원)', type: 'required' },
        { label: '소득·자산 확인서류', type: 'required' },
        { label: '임대차계약서·계약금 영수증', type: 'conditional', note: '전세자금대출 신청 시' }
      ],
      overlapTags: ['임대주택과 전세자금대출은 동시에 이용할 수 없음', '디딤돌·버팀목 우대는 다른 우대와 중복 적용되지 않음'],
      caution:
        '임대주택은 공고일 기준 무주택 세대구성원이어야 하고 총자산·자동차 기준을 함께 봅니다. 매입임대는 대기가 길 수 있어 국민·전세임대를 함께 신청하는 편이 안전합니다. 2026년 1월부터 전세임대는 법인 소유 주택과 계약할 수 없습니다.',
      estimate: { unit: 'none', note: '임대료·금리 차이' },
      localOverrides: local(
        '서울: SH·LH 공고를 함께 보세요. 동작·관악·서초구는 자치구 주거복지센터에서 임대·주거급여 상담을 받을 수 있습니다.',
        '경기·인천: LH·GH 공고와 시·군 주거복지센터를 함께 확인하세요.',
        '광역시: 도시공사 임대주택 공고와 구·군 주거복지센터를 확인하세요.',
        '비수도권: LH 지역본부 공고와 군·구 주거급여 담당 부서에 문의하세요.',
        '인구감소지역: 빈집·청년 주택 등 지자체 주거 사업을 함께 확인하세요.',
        '전국 공통: 보호대상 한부모가족은 매입·전세임대 1순위.'
      ),
      verifiedQuarter: Q
    },

    {
      id: 'single_parent_facility',
      name: '한부모가족복지시설 입소·생활보조금',
      categories: ['주거', '한부모', '자립'],
      familyTypes: ['single_parent', 'grandparent'],
      incomeMax: 100,
      timing: '상시 입소 신청',
      timingType: 'always',
      summary:
        '무주택 한부모가족은 복지시설에서 주거·자립 지원을 받고, 입소 가구에는 생활보조금 월 10만원을 줍니다.',
      benefit:
        '입소 대상: 소득인정액 기준중위소득 100% 이하 무주택 한부모가족. 미혼모·미혼부, 가정폭력·성폭력 피해자 등은 소득과 관계없이 입소할 수 있습니다. 시설 유형: 미혼모·부 지원시설, 양육모 그룹홈, 자립지원 공동생활가정, 일시보호시설. 생활보조금 가구당 월 10만원(65% 이하). 퇴소 후 주거·취업 자립지원과 연계.',
      highlights: ['입소 시 주거 제공', '생활보조금 월 10만', '퇴소 후 자립 연계'],
      channel: '읍·면·동 행정복지센터, 시·군·구 한부모가족 담당 부서, 복지로',
      officialUrl: 'https://www.bokjiro.go.kr',
      urlLabel: '복지로 한부모가족 지원',
      docs: [
        { label: '입소 신청서', type: 'required' },
        { label: '신분증·주민등록등본', type: 'required' },
        { label: '가족관계증명서', type: 'required' },
        { label: '소득·재산 확인서류', type: 'required' },
        { label: '미혼모·부 확인서류', type: 'conditional' }
      ],
      overlapTags: ['생계급여·긴급복지 생계지원과 생활보조금 중복 불가', '시설 입소 중에는 주거급여 대상에서 제외될 수 있음'],
      caution:
        '시설마다 입소 가능 연령·자녀 연령·퇴소 기한이 다르고 대기자가 있을 수 있습니다. 입소 전에 시·군·구 담당 부서에서 시설 목록과 상담을 받으세요.',
      estimate: { unit: 'fixedMonthly', amount: 100000, note: '생활보조금', conditional: true },
      localOverrides: local(
        '서울: 서울시 한부모가족지원 시설(미혼모·부 지원시설, 양육모 그룹홈)은 자치구를 통해 신청합니다. 동작·관악·서초구는 구 가족담당 부서에 문의하세요.',
        '경기·인천: 시·군·구 한부모가족 담당 부서에서 시설 목록을 안내받으세요.',
        '광역시: 구·군 여성가족 부서에서 입소 상담을 받으세요.',
        '비수도권: 시·군 한부모가족 담당 부서와 가족센터가 연계합니다.',
        '인구감소지역: 인근 시·군 시설까지 함께 확인하세요.',
        '전국 공통: 소득인정액 100% 이하 무주택 한부모가족 입소 가능.'
      ),
      verifiedQuarter: Q
    },

    {
      id: 'multicultural_visit_edu',
      name: '다문화가족 방문교육 (한국어·부모교육·자녀생활)',
      categories: ['교육', '다문화'],
      familyTypes: ['multicultural'],
      incomeMax: null,
      timing: '연중 모집 · 센터 일정',
      timingType: 'always',
      summary:
        '가족센터 방문지도사가 집으로 찾아가 한국어 1~4단계, 생애주기 부모교육 3회, 자녀생활(만 3~12세)을 지원합니다.',
      benefit:
        '방문 한국어교육: 최초 입국 5년 이하 결혼이민자·중도입국자녀, 1~4단계. 방문 부모교육: 임신·출산·영아기, 유아기, 아동기 각 1회(최대 18개월, 총 3회). 자녀생활서비스: 만 3~12세 다문화가족 자녀·중도입국자녀(초등 재학 시 12세 초과 가능), 독서코칭·숙제지도·생활습관·진로지도. 2014년 10월부터 자녀생활은 소득구간별 본인부담금이 있습니다.',
      highlights: ['집으로 방문', '한국어 1~4단계', '자녀생활 만3~12세'],
      channel: '거주지 가족센터(다문화가족지원센터), 정부24·패밀리넷, 다누리 1577-1366',
      officialUrl: 'https://www.gov.kr/portal/service/serviceInfo/PTR000050660',
      urlLabel: '정부24 다문화가족 방문교육서비스',
      docs: [
        { label: '개인정보 수집·이용동의서, 제3자 제공 동의서', type: 'required' },
        { label: '회원등록 신청서·프로그램 신청서', type: 'required' },
        { label: '방문교육 서비스 본인부담금 사업 신청서', type: 'conditional', note: '자녀생활서비스 이용 시' },
        { label: '주민등록등본 또는 가족관계증명서+외국인등록증(여권) 사본', type: 'required' }
      ],
      overlapTags: ['언어발달지원·다문화학생 멘토링·결혼이민자 역량강화와 동시 지원 불가', '같은 가구에 방문교육 2개 동시 제공 불가(쌍둥이 그룹수업 예외)'],
      caution:
        '센터마다 모집 시기와 인원이 달라 대기할 수 있습니다. 방문 한국어교육은 입국 5년이 지나면 원칙적으로 대상이 아니지만 임신·출산·가족돌봄 사유가 있으면 지자체 협의로 지원될 수 있습니다.',
      estimate: { unit: 'none', note: '서비스 이용' },
      localOverrides: local(
        '서울: 25개 자치구 가족센터에서 신청합니다. 동작·관악·서초구 가족센터 모두 방문교육을 운영하며, 자녀생활 본인부담은 소득구간에 따라 다릅니다.',
        '경기·인천: 시·군·구 가족센터에서 방문교육과 통번역을 함께 신청할 수 있습니다.',
        '광역시: 구·군 가족센터별 지원 언어와 모집 일정을 확인하세요.',
        '비수도권: 군·구 가족센터가 멀리 있으면 방문교육을 우선 신청하세요.',
        '인구감소지역: 방문교육·찾아가는 통번역 사업을 함께 확인하세요.',
        '전국 공통: 다누리콜센터 1577-1366에서 가까운 센터를 안내받을 수 있습니다.'
      ),
      verifiedQuarter: Q
    },

    {
      id: 'multicultural_language',
      name: '다문화가족 자녀 언어발달지원',
      categories: ['교육', '다문화', '아동'],
      familyTypes: ['multicultural'],
      childAgeMax: 12,
      incomeMax: null,
      timing: '연중 신청 · 평가 후 6개월',
      timingType: 'urgent',
      summary:
        '만 12세 이하 다문화가족 자녀에게 언어발달 평가, 언어교육, 부모 상담을 무료로 지원합니다.',
      benefit:
        '언어발달 정도를 평가한 뒤 언어교육(1회 6개월 원칙)과 부모 상담·교육방법 안내를 제공합니다. 가족센터 방문 수업이 원칙이고 필요하면 방문 수업도 가능합니다. 비용은 무료입니다.',
      highlights: ['만 12세 이하', '평가·교육 무료', '부모 상담 포함'],
      channel: '거주지 가족센터, 다누리 1577-1366',
      officialUrl: 'https://www.liveinkorea.kr/web/lay1/S1T118C120/contents.do',
      urlLabel: '다누리 가족센터 주요 서비스',
      docs: [
        { label: '가족센터 회원등록·프로그램 신청서', type: 'required' },
        { label: '가족관계증명서·주민등록등본', type: 'required' },
        { label: '외국인등록증 사본(해당 시)', type: 'conditional' },
        { label: '언어발달 검사·진단서(있는 경우)', type: 'conditional', note: '이미 병원 검사를 받았다면 지참' }
      ],
      overlapTags: ['발달재활서비스(언어치료 바우처)와 중복 불가', '방문교육 자녀생활서비스와 같은 기간 동시 이용 불가'],
      caution:
        '만 12세를 넘으면 대상이 아니지만 초등학교 재학 중이면 12세를 넘어도 지원될 수 있습니다. 언어발달 지연이 의심되면 센터 평가와 별도로 병원 검사가 필요할 수 있습니다.',
      estimate: { unit: 'none', note: '교육비 무료' },
      localOverrides: local(
        '서울: 자치구 가족센터에서 언어발달 평가를 신청합니다. 동작·관악·서초구 가족센터 모두 운영합니다.',
        '경기·인천: 시·군·구 가족센터에서 평가 후 언어교육을 연계합니다.',
        '광역시: 구·군 가족센터별 평가 가능 연령과 대기 기간을 확인하세요.',
        '비수도권: 가족센터가 멀면 방문 수업 가능 여부를 문의하세요.',
        '인구감소지역: 인근 시·군 센터와 순회 언어치료를 확인하세요.',
        '전국 공통: 만 12세 이하 다문화가족 자녀 무료.'
      ),
      verifiedQuarter: Q
    },

    {
      id: 'multicultural_translate',
      name: '다문화가족 통번역·이중언어 환경조성',
      categories: ['상담', '다문화', '교육'],
      familyTypes: ['multicultural'],
      incomeMax: null,
      timing: '상시 · 센터 예약',
      timingType: 'always',
      summary:
        '병원·학교·경찰·행정기관 이용을 돕는 통번역과, 영유아 가정의 이중언어 환경조성 코칭을 무료로 제공합니다.',
      benefit:
        '통역·번역: 베트남어, 중국어, 영어, 필리핀어, 몽골어, 태국어, 러시아어, 인도네시아어, 캄보디아어, 일본어, 네팔어 등 센터별 1~4개 언어로 일상·의료·법률·교육 통역과 생활문서 번역을 지원합니다. 이중언어 환경조성: 영유아 자녀를 둔 다문화가족에 부모-자녀 상호작용, 놀이, 동화·동요 활용법을 코칭합니다. 다누리콜센터 1577-1366은 13개 언어로 상담합니다.',
      highlights: ['통역·번역 무료', '13개 언어 상담', '이중언어 코칭'],
      channel: '가족센터, 다누리콜센터 1577-1366, 다누리 포털(liveinkorea.kr)',
      officialUrl: 'https://www.liveinkorea.kr/web/lay1/S1T118C120/contents.do',
      urlLabel: '다누리 가족센터 주요 서비스',
      docs: [
        { label: '가족센터 회원등록', type: 'required' },
        { label: '신분증·외국인등록증', type: 'required' },
        { label: '가족관계증명서', type: 'conditional' }
      ],
      overlapTags: ['통번역은 기관별 무료 지원과 중복되지 않도록 확인', '이중언어 코칭은 방문교육과 동시 진행 불가'],
      caution:
        '통번역 가능 언어와 시간은 센터마다 다르므로 미리 예약해야 합니다. 긴급 상황(병원 응급실·경찰)은 다누리콜센터 1577-1366을 먼저 이용하세요.',
      estimate: { unit: 'none', note: '서비스 이용' },
      localOverrides: local(
        '서울: 동작·관악·서초구 가족센터와 서울시 다문화가족 ‘한울타리’에서 통번역·이중언어 프로그램을 운영합니다.',
        '경기·인천: 시·군·구 가족센터에서 통번역과 이중언어 프로그램을 함께 신청하세요.',
        '광역시: 구·군 가족센터별 지원 언어를 확인하세요.',
        '비수도권: 찾아가는 통번역과 다누리 전화 통역을 이용하세요.',
        '인구감소지역: 다누리 전화 통역이 가장 빠릅니다.',
        '전국 공통: 다누리 1577-1366, 13개 언어 상담.'
      ),
      verifiedQuarter: Q
    },

    {
      id: 'multicultural_child_edu',
      name: '다문화가족 자녀 교육활동비·방문학습',
      categories: ['교육', '다문화', '아동'],
      familyTypes: ['multicultural'],
      childAgeMax: 18,
      incomeMin: 50,
      incomeMax: 100,
      timing: '연초 모집 · 학기별',
      timingType: 'deadline',
      summary:
        '기준중위소득 50% 초과~100% 이하 다문화가족 자녀(7~18세)에게 연 40~60만원 교육활동비를, 만 3~15세에는 방문학습을 지원합니다.',
      benefit:
        '저소득 다문화가족 자녀 교육활동비(교육급여 미수급 가구): 초등 연 40만원, 중학 연 50만원, 고등 연 60만원(서울 기준, 지자체별로 다름). 다문화가족 자녀 방문학습: 만 3~15세, 국어·영어·수학·사회·과학 중 1과목 방문학습. 가족센터 기초학습·진로설계 지원은 별도로 신청합니다.',
      highlights: ['초 40·중 50·고 60만', '방문학습 만3~15세', '중위 100% 이하'],
      channel: '거주지 자치구 가족센터, 시·도 다문화 담당 부서',
      officialUrl: 'https://news.seoul.go.kr/welfare/archives/561680',
      urlLabel: '서울시 2026 다문화가족 지원사업',
      docs: [
        { label: '교육활동비 신청서', type: 'required' },
        { label: '주민등록등본·가족관계증명서', type: 'required' },
        { label: '재학증명서(7~18세)', type: 'required' },
        { label: '통장사본', type: 'required' },
        { label: '교육급여 미수급 확인', type: 'check', note: '교육급여를 받으면 교육활동비 대상에서 제외' }
      ],
      overlapTags: ['교육급여 수급자는 교육활동비 중복 불가', '방문학습과 방문교육 자녀생활서비스는 동시 이용 불가'],
      caution:
        '교육활동비는 교육급여(중위 50% 이하)를 받지 않는 가구가 대상이라 소득 구간을 정확히 확인해야 합니다. 방문학습은 수행기관 공모·모집 시기에 따라 신청이 일찍 마감될 수 있습니다.',
      estimate: { unit: 'perChildAnnual', amount: 400000, note: '초등 기준' },
      localOverrides: local(
        '서울: 25개 자치구 가족센터에서 교육활동비를 신청합니다. 동작·관악·서초구 모두 운영하며 초 40·중 50·고 60만원입니다.',
        '경기·인천: 시·군별 교육활동비 단가와 방문학습 수행기관을 확인하세요.',
        '광역시: 구·군 가족센터에서 교육활동비·방문학습을 함께 안내합니다.',
        '비수도권: 시·군 교육지원청과 가족센터의 다문화 자녀 학습지원을 확인하세요.',
        '인구감소지역: 방문학습 수행기관이 없을 수 있어 가족센터에 먼저 문의하세요.',
        '전국 공통: 교육급여 미수급·중위 100% 이하 7~18세.'
      ),
      verifiedQuarter: Q
    },

    {
      id: 'multicultural_nationality',
      name: '사회통합프로그램·국적취득 지원',
      categories: ['교육', '다문화', '체류'],
      familyTypes: ['multicultural'],
      incomeMax: null,
      timing: '과정별 모집 · 상시',
      timingType: 'always',
      summary:
        '국적·영주권을 준비하는 결혼이민자에게 무료 한국어·한국사회 교육을 제공하고, 이수 시 귀화시험 면제·가점을 줍니다.',
      benefit:
        '사회통합프로그램 0~5단계: 한국어와 한국문화, 한국사회 이해(영주 70시간·국적 100시간). 국적취득 시 귀화용 종합평가, 영주 시 영주용 종합평가를 봅니다. 이수하면 체류허가·영주·국적 신청 시 가점 또는 귀화시험 면제를 받습니다. 사전평가 응시료 38,000원. 가족센터 결혼이민자 역량강화 한국어 7개 과정도 별도로 운영합니다.',
      highlights: ['무료 한국어·사회교육', '귀화시험 면제', '영주·국적 가점'],
      channel: '사회통합정보망(socinet.go.kr), 법무부 출입국·외국인청, 가족센터',
      officialUrl: 'https://www.socinet.go.kr',
      urlLabel: '사회통합정보망',
      docs: [
        { label: '외국인등록증 또는 거소신고증', type: 'required' },
        { label: '사회통합정보망 회원가입', type: 'required' },
        { label: '사전평가 응시(단계배정)', type: 'conditional', note: '0단계부터 시작하면 생략 가능' },
        { label: '가족관계증명서(결혼이민자 확인)', type: 'conditional' }
      ],
      overlapTags: ['같은 단계·같은 과정 중복 수강 불가', '가족센터 한국어교육과 사회통합프로그램은 과정이 달라 함께 들을 수 있음'],
      caution:
        '과정신청 기간이 정해져 있어 사회통합정보망에서 확인해야 합니다. 국적 심사에 필요한 서류와 체류 요건은 출입국·외국인청 안내를 따르세요.',
      estimate: { unit: 'none', note: '교육비 무료' },
      localOverrides: local(
        '서울: 사회통합프로그램 운영기관이 자치구마다 있습니다. 동작·관악·서초구는 가족센터와 가까운 운영기관을 확인하세요.',
        '경기·인천: 시·군 운영기관과 가족센터 한국어 과정을 함께 확인하세요.',
        '광역시: 구·군 운영기관의 단계별 개설 여부를 확인하세요.',
        '비수도권: 가까운 운영기관이 적어 온라인 과정을 함께 확인하세요.',
        '인구감소지역: 원거리 운영기관 대신 가족센터 방문 한국어교육을 우선하세요.',
        '전국 공통: 사회통합정보망에서 운영기관·과정신청 기간 확인.'
      ),
      verifiedQuarter: Q
    },

    {
      id: 'multi_car_tax',
      name: '다자녀 자동차 취득세 감면',
      categories: ['세금', '다자녀'],
      familyTypes: ['multi_child'],
      childCountMin: 2,
      incomeMax: null,
      timing: '차량 등록 시 신청',
      timingType: 'deadline',
      summary:
        '18세 미만 자녀 2명 이상 가구는 자동차 취득세 50%, 3명 이상은 최대 전액(140만원 한도) 감면받습니다.',
      benefit:
        '2자녀: 취득세 50%(승용 70만원 한도). 3자녀 이상: 승용 140만원 한도 면제, 7~10인승 승용·15인승 이하 승합·1톤 이하 화물은 전액 면제(취득세 200만원 초과 시 15% 최소납부). 2027년 12월 31일까지 취득·등록분, 가구당 먼저 신청하는 1대.',
      highlights: ['2자녀 50%', '3자녀 140만', '2027년까지'],
      channel: '차량 등록 시·군·구청 세무과, 위택스, 자동차등록사업소',
      officialUrl: 'https://www.law.go.kr/LSW/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1032180475',
      urlLabel: '지방세특례제한법 제22조의2',
      docs: [
        { label: '다자녀 감면 신청서', type: 'required' },
        { label: '가족관계증명서(상세, 주민번호 모두 표시)', type: 'required' },
        { label: '자동차 등록 관련 서류', type: 'required' }
      ],
      overlapTags: ['가구당 1대만 감면', '배우자 외 공동명의는 감면 불가'],
      caution:
        '등록일 기준 18세 미만 자녀 수로 판단하며 태아는 포함되지 않습니다. 등록 후 1년 안에 다른 사람에게 소유권을 이전하면 감면세를 추징합니다(사망·혼인·해외이민·면허취소, 배우자 이전은 예외).',
      estimate: { unit: 'once', amount: 700000, note: '2자녀·승용 한도' },
      localOverrides: local(
        '서울: 자치구 세무과 또는 자동차등록사업소에서 등록과 동시에 신청합니다. 동작·관악·서초구 모두 가능합니다.',
        '경기·인천: 시·군 차량등록사업소에서 가족관계증명서를 내고 감면 신청하세요.',
        '광역시: 구·군 세무과에서 등록 전 감면 한도를 확인하세요.',
        '비수도권: 시·군 차량등록사업소에서 신청하며 위택스로 조회할 수 있습니다.',
        '인구감소지역: 등록 전 시·군 세무과에 감면 가능 여부를 확인하세요.',
        '전국 공통: 2027.12.31까지, 가구당 1대.'
      ),
      verifiedQuarter: Q
    },

    {
      id: 'multi_utility',
      name: '다자녀 공공요금 감면 (전기·가스·지역난방·하수도)',
      categories: ['공공요금', '다자녀'],
      familyTypes: ['multi_child'],
      childCountMin: 2,
      incomeMax: null,
      timing: '상시 신청 · 신청월부터',
      timingType: 'always',
      summary:
        '3자녀 이상 가구는 전기요금 30%(월 1.6만원 한도), 도시가스 동절기 월 1.8만원, 지역난방 월 4,000원을 감면받습니다.',
      benefit:
        '전기: 3자녀 이상 주택용 요금 30%, 월 16,000원 한도(출산 3년 미만 영아 가구·5인 이상 대가족도 별도 할인). 도시가스: 3자녀 이상 취사·난방용 동절기(12~3월) 월 18,000원, 그 외 월 2,470원, 취사전용 월 420원. 지역난방: 3자녀 이상 월 4,000원 상당. 서울 하수도: 2자녀 이상 30%(2026년 3월 납기분부터 2자녀 확대).',
      highlights: ['전기 30%', '가스 동절기 1.8만', '서울 하수도 2자녀'],
      channel: '한전ON·고객센터 123, 도시가스 공급사, 주민센터·정부24 요금감면 일괄신청',
      officialUrl: 'https://www.gov.kr/portal/rcvfvrSvc/main',
      urlLabel: '정부24 요금감면 안내',
      docs: [
        { label: '요금감면 신청서', type: 'required' },
        { label: '주민등록등본(세대주·자녀 관계 확인)', type: 'required' },
        { label: '가족관계증명서', type: 'conditional', note: '세대분리 자녀가 있을 때' },
        { label: '전기·가스 고객번호', type: 'required' }
      ],
      overlapTags: ['전기·가스·지역난방은 각각 신청', '같은 요금 안에서 여러 감면 자격은 가장 높은 한도 하나만 적용'],
      caution:
        '전기·가스는 3자녀부터이고 자동차·KTX와 달리 태아를 세지 않습니다. 신청일이 속한 달부터 적용되며(도시가스는 신청 다음 날), 도시가스 감면 한도는 공급사·사용 용도에 따라 다를 수 있고, 매년 자격 확인서를 갱신해야 감면이 끊기지 않습니다. 장기공공임대·복지시설은 기본요금 전액 감면으로 제외될 수 있습니다.',
      estimate: { unit: 'fixedMonthly', amount: 16000, note: '전기 한도', minChildCount: 3 },
      localOverrides: local(
        '서울: 하수도 요금 30% 감면이 2자녀 이상으로 확대되었습니다(2026년 3월 납기분부터). 동작·관악·서초구는 동주민센터에 고객번호를 알려 신청하세요.',
        '경기·인천: 시·군 상하수도 조례의 다자녀 감면과 도시가스 공급사를 확인하세요.',
        '광역시: 구·군 상수도 사업본부와 지역난방 공급사를 확인하세요.',
        '비수도권: 시·군 상하수도 조례와 도시가스 공급사를 확인하세요.',
        '인구감소지역: 지자체 추가 감면과 에너지바우처를 함께 확인하세요.',
        '전국 공통: 전기·가스 3자녀 이상.'
      ),
      verifiedQuarter: Q
    },

    {
      id: 'multi_transit',
      name: '다자녀 KTX·SRT·K-패스·고속도로 할인',
      categories: ['교통', '다자녀'],
      familyTypes: ['multi_child'],
      childCountMin: 2,
      incomeMax: null,
      timing: '사전 등록 필수',
      timingType: 'always',
      summary:
        '25세 미만 자녀 2명 이상 가구는 KTX 어른 운임 30~50%, K-패스 환급, 3자녀는 주말 고속도로 20% 감면을 받습니다.',
      benefit:
        'KTX 다자녀 행복: 25세 미만 자녀 2명 등록 시 어른 운임 30%, 3명 이상 50%. 부모를 포함한 등록 가족 3명 이상이 함께 좌석을 이용해야 하며 1일 2회·월 8회, 설·추석 특별수송기간 제외. 2026년 9월부터 SRT 노선도 코레일+에서 예매하며, 다자녀 할인은 코레일 다자녀 행복 기준으로 안내되고 있습니다. K-패스: 월 15회 이상 대중교통 이용 시 30%(2자녀)·50%(3자녀) 환급. 3자녀 이상은 2026년 하반기부터 주말·공휴일 고속도로 통행료 20% 감면(하이패스 사전 등록).',
      highlights: ['KTX 30~50%', 'K-패스 30~50%', '3자녀 고속도로 20%'],
      channel: '정부24 행복출산 다자녀 등록, 코레일+ 앱, K-패스 앱, 한국도로공사',
      officialUrl: 'https://www.gov.kr/portal/service/serviceInfo/B55145700033',
      urlLabel: '정부24 다자녀행복(운임할인)',
      docs: [
        { label: '가족관계증명서(코레일 첫 등록)', type: 'required' },
        { label: '코레일 멤버십 회원 가입', type: 'required' },
        { label: 'K-패스 카드(2자녀 이상)', type: 'conditional' },
        { label: '하이패스 카드·차량 등록', type: 'conditional', note: '고속도로 감면 시' }
      ],
      overlapTags: ['KTX 다자녀 할인은 다른 할인과 중복 불가', '어린이·유아 운임에는 별도 규정 적용'],
      caution:
        '할인은 어른 운임에만 적용되고 어린이·유아 운임은 별도입니다. 등록하지 않은 사람이 이용하면 할인액을 회수하고 부가운임을 받을 수 있습니다. 명절 특별수송기간에는 다자녀 행복이 운영되지 않습니다.',
      estimate: { unit: 'none', note: '이용량에 따라' },
      localOverrides: local(
        '서울: 정부24에서 다자녀 등록 후 코레일+에서 인증하면 됩니다. 동작·관악·서초구는 주민센터에서도 등록을 도와줍니다.',
        '경기·인천: 코레일+ 앱에서 가족 등록·인증을 마치고 할인상품으로 예매하세요.',
        '광역시: K-패스 카드 발급과 다자녀 등록을 함께 하세요.',
        '비수도권: KTX 할인 좌석이 적을 수 있어 일정이 정해지면 일찍 예매하세요.',
        '인구감소지역: K-패스·농어촌 버스 할인과 함께 확인하세요.',
        '전국 공통: 25세 미만 자녀 2명 이상, 가족 3명 이상 동승.'
      ),
      verifiedQuarter: Q
    },

    {
      id: 'multi_housing',
      name: '다자녀 주거 특별공급·전세자금 우대',
      categories: ['주거', '다자녀'],
      familyTypes: ['multi_child'],
      childCountMin: 2,
      incomeMax: null,
      timing: '청약 공고별 · 대출 상시',
      timingType: 'deadline',
      summary:
        '미성년 자녀 2명 이상이면 공공·민영 분양 특별공급과 버팀목·디딤돌 다자녀 우대(0.7%p)를 받습니다.',
      benefit:
        '청약 다자녀 특별공급: 입주자모집공고일 기준 미성년 자녀 2명 이상(태아 포함), 공공분양 85㎡ 이하는 전년도 도시근로자 월평균소득 120% 이하. 버팀목 전세자금: 2자녀 이상 연소득 6천만원 이하, 한도 수도권 2.5억원, 우대 0.7%p. 디딤돌: 2자녀 이상 연소득 7천만원·주택 6억원 이하, 한도 3.2억원. 공공임대 다자녀 특별공급도 2자녀부터 신청할 수 있습니다.',
      highlights: ['특별공급 2자녀', '버팀목 0.7%p', '디딤돌 3.2억'],
      channel: '청약홈(applyhome.co.kr), LH청약플러스, 기금e든든, 수탁은행',
      officialUrl: 'https://www.applyhome.co.kr',
      urlLabel: '청약홈',
      docs: [
        { label: '가족관계증명서(태아 포함 확인)', type: 'required' },
        { label: '주민등록등본', type: 'required' },
        { label: '무주택 세대구성원 확인', type: 'required' },
        { label: '소득·자산 확인서류', type: 'required' },
        { label: '청약통장 가입 확인', type: 'conditional' }
      ],
      overlapTags: ['특별공급은 1인 1건만 신청', '다자녀 우대금리는 다른 우대와 중복 불가'],
      caution:
        '공공분양 특별공급은 소득·자산 요건이 있고 민영은 소득 기준이 없습니다. 태아는 청약 자녀 수에는 포함되지만 취득세·공과금 감면에는 포함되지 않습니다. 특별공급 당첨 시 재당첨 제한이 적용될 수 있습니다.',
      estimate: { unit: 'none', note: '분양가·금리 차이' },
      localOverrides: local(
        '서울: 청약홈과 SH 공고를 함께 보세요. 동작·관악·서초구는 자치구 주거복지센터에서 특별공급 상담을 받을 수 있습니다.',
        '경기·인천: LH·GH 다자녀 특별공급 공고와 시·군 주거복지센터를 확인하세요.',
        '광역시: 도시공사 다자녀 특별공급 물량을 확인하세요.',
        '비수도권: 지역 우선공급 비율이 높은 공공임대 공고를 확인하세요.',
        '인구감소지역: 지자체 청년·신혼부부 주택과 다자녀 특별공급을 함께 보세요.',
        '전국 공통: 미성년 자녀 2명 이상, 태아 포함.'
      ),
      verifiedQuarter: Q
    },

    {
      id: 'multi_scholarship_tax',
      name: '다자녀 국가장학금·자녀세액공제',
      categories: ['교육', '세금', '다자녀'],
      familyTypes: ['multi_child'],
      childCountMin: 2,
      incomeMax: null,
      timing: '학기별 신청 · 연말정산',
      timingType: 'deadline',
      summary:
        '3자녀 이상 가구 대학생은 셋째 등록금 전액, 모든 가구는 자녀 수에 따라 연말정산 자녀세액공제를 받습니다.',
      benefit:
        '다자녀 국가장학금: 자녀 3명 이상·학자금 지원 9구간 이하, 셋째 이상은 1~8구간 등록금 전액, 첫째·둘째는 구간별 연 135만~610만원. 2027학년도 1학기 신청 2026년 11월 24일~2027년 1월 7일. 자녀세액공제(2026년 귀속, 2027년 초 연말정산): 9세 이상 자녀 1명 25만·2명 55만·3명 95만원, 3명을 넘는 1명당 40만원 추가. 출산세액공제 첫째 30만·둘째 50만·셋째 이상 70만원.',
      highlights: ['셋째 등록금 전액', '3명 95만 공제', '신청 11.24~1.7'],
      channel: '한국장학재단(kosaf.go.kr), 회사 연말정산, 홈택스',
      officialUrl: 'https://www.kosaf.go.kr/ko/scholar.do?pg=scholarship05_12_10&ttab1=1',
      urlLabel: '한국장학재단 다자녀 국가장학금',
      docs: [
        { label: '한국장학재단 신청(서류 없음)', type: 'required' },
        { label: '가구원 동의·서류 제출', type: 'required', note: '신청 후 기한 내' },
        { label: '가족관계증명서', type: 'conditional', note: '신청 정보 불일치 시' },
        { label: '재학증명서·성적증명서', type: 'conditional', note: '성적 기준 확인' }
      ],
      overlapTags: ['국가장학금Ⅰ유형과 중복 수혜 불가(다자녀 우선)', '자녀세액공제는 낼 세금이 있어야 실제 환급'],
      caution:
        '국가장학금은 직전 학기 12학점·80점 이상 성적 기준이 있습니다(신입생 첫 학기 제외). 자녀세액공제는 2026년 귀속부터 9세 이상(2017년생 제외)이고, 8세 미만 자녀는 출산세액공제·의료비 공제로 챙겨야 합니다.',
      estimate: { unit: 'none', note: '세액·등록금' },
      localOverrides: local(
        '서울: 한국장학재단 신청은 전국 동일합니다. 동작·관악·서초구는 자치구 장학재단의 추가 장학금도 확인하세요.',
        '경기·인천: 시·군 인재육성장학재단의 다자녀 장학금을 함께 확인하세요.',
        '광역시: 시 장학재단의 다자녀·저소득 장학금을 확인하세요.',
        '비수도권: 지역 인재육성 장학금과 국가장학금을 함께 신청하세요.',
        '인구감소지역: 지자체 정착 장학금을 함께 확인하세요.',
        '전국 공통: 다자녀 국가장학금 3자녀 이상, 자녀세액공제 9세 이상.'
      ),
      verifiedQuarter: Q
    },

    {
      id: 'idolbom',
      name: '아이돌봄서비스 우선제공·본인부담 추가지원',
      categories: ['돌봄', '한부모', '다문화', '다자녀'],
      familyTypes: ['single_parent', 'grandparent', 'multicultural', 'multi_child'],
      childAgeMax: 12,
      incomeMax: 250,
      timing: '상시 신청 · 정기모집',
      timingType: 'urgent',
      summary:
        '한부모·조손·다자녀·다문화가구는 아이돌봄을 우선 이용하고, 다자녀는 본인부담 10%, 인구감소지역은 5%를 더 지원받습니다.',
      benefit:
        '2026년 시간제 기본형 12,790원/시간, 종합형 16,620원/시간. 소득구간별 정부지원 15~85%(가형 75% 이하, 나형 120% 이하, 다형 150% 이하, 라형 250% 이하). 한부모·조손은 연 1,080시간(일반 960시간) 이용 가능하고, 가형(중위 75% 이하) 한부모·조손은 이용요금 5% 추가 지원. 다자녀(12세 이하 2명 이상)는 본인부담 10% 추가, 인구감소지역은 5% 추가. 다문화가구는 12세 이하 2명 이상이면 양육공백 가정으로 인정됩니다.',
      highlights: ['한부모 1,080시간', '다자녀 10% 추가', '우선 제공'],
      channel: '아이돌봄 누리집(idolbom.go.kr), 읍·면·동 행정복지센터, 1577-2514',
      officialUrl: 'https://www.idolbom.go.kr',
      urlLabel: '아이돌봄서비스 정부지원 안내',
      docs: [
        { label: '정부지원 신청서', type: 'required' },
        { label: '주민등록등본·가족관계증명서', type: 'required' },
        { label: '소득 확인(건강보험료 납부액)', type: 'required' },
        { label: '양육공백 증빙(재직증명서·취업확인서 등)', type: 'conditional' },
        { label: '국민행복카드 발급', type: 'conditional', note: '서비스 이용 결제 수단' }
      ],
      overlapTags: ['영아종일제는 보육료·부모급여와 중복 불가', '시간제는 보육시설·유치원 이용 시간에는 지원 불가'],
      caution:
        '부모가 모두 미취업이면 양육공백이 인정되지 않아 정부지원 대상에서 빠질 수 있습니다(전액 본인부담 이용은 가능). 아이돌봄사 수급이 부족하면 우선 제공 의무도 예외가 될 수 있어 신청을 서두르세요.',
      estimate: { unit: 'none', note: '이용 시간에 따라' },
      localOverrides: local(
        '서울: 동작·관악·서초구 가족센터와 아이돌봄 제공기관에 신청합니다. 다자녀·한부모는 우선 매칭 대상입니다.',
        '경기·인천: 시·군 아이돌봄 제공기관에서 정기·단기 서비스를 신청하세요.',
        '광역시: 구·군 제공기관별 아이돌봄사 수급을 확인하세요.',
        '비수도권: 농번기·방학 단기 돌봄을 함께 확인하세요.',
        '인구감소지역: 본인부담 5% 추가 지원 대상입니다.',
        '전국 공통: 12세 이하, 중위 250% 이하.'
      ),
      verifiedQuarter: Q
    },

    {
      id: 'education_cost',
      name: '교육급여·교육비 (자유수강권·급식비·입학준비금)',
      categories: ['교육', '아동', '저소득'],
      familyTypes: ['single_parent', 'grandparent', 'multicultural', 'multi_child'],
      childAgeMax: 18,
      incomeMax: 80,
      timing: '3월 집중 신청 · 연중',
      timingType: 'deadline',
      summary:
        '중위 50% 이하면 교육활동지원비(초 50.2만·중 69.9만·고 86만원), 80% 이하면 방과후 자유수강권·급식비·입학준비금을 받습니다.',
      benefit:
        '교육급여(기준중위소득 50% 이하): 교육활동지원비 초 502,000원·중 699,000원·고 860,000원(연 1회, 교육급여 바우처 별도 신청), 고교 학비·교과서. 교육비(시·도교육청 재량): 방과후학교 자유수강권 연 80만원 이내(서울, 다른 지역 60만원 내외), 급식비, 교육정보화 인터넷 통신비 월 19,250원, 초1 입학준비금 20만원(교육청별), 수학여행비. 한부모가족 보호대상자는 소득 기준과 별도로 교육비 지원 대상입니다.',
      highlights: ['교육급여 초 50.2만', '자유수강권 80만', '입학준비금 20만'],
      channel: '읍·면·동 행정복지센터, 복지로, 교육비 원클릭(oneclick.neis.go.kr)',
      officialUrl: 'https://oneclick.neis.go.kr',
      urlLabel: '교육비 원클릭 신청',
      docs: [
        { label: '교육급여·교육비 신청서', type: 'required' },
        { label: '주민등록등본·가족관계증명서', type: 'required' },
        { label: '소득·재산 확인서류', type: 'required' },
        { label: '통장사본', type: 'required' },
        { label: '한부모가족증명서', type: 'conditional', note: '한부모가족 보호대상자 확인' }
      ],
      overlapTags: ['교육급여와 한부모 학용품비 중복 불가', '교육급여와 교육비는 소득인정액 계산 방식이 달라 함께 신청해야 확인 가능'],
      caution:
        '신청일부터 지원되므로 3월 집중 신청 기간(3월 초~중순)을 놓치면 그 전 학기는 소급되지 않을 수 있습니다. 교육급여는 신청 후 교육급여 바우처를 따로 신청해야 실제 사용할 수 있습니다.',
      estimate: { unit: 'perChildAnnual', amount: 502000, note: '초등 교육급여', maxIncome: 50 },
      localOverrides: local(
        '서울: 서울교육청은 방과후 자유수강권 연 80만원 이내, 초1 입학준비금을 지원합니다. 동작·관악·서초구는 행정복지센터에서 신청하세요.',
        '경기·인천: 교육청별 자유수강권 단가와 입학준비금 지급일을 확인하세요.',
        '광역시: 시교육청 교육비 지원 항목(급식비·통신비)을 확인하세요.',
        '비수도권: 시·도교육청 자유수강권 단가가 다를 수 있습니다.',
        '인구감소지역: 교육비 원클릭으로 신청하고 학교에 문의하세요.',
        '전국 공통: 교육급여 50% 이하, 교육비 통상 80% 이하.'
      ),
      verifiedQuarter: Q
    },

    {
      id: 'culture_energy',
      name: '문화누리카드·에너지바우처',
      categories: ['문화', '에너지', '저소득'],
      familyTypes: ['single_parent', 'grandparent', 'multicultural', 'multi_child'],
      incomeMax: 50,
      timing: '문화누리 2~11월 · 에너지 6~12월',
      timingType: 'deadline',
      summary:
        '기초생활수급·차상위 가구는 문화누리카드 연 15만원(청소년 16만원)과 에너지바우처(4인 70.1만원)를 받습니다.',
      benefit:
        '문화누리카드 2026: 1인 연 15만원, 청소년(13~18세)·준고령(60~64세)은 1만원 추가해 16만원. 2월 2일~11월 30일 신청, 12월 31일까지 사용. 에너지바우처 2026: 1인 295,200원·2인 407,500원·3인 532,700원·4인 이상 701,300원(동절기 총액, 하절기만 선택하면 괄호 금액). 한부모·다자녀 세대는 세대원 특성 요건에 해당해 신청할 수 있습니다.',
      highlights: ['문화누리 15만', '에너지 4인 70.1만', '신청 2~11월'],
      channel: '주민센터, 문화누리카드 누리집(mnuri.kr), 복지로, 에너지바우처 누리집',
      officialUrl: 'https://www.mnuri.kr',
      urlLabel: '문화누리카드',
      docs: [
        { label: '신청서·신분증', type: 'required' },
        { label: '주민등록등본', type: 'required' },
        { label: '수급자증명서·차상위계층 확인서', type: 'required' },
        { label: '통장사본(에너지바우처 실물카드)', type: 'conditional' }
      ],
      overlapTags: ['문화누리카드는 1인 1장', '에너지바우처는 다른 동절기 연료비 지원과 중복 불가'],
      caution:
        '문화누리카드는 예산이 소진되면 조기에 발급이 마감될 수 있고, 2025년에 3만원 이상 사용한 수급자는 자동 재충전됩니다. 에너지바우처는 신청 기간(2026년 6월 15일~12월 31일)과 사용 기간이 따로 있으며 가상카드와 실물카드 중 하나만 고를 수 있습니다.',
      estimate: { unit: 'fixedAnnual', amount: 150000, note: '문화누리 1인' },
      localOverrides: local(
        '서울: 서울문화재단이 문화누리카드를 운영하며 동작·관악·서초구 주민센터에서 신청합니다. 에너지바우처는 동주민센터·복지로에서 신청하세요.',
        '경기·인천: 시·군 문화재단과 주민센터에서 신청합니다.',
        '광역시: 구·군 주민센터에서 문화누리카드·에너지바우처를 함께 신청하세요.',
        '비수도권: 읍·면사무소에서 신청하고 에너지바우처 사용처를 확인하세요.',
        '인구감소지역: 에너지바우처 우선 지원 대상 여부를 확인하세요.',
        '전국 공통: 기초수급·차상위, 문화누리 15만원.'
      ),
      verifiedQuarter: Q
    }
  ];

  return { POLICIES: POLICIES };
});
