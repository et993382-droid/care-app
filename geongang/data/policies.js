/**
 * 늘품건강 — 정책 데이터 (2026 Q4 검수 · 2026-12-15) · 늘품 시리즈 5번
 *
 * 구조 원칙
 *  - 수치는 2026년 사업안내·공시·공식 안내 페이지에서 확인한 값입니다.
 *  - stages: 'stage1' 확진 직후 / 'stage2' 집중치료·입원 / 'stage3' 장기유지·갱신 / 'stage4' 5년 전환·재등록
 *  - incomeCeil: 이 지원을 받을 수 있는 기준중위소득 상한(%). 999는 소득 기준 없음.
 *  - match: { '가구유형': ['허용값'…] } 형태의 추가 조건. 비어 있으면 조건 없음.
 *  - localOverrides: 지역 키 + 'default'(필수). 화면은 선택 지역 → default 순으로 씁니다.
 *  - docs[].type: 'required'(필수) | 'conditional'(해당 시) | 'check'(기관 확인)
 *  - 3개월 갱신 순서: 수치(benefit/table) → docs → caution → localOverrides → verifiedQuarter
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

  var Q = '2026 Q4';

  var POLICIES = [
    {
      id: 'special_copay',
      name: '건강보험 산정특례',
      icon: 'shield',
      tone: 'mint',
      categories: ['본인부담 경감', '1순위'],
      stages: ['stage1', 'stage4'],
      stageLabel: '확진 직후·재등록',
      targetLine: '확진 직후·재등록 · 소득 무관',
      amount: '암 5% · 희귀·난치 7%',
      lead: '본인부담률 5~7%',
      incomeCeil: 999,
      match: { disease: ['cancer_adult', 'cancer_child', 'rare', 'intractable'] },
      summary: '암·희귀질환·중증난치질환의 입원·외래·약제비 본인부담률을 크게 낮춰 주는 1순위 제도예요. 등록만 해 두면 이후 5년간 진료비 구조가 달라집니다.',
      benefit: '암·중증화상은 진료비의 5%, 희귀질환(1,389개)·중증난치질환(234개)은 10% → 2026년 12월 1일 진료분부터 7% → 2028년 상반기 5%로 단계 인하. 등록일로부터 5년 적용(상세불명 희귀질환 1년).',
      channel: '진료 병원 원무과(EDI 대행) 또는 국민건강보험공단 지사',
      timing: '확진일부터 30일 이내 등록',
      timingType: 'deadline',
      phone: '1577-1000',
      docs: [
        { label: '건강보험 산정특례 등록 신청서 (의사 작성·서명)', type: 'required' },
        { label: '신분증(주민등록증·운전면허증 등)', type: 'required' },
        { label: '극희귀·상세불명 희귀질환·기타염색체이상은 공단이 승인한 요양기관을 통해 신청', type: 'conditional' },
        { label: '질환별 등록기준 검사 항목 충족 여부 — 담당 주치의 확인', type: 'check' }
      ],
      overlapTags: [
        '의료급여 수급자는 산정특례 등록 시 2종→1종으로 바뀌어 본인부담이 0원이 됩니다(중복 이득이 아니라 자격 전환). 재난적 의료비·희귀질환 의료비 지원은 산정특례가 적용되지 않는 부분을 채우는 제도예요.'
      ],
      caution: '확진일부터 30일(토·공휴일 포함)이 지나 신청하면 신청일부터만 적용됩니다. 비급여·선별급여·전액본인부담·2·3인실 입원료·입원 식대 50%는 특례 대상이 아니에요. 재등록은 희귀·중증난치의 경우 종료 3개월 전부터 가능하고, 2026년부터 재등록 검사 요건이 줄어드는 질환이 늘고 있습니다(9월 95개, 12월 62개).',
      table: {
        title: '2026년 질환군별 산정특례 기준',
        head: ['질환군', '본인부담률', '적용기간', '비고'],
        rows: [
          ['암', '5%', '5년', '추가로 발생한 다른 암종은 그 암의 확진일부터 별도 적용'],
          ['희귀질환 (1,389개)', '10% → 7%', '5년', '2026.12.1 진료분부터 7%, 2028년 상반기 5% 예정'],
          ['중증난치질환 (234개)', '10% → 7%', '5년', '투석이 필요한 만성신부전 등'],
          ['뇌혈관·심장질환', '5%', '최대 30일', '등록 없이 병원에서 자동 적용(복잡 선천성 심기형·심장이식 60일)'],
          ['결핵', '0%', '치료기간', '결핵신고 후 등록']
        ]
      },
      officialUrl: 'https://www.nhis.or.kr/nhis/policy/wbhada15400m01.do',
      urlLabel: '국민건강보험 — 산정특례 안내',
      links: [
        { label: '국민건강보험 — 산정특례 안내', url: 'https://www.nhis.or.kr/nhis/policy/wbhada15400m01.do' },
        {
          label: '산정특례 제도 리플릿',
          url: 'https://www.nhis.or.kr/renewal_popup/poster/20260608_poster_longdesc_1.html'
        }
      ],
      localOverrides: {
        seoul_dongjak: '서울: 상급종합병원 원무과에서 당일 전산 등록이 되고, 구청 보건소에서도 등록 상태를 함께 확인할 수 있어요.',
        seoul_gwanak: '서울: 상급종합병원 원무과에서 당일 전산 등록이 되고, 구청 보건소에서도 등록 상태를 함께 확인할 수 있어요.',
        seoul_seocho: '서울: 상급종합병원 원무과에서 당일 전산 등록이 되고, 구청 보건소에서도 등록 상태를 함께 확인할 수 있어요.',
        gyeonggi_suwon: '중소도시·군: 병원 대행 등록이 어려우면 가까운 공단 지사에 우편·팩스로 접수할 수 있어요.',
        default: '온라인: The건강보험 앱에서 내 산정특례 적용 상태와 만료일을 조회할 수 있어요.'
      },
      verifiedQuarter: '2026 Q4'
    },

    {
      id: 'catastrophic_med',
      name: '재난적 의료비 지원사업',
      icon: 'receipt',
      tone: 'peach',
      categories: ['비급여 지원', '고액 의료비'],
      stages: ['stage2', 'stage3'],
      stageLabel: '집중치료·입원',
      targetLine: '비급여 포함 · 중위 100% 이하',
      amount: '연 최대 5,000만 원',
      lead: '연 최대 5,000만 원',
      incomeCeil: 200,
      match: { disease: ['cancer_adult', 'cancer_child', 'rare', 'intractable'] },
      summary: '산정특례로 해결되지 않는 비급여·전액본인부담·선별급여 비용을 소득 구간별로 50~80% 지원해요. 항암 신약, 2·3인실, 특수 검사처럼 급여 밖으로 나가는 돈을 받아내는 창구입니다.',
      benefit: '본인부담 의료비에서 지원 제외 항목·국가·지자체 지원금·실손보험금을 뺀 금액의 50~80%를 연간 5,000만 원 한도로 지원. 진료일수 합산 연 180일 이내.',
      channel: '국민건강보험공단 지사 방문(우편·팩스 가능)',
      timing: '퇴원 후 180일 이내',
      timingType: 'deadline',
      phone: '1577-1000 / 129',
      docs: [
        { label: '재난적의료비 지급신청서(신분증 첨부)', type: 'required' },
        { label: '개인정보 수집·이용 및 제공 동의서, 보험정보 제공·통보의무 면제 동의서', type: 'required' },
        { label: '타 의료비 지원금 등 수령내역 신고서', type: 'required' },
        { label: '진단서, 입(퇴)원확인서, 진료비 계산서·영수증, 비급여 포함 세부내역서', type: 'required' },
        { label: '가족관계증명서(상세) — 기초수급·차상위는 생략', type: 'required' },
        { label: '민간보험 가입(계약)서류 및 지급내역 확인서', type: 'conditional' }
      ],
      overlapTags: [
        '실손보험금·국가·지자체 지원금은 차감 후 지급되고 중복 수령 시 환수됩니다. 실손 청구와 순서를 조정해야 유리한 경우가 있으니, 공단 상담 때 "실손 수령 예정액"을 먼저 신고하세요.'
      ],
      caution: '2026년 7월 1일 진료분부터 기준이 바뀌었어요. 경증질환(고혈압·당뇨·감기 등), 10만 원 미만 진료비·약제비, 7대 중증질환자가 아닌 2·3인실 입원료, 관리목적 선별급여는 지원에서 빠집니다. 2026년 6월 30일 이전 진료건은 1만 원 미만 소액만 제외되는 종전 기준이 적용되니 청구 시기를 나눠 확인하세요. 입원 중 직접지급은 퇴원 7일 전(기초수급자 3일 전)까지 신청해야 합니다.',
      table: {
        title: '소득 구간별 지원 기준(2026년)',
        head: ['소득 구간', '의료비 부담 기준', '지원 비율'],
        rows: [
          ['기초생활수급자·차상위', '본인부담 의료비 80만 원 초과', '80%'],
          ['기준중위 50% 이하', '1인 120만 원 / 2인 이상 160만 원 초과', '70%'],
          ['기준중위 50~100%', '연소득의 10% 초과', '60%'],
          ['기준중위 100~200%', '연소득의 20% 초과(개별심사)', '50%']
        ]
      },
      table2: {
        title: '2026년 기준중위소득 100% 이하 가구 건강보험료 기준(월)',
        head: ['가구원 수', '1인', '2인', '3인', '4인'],
        rows: [
          ['직장가입자', '92,180원', '150,960원', '192,650원', '233,480원'],
          ['지역가입자', '20,950원', '87,970원', '137,180원', '177,040원']
        ]
      },
      officialUrl: 'https://www.gov.kr/portal/service/serviceInfo/SD0000008743',
      urlLabel: '정부24 — 재난적 의료비 지원',
      links: [
        { label: '정부24 — 재난적 의료비 지원', url: 'https://www.gov.kr/portal/service/serviceInfo/SD0000008743' },
        {
          label: '국민건강보험 — 재난적 의료비',
          url: 'https://www.nhis.or.kr/nhis/minwon/wbhapa01000m01.do?articleNo=10946938&mode=view'
        }
      ],
      localOverrides: {
        seoul_dongjak: '서울: 대형병원 의료사회복지사와 상담하면 입원 중 직접지급 신청과 서류 준비를 함께 도와줘요.',
        seoul_gwanak: '서울: 대형병원 의료사회복지사와 상담하면 입원 중 직접지급 신청과 서류 준비를 함께 도와줘요.',
        seoul_seocho: '서울: 대형병원 의료사회복지사와 상담하면 입원 중 직접지급 신청과 서류 준비를 함께 도와줘요.',
        gyeonggi_suwon: '중소도시·군: 공단 지사가 멀면 우편 접수를 권장해요. 보내기 전 1577-1000으로 서류 목록을 확인하세요.',
        default: '온라인: 신청은 방문이 원칙이지만, 서류 확인·진행 상황은 The건강보험 앱과 전화로 조회할 수 있어요.'
      },
      verifiedQuarter: '2026 Q4'
    },

    {
      id: 'rare_med_support',
      name: '희귀질환자 의료비 지원사업',
      icon: 'sparkle',
      tone: 'lavender',
      categories: ['희귀질환', '본인부담 경감'],
      stages: ['stage1', 'stage2', 'stage3'],
      stageLabel: '희귀질환 장기치료',
      targetLine: '희귀질환 · 중위 140% 미만',
      amount: '연 최대 360만 원 · 특수식이',
      lead: '남은 본인부담 7%를 대신',
      incomeCeil: 140,
      match: { disease: ['rare'] },
      summary: '산정특례 등록을 마친 저소득 희귀질환자의 남은 본인부담금(7%)을 정부가 대신 내 주는 사업이에요. 간병비·특수식이·보조기기처럼 진료비 밖 지출도 항목별로 지원합니다.',
      benefit: '요양급여 본인부담금, 만성신장병 요양비, 보조기기 구입비, 인공호흡기·기침유발기 대여료를 지원하고 간병비 월 30만 원, 특수식이(특수조제분유 연 360만 원·저단백즉석밥 연 168만 원·옥수수전분 연 168만 원)를 별도 지원.',
      channel: '주민등록지 관할 보건소 또는 희귀질환 헬프라인 온라인 신청',
      timing: '산정특례 등록 후 상시',
      timingType: 'always',
      phone: '129 / 보건소',
      docs: [
        { label: '희귀질환자 의료비 지원 신청서, 소득·재산 신고서', type: 'required' },
        { label: '최근 3개월 이내 진단서', type: 'required' },
        { label: '가족관계증명서(상세), 환자 명의 통장 사본', type: 'required' },
        { label: '임대차계약서, 자동차보험계약서(조회되지 않는 경우)', type: 'conditional' },
        { label: '장애정도 확인서류 — 간병비·보조기기 신청 시', type: 'conditional' },
        { label: '신청 질환의 산정특례 등록 여부(등록이 먼저!)', type: 'check' }
      ],
      overlapTags: ['의료급여 수급자는 의료급여로 먼저 지원받고, 차상위는 차상위 본인부담경감이 우선 적용돼요. 같은 진료비를 재난적 의료비와 이중으로 받을 수는 없습니다.'],
      caution: '산정특례 등록이 선행 조건입니다. 선정되면 신청일부터 2년간 지원하고 2년마다 소득·재산 재조사를 해요. 비급여·전액본인부담·선별급여·2·3인실은 지원 대상이 아닙니다. 2026년 대상 질환은 1,413개(희귀 1,389개+법령 24개)이고, 2027년 1월부터 1,489개로 늘어납니다.',
      table: {
        title: '항목별 지원 내용(2026년)',
        head: ['지원 항목', '내용', '대상 조건'],
        rows: [
          ['요양급여 본인부담금', '산정특례 적용 후 남은 7% 전액', '환자가구 중위 140% 미만'],
          ['간병비', '월 30만 원', '장애정도가 심한 지체·뇌병변 등 105개 질환'],
          ['특수식이', '특수조제분유 연 360만 원, 저단백즉석밥·옥수수전분 연 168만 원', '특수조제분유·저단백즉석밥은 19세 이상 28개 질환, 옥수수전분은 9개 질환(만 18세 미만은 소득·재산조사 면제)'],
          ['보조기기', '보장구 급여 본인부담금', '장애인 등록 + 의사 진단서·처방전, 101개 질환'],
          ['인공호흡기·기침유발기', '대여료 지원', '공단 대여 지원 대상자, 111개 질환']
        ]
      },
      officialUrl: 'https://helpline.kdca.go.kr/',
      urlLabel: '희귀질환 헬프라인',
      links: [
        { label: '희귀질환 헬프라인', url: 'https://helpline.kdca.go.kr/' },
        { label: '정부24 — 희귀질환자 의료비 지원', url: 'https://www.gov.kr/portal/service/serviceInfo/429000000646' }
      ],
      localOverrides: {
        seoul_dongjak: '서울: 구청 보건소 희귀질환 담당자와 상담하거나 헬프라인에서 온라인 신청할 수 있어요.',
        seoul_gwanak: '서울: 구청 보건소 희귀질환 담당자와 상담하거나 헬프라인에서 온라인 신청할 수 있어요.',
        seoul_seocho: '서울: 구청 보건소 희귀질환 담당자와 상담하거나 헬프라인에서 온라인 신청할 수 있어요.',
        gyeonggi_suwon: '중소도시·군: 보건소 방문이 어려우면 헬프라인 온라인 신청과 우편 제출을 함께 이용하세요.',
        default: '온라인: 헬프라인에서 대상 질환 검색, 모의계산, 지원대상자 증명서 발급까지 가능해요(정부24 연계).'
      },
      verifiedQuarter: '2026 Q4'
    },

    {
      id: 'cancer_med_support',
      name: '성인 암환자 의료비 지원',
      icon: 'care',
      tone: 'peach',
      categories: ['암', '보건소'],
      stages: ['stage1', 'stage2', 'stage3'],
      stageLabel: '성인 암 3년',
      targetLine: '성인 암 · 의료급여·차상위',
      amount: '연 300만 원 × 3년',
      lead: '연 300만 원씩 3년',
      incomeCeil: 50,
      match: { disease: ['cancer_adult'] },
      summary: '의료급여 수급자와 차상위 본인부담경감 대상자에게 급여·비급여 구분 없이 연 300만 원씩 3년간 지원해요. 상급병실료·희귀의약품·가발까지 폭이 넓습니다.',
      benefit: '연간 본인부담 진료비 최대 300만 원(급여·비급여 구분 없음)을 연속 3년. 상급병실료는 일반 10일·의학적 사유 30일 범위, 희귀의약품 구입비·조혈모세포이식·치과 보철 등도 의사 소견서가 있으면 지원.',
      channel: '주민등록지 관할 보건소',
      timing: '연중 접수 · 매년 갱신',
      timingType: 'urgent',
      phone: '129 / 국립암센터 031-920-2029',
      docs: [
        { label: '암환자 의료비 지원 등록신청서, 정보제공 동의서', type: 'required' },
        { label: '진단서 원본(최종진단 상병명·상병코드·진단일자 기재)', type: 'required' },
        { label: '진료비 영수증 원본, 약제비 처방전·영수증(급여·비급여 구분)', type: 'required' },
        { label: '환자 명의 통장 사본', type: 'required' },
        { label: '의사 소견서 — 가발·성형·치과 치료 등', type: 'conditional' }
      ],
      overlapTags: ['희귀질환 의료비 지원·재난적 의료비와 같은 진료비를 중복 지원받을 수 없어, 보건소에서 다른 지원 수령 내역을 확인합니다.'],
      caution: '매년 보건소에 등록 신청을 해 자격을 갱신해야 합니다(다음 해 등록은 보건소장 위임 가능). 지원신청은 진료발생일로부터 3개월 이내가 원칙이에요. 건강보험가입자 대상 사업은 2021년 6월 이전 국가암검진 수검자로 한정돼 신규 신청이 사실상 어렵습니다.',
      table: {
        title: '지원 구간',
        head: ['구분', '대상', '지원 내용'],
        rows: [
          ['성인(의료급여·차상위)', '전체 원발성 암', '급여·비급여 구분 없이 연 300만 원, 연속 3년'],
          ['성인(건강보험가입자)', '2021.6.30. 이전 국가암검진 수검 후 2년 내 5대 암 진단 또는 폐암', '본인일부부담금 연 200만 원(비급여 제외), 연속 3년'],
          ['가발 구입비', '항암치료 탈모 환자(소아는 4~18세 미만 최대 200만 원)', '지자체별 최대 50만 원 등 차등 지원']
        ]
      },
      officialUrl: 'https://www.e-health.go.kr/',
      urlLabel: 'e보건소 — 암환자 의료비 지원사업',
      links: [
        { label: 'e보건소 — 암환자 의료비 지원사업', url: 'https://www.e-health.go.kr/' },
        { label: '국립암센터 — 암환자 의료비 지원', url: 'https://www.ncc.re.kr/main.ncc?uri=hqs_management02_03' }
      ],
      localOverrides: {
        seoul_dongjak: '서울: 구청 보건소에서 접수하며, 상급병실료는 일반 10일·의학적 사유 30일까지 인정됩니다.',
        seoul_gwanak: '서울: 구청 보건소에서 접수하며, 상급병실료는 일반 10일·의학적 사유 30일까지 인정됩니다.',
        seoul_seocho: '서울: 구청 보건소에서 접수하며, 상급병실료는 일반 10일·의학적 사유 30일까지 인정됩니다.',
        gyeonggi_suwon: '중소도시·군: 보건소 예산이 소진되면 다음 연도로 넘어갈 수 있어 연초에 신청하는 편이 안전합니다.',
        default: '참고: 소아암은 가구 소득·재산 기준을 충족하면 건강보험가입자도 신청할 수 있어요.'
      },
      verifiedQuarter: '2026 Q4'
    },

    {
      id: 'child_cancer_support',
      name: '소아·청소년 암환자 의료비 지원',
      icon: 'baby',
      tone: 'peach',
      categories: ['소아암', '보건소'],
      stages: ['stage1', 'stage2', 'stage3'],
      stageLabel: '만 18세 미만',
      targetLine: '만 18세 미만 소아암',
      amount: '연 2,000만~3,000만 원',
      lead: '연 최대 3,000만 원',
      incomeCeil: 200,
      match: { disease: ['cancer_child'] },
      summary: '소아암 치료비는 급여·비급여 구분 없이 연간 2,000만~3,000만 원까지 지원돼요. 항암 탈모 가발비(최대 200만 원)도 별도로 챙길 수 있습니다.',
      benefit: '백혈병 연 3,000만 원, 기타 암 연 2,000만 원(조혈모세포이식 시 3,000만 원), 신청 기준 만 18세 미만부터 18세까지. 가발 구매비는 4~18세 미만 최대 200만 원.',
      channel: '주민등록지 관할 보건소',
      timing: '연중 접수 · 등록 후 18세까지',
      timingType: 'urgent',
      phone: '129 / 국립암센터 031-920-2029',
      docs: [
        { label: '암환자 의료비 지원 등록신청서·정보제공 동의서', type: 'required' },
        { label: '진단서 원본, 진료비 영수증·세부내역서', type: 'required' },
        { label: '환자(또는 보호자) 명의 통장 사본, 가족관계증명서', type: 'required' },
        { label: '가발비 — 항암치료 탈모 의사 소견서 + 구매 영수증(현금영수증·카드전표·세금계산서만 인정)', type: 'conditional' },
        { label: '건강보험가입자 — 소득·재산 확인 서류(임대차계약서 등)', type: 'conditional' }
      ],
      overlapTags: ['희귀질환 의료비 지원(희귀 소아암)과 같은 진료비는 중복 지원되지 않습니다. 어느 사업이 유리한지 보건소에서 비교 상담을 받으세요.'],
      caution: '등록 신청일 기준 만 18세 미만이어야 하고, 이후 18세가 되는 해까지 지원됩니다. 매년 등록을 갱신해야 하며, 가발비는 의사 소견서가 없으면 지원되지 않아요.',
      officialUrl: 'https://www.e-health.go.kr/',
      urlLabel: 'e보건소 — 암환자 의료비 지원사업',
      links: [
        { label: 'e보건소 — 암환자 의료비 지원사업', url: 'https://www.e-health.go.kr/' },
        { label: '국립암센터 — 소아암 지원', url: 'https://www.ncc.re.kr/' }
      ],
      localOverrides: {
        seoul_dongjak: '서울: 구청 보건소에서 접수하며, 가발비는 구별 조례에 따라 지원 금액이 다를 수 있어요.',
        seoul_gwanak: '서울: 구청 보건소에서 접수하며, 가발비는 구별 조례에 따라 지원 금액이 다를 수 있어요.',
        seoul_seocho: '서울: 구청 보건소에서 접수하며, 가발비는 구별 조례에 따라 지원 금액이 다를 수 있어요.',
        gyeonggi_suwon: '중소도시·군: 보건소 담당자에게 소아암 등록과 가발비를 한 번에 신청하겠다고 알려 주세요.',
        default: '참고: 소아암은 건강보험가입자도 소득·재산 기준을 충족하면 신청할 수 있어요.'
      },
      verifiedQuarter: '2026 Q4'
    },

    {
      id: 'copay_ceiling',
      name: '본인부담상한제',
      icon: 'receipt',
      tone: 'butter',
      categories: ['사후 환급', '건강보험'],
      stages: ['stage2', 'stage3', 'stage4'],
      stageLabel: '연간 정산',
      targetLine: '건보 가입자 · 연간 정산',
      amount: '상한 초과분 환급 · 8월',
      lead: '넘게 낸 진료비를 돌려받아요',
      incomeCeil: 999,
      match: { disease: ['cancer_adult', 'cancer_child', 'rare', 'intractable'] },
      summary: '1년 동안 여러 병원에 낸 건강보험 급여 본인부담금이 소득 분위별 상한액을 넘으면 공단이 초과분을 돌려줘요. 따로 신청하지 않아도 안내문이 오지만, 계좌를 등록해 두면 자동 입금됩니다.',
      benefit: '2026년 상한액은 1분위 90만 원부터 10분위 843만 원까지. 요양병원에 120일 넘게 입원한 경우 143만~1,096만 원이 적용됩니다. 같은 병원에서 최고상한액(843만 원)을 넘으면 사전급여로 그 자리에서 정산.',
      channel: 'The건강보험 앱·공단 홈페이지·1577-1000·지사 방문',
      timing: '다음 해 8월경 안내·환급',
      timingType: 'always',
      phone: '1577-1000',
      docs: [
        { label: '본인부담상한액 초과금 지급신청서(안내문에 포함)', type: 'required' },
        { label: '가족·제3자 계좌 수령 시 위임장, 신분증 사본, 가족관계증명서', type: 'conditional' },
        { label: '지급동의계좌 등록 여부 — 등록하면 다음부터 자동 지급', type: 'check' }
      ],
      overlapTags: ['국가·지자체 의료비 지원을 받은 금액은 상한제 합산에서 제외돼요. 재난적 의료비와는 대상 항목이 반대라고 생각하면 이해가 쉬워요(상한제=급여, 재난적=비급여·상한제 제외분).'],
      caution: '상한제 계산에서 비급여·선별급여·전액본인부담·임플란트·추나요법·2·3인실 입원료·상급종합병원 외래 경증질환은 빠집니다. 사전급여를 받았는데 그해 요양병원 120일 초과로 상한액이 올라가면 차액을 환수할 수 있어요. 진료한 해의 상한액 표를 봐야 합니다(받는 해 아님).',
      table: {
        title: '2026년 소득분위별 본인부담상한액',
        head: ['분위', '기본', '요양병원 120일 초과'],
        rows: [
          ['1분위', '90만 원', '143만 원'],
          ['2~3분위', '112만 원', '181만 원'],
          ['4~5분위', '173만 원', '245만 원'],
          ['6~7분위', '326만 원', '404만 원'],
          ['8분위', '446만 원', '580만 원'],
          ['9분위', '536만 원', '698만 원'],
          ['10분위', '843만 원', '1,096만 원']
        ]
      },
      officialUrl: 'https://www.nhis.or.kr/nhis/minwon/wbhapa01000m01.do?articleNo=10946900&mode=view',
      urlLabel: '국민건강보험 — 본인부담상한제',
      links: [
        {
          label: '국민건강보험 — 본인부담상한제',
          url: 'https://www.nhis.or.kr/nhis/minwon/wbhapa01000m01.do?articleNo=10946900&mode=view'
        },
        { label: '정부24 — 상한액 초과금 신청', url: 'https://www.gov.kr/portal/service/serviceInfo/PTR000050350' }
      ],
      localOverrides: {
        seoul_dongjak: '서울: 공단 지사 방문 없이 앱·전화로 신청이 가능하고, 본인 명의 계좌면 유선 신청도 됩니다.',
        seoul_gwanak: '서울: 공단 지사 방문 없이 앱·전화로 신청이 가능하고, 본인 명의 계좌면 유선 신청도 됩니다.',
        seoul_seocho: '서울: 공단 지사 방문 없이 앱·전화로 신청이 가능하고, 본인 명의 계좌면 유선 신청도 됩니다.',
        gyeonggi_suwon: '중소도시·군: 안내문을 받지 못했다면 1577-1000으로 대상 여부를 조회해 보세요.',
        default: '온라인: The건강보험 앱에서 연간 누적 본인부담금과 초과금 조회·신청이 가능해요.'
      },
      verifiedQuarter: '2026 Q4'
    },

    {
      id: 'medical_aid',
      name: '의료급여 (1·2종)',
      icon: 'voucher',
      tone: 'mint',
      categories: ['공적부조', '본인부담'],
      stages: ['stage1', 'stage2', 'stage3', 'stage4'],
      stageLabel: '수급권자',
      targetLine: '의료급여 수급권자',
      amount: '1종 0% · 2종 10%',
      lead: '본인부담이 거의 없어요',
      incomeCeil: 40,
      match: { disease: ['cancer_adult', 'cancer_child', 'rare', 'intractable'] },
      summary: '기초생활보장 의료급여 수급권자는 1종·2종에 따라 본인부담이 거의 없어요. 산정특례에 등록하면 2종도 1종으로 바뀌어 본인부담이 0원이 됩니다.',
      benefit: '1종은 다인실 입원·외래 급여비용 전액 지원(식대 등 일부 본인부담), 2종은 급여비용의 10%(중증질환 면제, 치매 5%). 월별 본인부담 보상제·연간 상한제로 초과분을 돌려받습니다.',
      channel: '주민등록지 읍·면·동 행정복지센터',
      timing: '상시 · 주민센터 신청',
      timingType: 'always',
      phone: '129',
      docs: [
        { label: '사회복지서비스 및 급여 제공(변경) 신청서', type: 'required' },
        { label: '소득·재산 신고서, 금융정보 제공 동의서', type: 'required' },
        { label: '신청인·대리인 신분증, 위임장', type: 'conditional' },
        { label: '산정특례 등록 여부 — 등록되면 1종 전환 대상', type: 'check' }
      ],
      overlapTags: ['의료급여로 지원되는 부분은 희귀질환 의료비 지원·재난적 의료비와 중복되지 않습니다. 다만 간병비·특수식이는 별도 사업으로 받을 수 있어요.'],
      caution: '의료급여 수급권자의 산정특례는 병원 대행이 아니라 주민센터를 통해 접수하는 경우가 많아 절차를 확인해야 합니다. 2·3인실 입원료는 1종도 30~50%를 부담하고, 그 금액은 보상·상한제 합산에서 빠져요.',
      table: {
        title: '의료급여 1종·2종 본인부담(2026년)',
        head: ['구분', '일반 입원(다인실)', '2·3인실 입원료', '보상·상한'],
        rows: [
          ['1종', '없음(식대 등 일부 부담)', '상급종합 50%·40%, 종합·병원 40%·30%', '월 5만 원 초과분 100% 지급'],
          ['2종', '급여비용 10%(중증질환 면제)', '위와 동일', '월 20만 원 초과분 50%, 연 80만 원 초과분 100%']
        ]
      },
      officialUrl: 'https://www.bokjiro.go.kr/',
      urlLabel: '복지로 — 의료급여 안내',
      links: [
        { label: '복지로 — 의료급여 안내', url: 'https://www.bokjiro.go.kr/' },
        { label: '국민건강보험 — 의료급여', url: 'https://www.nhis.or.kr/' }
      ],
      localOverrides: {
        seoul_dongjak: '서울: 동 주민센터 의료급여 담당자가 1종 전환과 상급병원 이용 절차를 함께 안내해 줍니다.',
        seoul_gwanak: '서울: 동 주민센터 의료급여 담당자가 1종 전환과 상급병원 이용 절차를 함께 안내해 줍니다.',
        seoul_seocho: '서울: 동 주민센터 의료급여 담당자가 1종 전환과 상급병원 이용 절차를 함께 안내해 줍니다.',
        gyeonggi_suwon: '중소도시·군: 주민센터 접수 후 자격 변동이 있으면 보건소에도 알려 등록 사업을 다시 연결하세요.',
        default: '온라인: 복지로에서 의료급여 신청·자격 확인이 가능하고, 급여 이용 내역은 공단에서 조회됩니다.'
      },
      verifiedQuarter: '2026 Q4'
    },

    {
      id: 'cha_sangwi',
      name: '차상위 본인부담경감',
      icon: 'shield',
      tone: 'sky',
      categories: ['본인부담 경감', '차상위'],
      stages: ['stage1', 'stage2', 'stage3', 'stage4'],
      stageLabel: '차상위·중위 50% 이하',
      targetLine: '차상위·중위 50% 이하',
      amount: '희귀·난치·암 0원',
      lead: '본인부담 사실상 0원',
      incomeCeil: 50,
      match: { disease: ['cancer_adult', 'cancer_child', 'rare', 'intractable'] },
      summary: '소득인정액이 기준중위소득 50% 이하이면서 희귀·중증난치·중증질환이 있으면 요양급여 본인부담이 사실상 0원이 돼요. 암환자 의료비 지원의 성인 대상 자격이기도 합니다.',
      benefit: '희귀·중증난치·중증질환자는 입원·외래 요양급여비용 면제(기본식대 20%만 부담). 만성질환자·18세 미만은 14%(외래 정액 1,000~1,500원). 지역가입자는 건강보험료 전액 국고 지원.',
      channel: '주민등록지 읍·면·동 행정복지센터',
      timing: '상시 · 주민센터 신청',
      timingType: 'always',
      phone: '129',
      docs: [
        { label: '차상위 본인부담경감 신청서', type: 'required' },
        { label: '소득·재산 신고서, 금융정보 제공 동의서', type: 'required' },
        { label: '진단서 — 만성질환자로 신청하는 경우', type: 'conditional' },
        { label: '재학증명서 — 18~20세 재학생 연장', type: 'conditional' },
        { label: '산정특례 등록 여부 — 희귀·난치·중증 질환 자격 확인', type: 'check' }
      ],
      overlapTags: ['산정특례와 함께 적용되면 본인부담이 0원이 되고, 의료급여와는 자격이 달라 동시에 받을 수 없습니다.'],
      caution: '자동으로 되지 않아 주민센터에 따로 신청해야 합니다. 부양의무자(1촌 직계혈족 및 배우자)의 부양능력 판정이 있고, 18세 미만 아동은 20세가 되는 달까지 재학생이면 연장됩니다.',
      officialUrl: 'https://www.gov.kr/portal/service/serviceInfo/WLU000000020',
      urlLabel: '정부24 — 차상위 본인부담경감',
      links: [
        { label: '정부24 — 차상위 본인부담경감', url: 'https://www.gov.kr/portal/service/serviceInfo/WLU000000020' },
        { label: '건강보험심사평가원 — 본인부담률 안내', url: 'https://www.hira.or.kr/dummy.do?pgmid=HIRAA030056020130' }
      ],
      localOverrides: {
        seoul_dongjak: '서울: 주민센터 신청 후 자격이 되면 공단에 자동 통보되어 다음 진료부터 적용됩니다.',
        seoul_gwanak: '서울: 주민센터 신청 후 자격이 되면 공단에 자동 통보되어 다음 진료부터 적용됩니다.',
        seoul_seocho: '서울: 주민센터 신청 후 자격이 되면 공단에 자동 통보되어 다음 진료부터 적용됩니다.',
        gyeonggi_suwon: '중소도시·군: 부양의무자 서류가 필요할 수 있으니 가족관계증명서를 미리 준비하세요.',
        default: '온라인: 복지로에서 신청 가능 여부를 확인하고, 자격 결과는 공단 앱에서 조회할 수 있어요.'
      },
      verifiedQuarter: '2026 Q4'
    },

    {
      id: 'emergency_welfare',
      name: '긴급복지 의료비·생계지원',
      icon: 'living',
      tone: 'butter',
      categories: ['위기지원', '생계'],
      stages: ['stage1', 'stage2'],
      stageLabel: '갑작스러운 위기',
      targetLine: '갑작스러운 위기 · 중위 75% 이하',
      amount: '의료비 300만 원 + 생계비',
      lead: '의료비 300만 원',
      incomeCeil: 75,
      match: { disease: ['cancer_adult', 'cancer_child', 'rare', 'intractable'] },
      summary: '갑작스러운 중한 질병·부상으로 생계가 흔들릴 때 의료비 300만 원과 생계비를 먼저 지원해 주는 제도예요. 다른 지원을 기다릴 시간이 없을 때 가장 빠른 길입니다.',
      benefit: '의료비는 300만 원 범위에서 1회 지원(심의로 1회 연장), 생계비는 3개월(1인 783,000원/월, 4인 1,994,600원/월) 최대 6회. 주거·연료·교육비 등 다른 지원도 함께 신청할 수 있어요.',
      channel: '읍·면·동 행정복지센터 또는 보건복지상담센터 129',
      timing: '퇴원 전 신청 필수',
      timingType: 'deadline',
      phone: '129',
      docs: [
        { label: '긴급지원 신청서, 금융정보 제공 동의서', type: 'required' },
        { label: '신분증, 임대차계약서 등 거주 확인 서류', type: 'required' },
        { label: '진단서 — 의료지원 신청 시(퇴원 전 제출)', type: 'conditional' },
        { label: '다른 의료비 지원 사업 신청·선정 여부', type: 'check' }
      ],
      overlapTags: ['긴급복지 의료지원을 받으면 재난적 의료비·암환자 의료비와는 조정이 필요합니다(중복 지원 제한). 대신 생계지원은 별개로 신청할 수 있어요.'],
      caution: '의료지원은 원칙적으로 퇴원 전에 요청해야 합니다. 만성질환은 원칙적으로 대상이 아니고, 암·희귀난치질환자는 보건소 사업이 우선이라 그 대상이 아닐 때 지원됩니다. 지원금액이 10만 원 미만이면 지급되지 않아요.',
      table: {
        title: '2026년 긴급복지 생계지원 금액(월)',
        head: ['가구원 수', '1인', '2인', '3인', '4인', '5인'],
        rows: [
          ['지원금액', '783,000원', '1,286,600원', '1,644,000원', '1,994,600원', '2,324,400원']
        ]
      },
      officialUrl: 'https://www.mohw.go.kr/board.es?act=view&bid=0009&list_no=1488509&mid=a10402000000',
      urlLabel: '보건복지부 — 2026년 긴급복지지원사업 안내',
      links: [
        {
          label: '보건복지부 — 2026년 긴급복지지원사업 안내',
          url: 'https://www.mohw.go.kr/board.es?act=view&bid=0009&list_no=1488509&mid=a10402000000'
        },
        { label: '찾기 쉬운 생활법령 — 긴급복지지원', url: 'https://www.easylaw.go.kr/' }
      ],
      localOverrides: {
        seoul_dongjak: '서울: 동 행정복지센터에 방문하면 당일 현장 확인 후 3일 이내 결정 통보가 이뤄지는 경우가 많아요.',
        seoul_gwanak: '서울: 동 행정복지센터에 방문하면 당일 현장 확인 후 3일 이내 결정 통보가 이뤄지는 경우가 많아요.',
        seoul_seocho: '서울: 동 행정복지센터에 방문하면 당일 현장 확인 후 3일 이내 결정 통보가 이뤄지는 경우가 많아요.',
        gyeonggi_suwon: '중소도시·군: 보건소 예산이 소진된 경우 긴급복지가 대안이 되니 담당자에게 함께 문의하세요.',
        default: '온라인: 복지로에서 긴급복지 지원 항목과 기준을 미리 확인할 수 있어요.'
      },
      verifiedQuarter: '2026 Q4'
    },

    {
      id: 'hospice',
      name: '호스피스·완화의료 (소아 포함)',
      icon: 'care',
      tone: 'lavender',
      categories: ['돌봄', '말기·완화'],
      stages: ['stage3', 'stage4'],
      stageLabel: '말기·장기 돌봄',
      targetLine: '말기·장기 돌봄',
      amount: '암 5% · 소아는 단계 무관',
      lead: '통증과 돌봄을 함께 관리',
      incomeCeil: 999,
      match: { disease: ['cancer_adult', 'cancer_child', 'rare', 'intractable'] },
      summary: '치료를 포기하는 제도가 아니라, 통증과 돌봄 부담을 함께 관리하는 서비스예요. 성인은 말기 진단이 기준이지만 소아·청소년은 진단 단계와 관계없이 기존 치료와 병행할 수 있습니다.',
      benefit: '입원형(말기암)·가정형·자문형 호스피스 모두 건강보험이 적용돼 암 환자는 진료비의 5%만 부담. 소아청소년 완화의료는 만 24세 이하 생명을 위협하는 질환 환자와 가족에게 추가 비용 없이 제공됩니다(기존 진료비만 부담).',
      channel: '보건복지부 지정 호스피스 전문기관(중앙호스피스센터에서 검색)',
      timing: '필요 시 수시',
      timingType: 'transition',
      phone: '중앙호스피스센터 1811-8080 / 국가암정보센터 1577-8899',
      docs: [
        { label: '호스피스·완화의료 이용동의서', type: 'required' },
        { label: '말기환자임을 나타내는 의사 소견서(담당의사 + 해당 분야 전문의 1명)', type: 'required' },
        { label: '소아청소년 완화의료 — 주치의·지정 교수 의뢰', type: 'conditional' },
        { label: '기관별 입원 병상·가정 방문 가능 지역 확인', type: 'check' }
      ],
      overlapTags: ['호스피스 입원 기간에도 산정특례는 그대로 적용됩니다. 다만 같은 기간의 재난적 의료비 청구는 별도로 검토해야 해요.'],
      caution: '입원형 호스피스는 말기암 환자만 이용할 수 있고, 가정형·자문형은 후천성면역결핍증·만성폐쇄성호흡기질환·만성간경화까지 대상입니다. 1인실·식대 등은 별도 부담이에요.',
      table: {
        title: '서비스 유형과 대상',
        head: ['유형', '대상', '이용 방법'],
        rows: [
          ['입원형', '말기암', '지정 호스피스 병동 입원'],
          ['가정형', '말기 암·AIDS·COPD·간경화', '호스피스팀 가정 방문'],
          ['자문형', '위 질환(일반병동·외래)', '호스피스팀 협진 상담'],
          ['소아청소년 완화의료', '만 24세 이하, 질환 단계 무관', '상급종합·어린이공공전문진료센터 12곳']
        ]
      },
      officialUrl: 'https://hospice.go.kr:8444/index.html?menuno=49',
      urlLabel: '중앙호스피스센터 — 소아청소년 완화의료',
      links: [
        { label: '중앙호스피스센터 — 소아청소년 완화의료', url: 'https://hospice.go.kr:8444/index.html?menuno=49' },
        { label: '국민건강보험 — 호스피스 급여', url: 'https://www.nhis.or.kr/static/html/wbma/c/wbmac0223.html' }
      ],
      localOverrides: {
        seoul_dongjak: '서울: 서울아산병원·서울성모·고대구로·세브란스 어린이병원 등에서 소아청소년 완화의료를 운영해요.',
        seoul_gwanak: '서울: 서울아산병원·서울성모·고대구로·세브란스 어린이병원 등에서 소아청소년 완화의료를 운영해요.',
        seoul_seocho: '서울: 서울아산병원·서울성모·고대구로·세브란스 어린이병원 등에서 소아청소년 완화의료를 운영해요.',
        gyeonggi_suwon: '중소도시·군: 가까운 곳에 전문기관이 없으면 자문형으로 시작해 가정형 연계가 가능한지 상담하세요.',
        default: '온라인: 중앙호스피스센터 홈페이지에서 지역별 전문기관과 서비스 유형을 검색할 수 있어요.'
      },
      verifiedQuarter: '2026 Q4'
    },

    {
      id: 'integrated_nursing',
      name: '간호·간병통합서비스',
      icon: 'two_people',
      tone: 'sky',
      categories: ['간병', '입원'],
      stages: ['stage2'],
      stageLabel: '입원 중',
      targetLine: '입원 중인 환자',
      amount: '간병비 0원 · 입원료 20%',
      lead: '간병비 0원',
      incomeCeil: 999,
      match: { disease: ['cancer_adult', 'cancer_child', 'rare', 'intractable'] },
      summary: '보호자가 병실에 상주하지 않아도 병원 간호인력이 돌봐 주는 병동이에요. 개인 간병인을 쓰면 하루 10만~15만 원이 들지만, 통합병동은 그 비용이 건강보험이 적용되는 입원료에 포함됩니다.',
      benefit: '입원료 본인부담률 20%(산정특례 적용 시 암 5%, 희귀·난치 7%), 식대 50%. 종합병원 6인실 기준 하루 2만 원대 수준으로, 일반병동 + 개인 간병(하루 10만 원 이상)보다 총부담이 훨씬 낮아요.',
      channel: '입원 병원 원무과·주치의(병동 배정)',
      timing: '입원 시 병동 선택',
      timingType: 'always',
      phone: '1577-1000',
      docs: [
        { label: '간호·간병통합서비스 신청서(환자 또는 보호자 동의서)', type: 'required' },
        { label: '의사·치과의사·한의사의 의견서', type: 'required' },
        { label: '병동 병상 여유 — 주치의 판단 필요', type: 'check' },
        { label: '입원 전 추가 부담 비용 설명·서면 동의', type: 'check' }
      ],
      overlapTags: ['암환자 의료비 지원에서도 간호·간병통합서비스 간병비를 본인부담금 항목으로 지원합니다. 산정특례와 함께 적용되면 입원료 부담이 더 줄어요.'],
      caution: '요양병원은 간호·간병통합서비스 대상이 아니라서 지금도 간병비를 전액 부담해야 합니다. 2·3인실 입원료는 30~50% 차등 부담이고, 그 금액은 본인부담상한제 합산에서 제외돼요. 16일 이상 장기입원 시 입원료 본인부담률이 단계적으로 올라갑니다(고시 예외 확인).',
      table: {
        title: '병실별 입원료 본인부담(건강보험)',
        head: ['구분', '본인부담률', '상한제 합산'],
        rows: [
          ['다인실(종합병원 4인실 이상)', '20% (식대 50%)', '포함'],
          ['2인실', '상급종합 50% / 종합·병원 40%', '제외'],
          ['3인실', '상급종합 40% / 종합·병원 30%', '제외'],
          ['산정특례 등록자(다인실)', '암 5% / 희귀·난치 7%', '포함']
        ]
      },
      officialUrl: 'https://www.easylaw.go.kr/',
      urlLabel: '찾기 쉬운 생활법령 — 간호·간병통합서비스',
      links: [
        { label: '찾기 쉬운 생활법령 — 간호·간병통합서비스', url: 'https://www.easylaw.go.kr/' },
        { label: '국민건강보험 — 간호·간병통합서비스', url: 'https://www.nhis.or.kr/' }
      ],
      localOverrides: {
        seoul_dongjak: '서울: 상급종합병원은 통합병동 병상이 빠르게 차서, 입원 결정 직후 원무과에 병동 배정을 요청하는 편이 좋아요.',
        seoul_gwanak: '서울: 상급종합병원은 통합병동 병상이 빠르게 차서, 입원 결정 직후 원무과에 병동 배정을 요청하는 편이 좋아요.',
        seoul_seocho: '서울: 상급종합병원은 통합병동 병상이 빠르게 차서, 입원 결정 직후 원무과에 병동 배정을 요청하는 편이 좋아요.',
        gyeonggi_suwon: '중소도시·군: 병원급 중 통합병동을 운영하는 곳이 적을 수 있어 입원 전 확인이 필요해요.',
        default: '온라인: 공단 홈페이지에서 간호·간병통합서비스 운영 병원을 검색할 수 있어요.'
      },
      verifiedQuarter: '2026 Q4'
    },

    {
      id: 'caregiver_support',
      name: '간병비 지원 (요양병원·가사간병)',
      icon: 'two_people',
      tone: 'butter',
      categories: ['간병', '요양병원'],
      stages: ['stage3', 'stage4'],
      stageLabel: '장기입원·재가',
      targetLine: '장기입원·재가',
      amount: '요양병원 간병비 일부',
      lead: '간병비 일부 지원 (시범)',
      incomeCeil: 100,
      match: { disease: ['cancer_adult', 'cancer_child', 'rare', 'intractable'] },
      summary: '요양병원 간병비는 아직 건강보험이 적용되지 않아요. 정부가 2024년부터 시범사업으로 일부를 지원했고, 2027년 상반기 급여화 시범을 준비 중입니다. 재가 환자는 지자체 가사·간병 방문지원을 쓸 수 있어요.',
      benefit: '요양병원 간병지원 시범사업은 통합판정을 통과한 중증환자에게 간병비를 지원(1단계 본인부담 40~50%). 2027년 급여화 시범안은 병원형 20곳·병동형 250개 병동, 본인부담 30% 내외를 목표로 논의 중이에요. 가사·간병 방문지원은 만 65세 미만 중위 70% 이하 장애인·중증·희귀난치 환자 대상.',
      channel: '요양병원 원무과(시범 참여 병원), 지자체 복지과·행정복지센터(가사간병)',
      timing: '2027년 시범 확정 전',
      timingType: 'transition',
      phone: '129 / 1577-1000',
      docs: [
        { label: '시범사업 참여 신청서(병원 접수)', type: 'required' },
        { label: '의료·요양 통합판정 결과', type: 'conditional' },
        { label: '가사·간병 방문지원 — 진단서, 장애인증명서, 소득 서류', type: 'conditional' },
        { label: '참여 병원 여부와 2027년 공고 일정', type: 'check' }
      ],
      overlapTags: ['요양병원은 간호·간병통합서비스 대상이 아니어서 두 제도를 함께 받을 수 없습니다. 간병비는 의료비 세액공제 대상도 아니에요.'],
      caution: '요양병원 간병지원 시범사업은 2026년 2단계(10월분까지 지급)를 끝으로 종료 수순에 들어갔고, 2027년 시범사업(병원형·병동형)의 참여 병원과 본인부담률은 아직 확정되지 않았습니다. 확정된 제도처럼 안내하는 정보는 주의하세요.',
      officialUrl: 'https://www.mohw.go.kr/board.es?act=view&bid=0027&list_no=1480898&mid=a10503000000',
      urlLabel: '보건복지부 — 요양병원 간병지원 시범사업',
      links: [
        {
          label: '보건복지부 — 요양병원 간병지원 시범사업',
          url: 'https://www.mohw.go.kr/board.es?act=view&bid=0027&list_no=1480898&mid=a10503000000'
        },
        { label: '복지로 — 가사·간병 방문지원', url: 'https://www.bokjiro.go.kr/' }
      ],
      localOverrides: {
        seoul_dongjak: '서울: 자치구마다 가사·간병 방문지원 예산과 대상이 달라, 동 행정복지센터에서 구 기준을 확인하세요.',
        seoul_gwanak: '서울: 자치구마다 가사·간병 방문지원 예산과 대상이 달라, 동 행정복지센터에서 구 기준을 확인하세요.',
        seoul_seocho: '서울: 자치구마다 가사·간병 방문지원 예산과 대상이 달라, 동 행정복지센터에서 구 기준을 확인하세요.',
        gyeonggi_suwon: '중소도시·군: 참여 요양병원이 없으면 2027년 공고 때 인근 지역 참여 병원을 확인해야 해요.',
        default: '온라인: 복지로에서 가사·간병 방문지원 대상 여부를 모의 확인할 수 있어요.'
      },
      verifiedQuarter: '2026 Q4'
    },

    {
      id: 'family_care_leave',
      name: '가족돌봄휴가·휴직',
      icon: 'briefcase',
      tone: 'lavender',
      categories: ['일·돌봄', '직장'],
      stages: ['stage1', 'stage2', 'stage3'],
      stageLabel: '보호자 근로자',
      targetLine: '보호자 근로자',
      amount: '연 10일 휴가 · 90일 휴직',
      lead: '연 10일 가족돌봄휴가',
      incomeCeil: 999,
      match: { disease: ['cancer_adult', 'cancer_child', 'rare', 'intractable'] },
      summary: '아이 또는 가족의 질병·사고로 긴급하게 돌봄이 필요할 때 쓸 수 있는 법정 권리예요. 입원·수술·외래 동행 때 연차를 다 쓰지 않아도 됩니다.',
      benefit: '가족돌봄휴가는 연 10일(1일 단위) 무급이고(감염병 심각단계 등 재난 때 고용정책심의회 심의로 연장될 수 있으며, 연장 시 한부모 근로자는 최대 25일), 가족돌봄휴직은 연 90일(30일 이상 단위로 나눠 사용)이에요. 휴가는 휴직 기간에 포함되고, 계속 근로 6개월 미만도 휴가를 쓸 수 있습니다.',
      channel: '사업주(회사 인사팀)에게 서면·전자문서로 신청',
      timing: '필요한 날 즉시 신청',
      timingType: 'always',
      phone: '고용노동부 1350',
      docs: [
        { label: '가족돌봄휴가 신청서(사용일, 가족 성명·생년월일, 신청인 기재)', type: 'required' },
        { label: '가족돌봄휴직 — 돌봄 필요성 확인 서류(진단서 등) 요구 가능', type: 'conditional' },
        { label: '회사 취업규칙의 유급 가족돌봄휴가 규정', type: 'check' }
      ],
      overlapTags: ['육아휴직·연차와 별개로 사용할 수 있지만, 가족돌봄휴가 기간은 가족돌봄휴직 90일에 포함됩니다. 상병수당·실업급여 수급자 등은 별도 기준이 적용돼요.'],
      caution: '법정 휴가는 무급이에요. 사업주가 청구한 시기에 주는 것이 정상 운영에 중대한 지장을 초래하면 협의로 시기를 바꿀 수 있지만, 사유나 기간을 임의로 제한할 수는 없습니다. 휴가는 사용일 당일에도 신청할 수 있으나 소급 신청은 허용되지 않을 수 있어요.',
      table: {
        title: '가족돌봄휴가와 휴직 비교',
        head: ['구분', '기간', '급여', '대상 가족'],
        rows: [
          ['가족돌봄휴가', '연 10일(재난 연장 시 한부모 25일)', '무급', '부모·자녀·배우자·배우자 부모·조부모·손자녀'],
          ['가족돌봄휴직', '연 90일(30일 이상 단위)', '무급', '같은 범위(자녀 양육 사유 제외)']
        ]
      },
      officialUrl: 'https://1350.moel.go.kr/',
      urlLabel: '고용노동부 상담 — 가족돌봄휴가',
      links: [
        { label: '고용노동부 상담 — 가족돌봄휴가', url: 'https://1350.moel.go.kr/' },
        { label: '국가법령정보센터 — 남녀고용평등법 제22조의2', url: 'https://www.law.go.kr/' }
      ],
      localOverrides: {
        seoul_dongjak: '서울: 관할 고용노동지청에 문의하면 회사가 거부할 때 노무관리 지도를 받을 수 있어요.',
        seoul_gwanak: '서울: 관할 고용노동지청에 문의하면 회사가 거부할 때 노무관리 지도를 받을 수 있어요.',
        seoul_seocho: '서울: 관할 고용노동지청에 문의하면 회사가 거부할 때 노무관리 지도를 받을 수 있어요.',
        gyeonggi_suwon: '중소도시·군: 소규모 사업장은 대체인력이 없어 시기 변경을 요청할 수 있으니 미리 협의하세요.',
        default: '온라인: 고용노동부 1350 모바일 상담으로 사례별 답변을 받을 수 있어요.'
      },
      verifiedQuarter: '2026 Q4'
    },

    {
      id: 'tax_relief',
      name: '연말정산 의료비·장애인 공제',
      icon: 'document',
      tone: 'lavender',
      categories: ['세제', '연말정산'],
      stages: ['stage3', 'stage4'],
      stageLabel: '매년 1~2월',
      targetLine: '매년 1~2월 연말정산',
      amount: '의료비 한도 없음 · 장애인 200만',
      lead: '의료비 세액공제 한도 없음',
      incomeCeil: 999,
      match: { disease: ['cancer_adult', 'cancer_child', 'rare', 'intractable'] },
      summary: '산정특례에 등록된 중증·희귀난치 환자의 의료비는 700만 원 한도 없이 세액공제되고, 병원에서 장애인증명서를 받으면 1인당 200만 원 소득공제가 더해져요.',
      benefit: '의료비는 총급여 3% 초과분의 15%(일반 부양가족은 연 700만 원 한도, 본인·6세 이하·65세 이상·장애인·중증·희귀난치·결핵 환자는 한도 없음). 장애인공제 1인당 200만 원, 장애인전용 보장성보험료 15%(100만 원 한도).',
      channel: '회사 연말정산(소득·세액공제 신고서) / 국세청 홈택스',
      timing: '매년 1~2월 연말정산',
      timingType: 'urgent',
      phone: '국세상담센터 126',
      docs: [
        { label: '근로소득자 소득·세액공제 신고서', type: 'required' },
        { label: '의료비 지급명세서(간소화 자료)', type: 'required' },
        { label: '장애인증명서(소득세법 시행규칙 별지 제38호) — 병원 발급, 간소화 자료에 없음', type: 'conditional' },
        { label: '실손보험금 수령 내역 — 의료비에서 차감', type: 'conditional' }
      ],
      overlapTags: ['산정특례 등록만으로는 장애인공제 200만 원이 나오지 않아요. 의료비 한도 해제(산정특례)와 장애인공제(장애인증명서)는 별개 제도입니다.'],
      caution: '실손보험금과 본인부담상한제 환급금은 의료비에서 빼야 합니다. 간병인 비용, 미용·성형, 건강증진 의약품은 공제 대상이 아니에요. 장애인증명서는 연말정산 간소화 자료에 나오지 않아 회사에 직접 제출해야 하고, 놓친 공제는 5년 내 경정청구로 돌려받을 수 있습니다.',
      table: {
        title: '의료비 세액공제 한도',
        head: ['대상', '공제율', '한도'],
        rows: [
          ['일반 부양가족', '15%', '연 700만 원'],
          ['본인·6세 이하·65세 이상·장애인', '15%', '없음'],
          ['중증·희귀난치·결핵 환자(산정특례)', '15%', '없음'],
          ['미숙아·선천성이상아', '20%', '없음']
        ]
      },
      officialUrl: 'https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?cntntsId=7874&mi=2303',
      urlLabel: '국세청 — 연말정산 의료비 세액공제',
      links: [
        {
          label: '국세청 — 연말정산 의료비 세액공제',
          url: 'https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?cntntsId=7874&mi=2303'
        },
        { label: '국가법령정보센터 — 소득세법 제59조의4', url: 'https://www.law.go.kr/' }
      ],
      localOverrides: {
        seoul_dongjak: '서울: 대형병원 원무과에서 장애인증명서를 발급받아 12월 외래 때 미리 요청해 두면 1월에 편해요.',
        seoul_gwanak: '서울: 대형병원 원무과에서 장애인증명서를 발급받아 12월 외래 때 미리 요청해 두면 1월에 편해요.',
        seoul_seocho: '서울: 대형병원 원무과에서 장애인증명서를 발급받아 12월 외래 때 미리 요청해 두면 1월에 편해요.',
        gyeonggi_suwon: '중소도시·군: 홈택스에서 의료비 자료를 미리 내려받아 누락 항목이 없는지 확인하세요.',
        default: '온라인: 국세청 홈택스에서 5년 이내 경정청구가 가능합니다.'
      },
      verifiedQuarter: '2026 Q4'
    },

    {
      id: 'indemnity_insurance',
      name: '실손보험 청구 (실손24)',
      icon: 'document',
      tone: 'sky',
      categories: ['민간보험', '청구'],
      stages: ['stage2', 'stage3'],
      stageLabel: '진료 후 청구',
      targetLine: '진료 후 청구 · 실손 가입자',
      amount: '서류 없이 앱으로 청구',
      lead: '서류 없이 앱으로 청구',
      incomeCeil: 999,
      match: { disease: ['cancer_adult', 'cancer_child', 'rare', 'intractable'] },
      summary: '병원에서 종이 서류를 떼지 않아도 실손24 앱·웹으로 진료비 서류를 보험사에 바로 보낼 수 있어요. 다만 공적 지원과 순서를 잘못 잡으면 받을 수 있는 지원금이 줄어듭니다.',
      benefit: '진료비 계산서·영수증, 세부산정내역서, 처방전을 전자 전송. 2024년 10월 병원급, 2025년 10월 의원·약국까지 확대. 네이버·토스에서도 청구 가능. 진단서·입퇴원확인서는 사진으로 첨부.',
      channel: '실손24 앱·웹(보험개발원), 네이버·토스',
      timing: '진료 후 수시 · 청구권 3년',
      timingType: 'always',
      phone: '1811-3000',
      docs: [
        { label: '보험계약 조회·선택(본인인증)', type: 'required' },
        { label: '진료받은 병원·진료일·진료내역 선택', type: 'required' },
        { label: '진단서·입퇴원확인서 — 사진 촬영해 첨부', type: 'conditional' },
        { label: '병원의 실손24 연계 여부(참여병원 검색)', type: 'check' }
      ],
      overlapTags: ['재난적 의료비·긴급복지 의료비는 실손보험금을 차감하고 지급해요. 큰 비급여 지출이 있으면 실손 청구 시점과 공적 지원 신청 시점을 공단·보건소와 상의해 순서를 정하세요.'],
      caution: '보험금청구권은 3년간 행사하지 않으면 소멸합니다. 병원이 실손24에 연계되지 않았으면 종이 서류로 청구해야 해요. 연계율이 아직 100%가 아니므로 진료 전 참여병원인지 확인하는 편이 좋습니다.',
      officialUrl: 'https://www.silson24.or.kr/',
      urlLabel: '실손24',
      links: [
        { label: '실손24', url: 'https://www.silson24.or.kr/' },
        { label: '금융위 — 실손24 이용 안내', url: 'https://www.korea.kr/' }
      ],
      localOverrides: {
        seoul_dongjak: '서울: 대부분의 상급종합병원이 실손24에 연계돼 있어 퇴원 직후 앱으로 청구할 수 있어요.',
        seoul_gwanak: '서울: 대부분의 상급종합병원이 실손24에 연계돼 있어 퇴원 직후 앱으로 청구할 수 있어요.',
        seoul_seocho: '서울: 대부분의 상급종합병원이 실손24에 연계돼 있어 퇴원 직후 앱으로 청구할 수 있어요.',
        gyeonggi_suwon: '중소도시·군: 연계되지 않은 병원이 있으니 원무과에 "실손24 전송 가능한가요"라고 먼저 물어보세요.',
        default: '온라인: 실손24 참여병원 검색에서 병원명으로 연계 여부를 확인할 수 있어요.'
      },
      verifiedQuarter: '2026 Q4'
    },

    {
      id: 'medical_transport',
      name: '병원 이동·동행 지원',
      icon: 'transition',
      tone: 'sky',
      categories: ['교통', '동행'],
      stages: ['stage2', 'stage3'],
      stageLabel: '통원·이동',
      targetLine: '통원·이동이 어려울 때',
      amount: '지자체 교통비·동행',
      lead: '지자체가 교통비·동행을 지원',
      incomeCeil: 140,
      match: { disease: ['cancer_adult', 'cancer_child', 'rare', 'intractable'] },
      summary: 'KTX·SRT에는 "환자용 의료 할인"이 따로 없어요. 대신 장애인 등록 시 철도·지하철 감면이 적용되고, 지자체가 희귀질환 교통비나 병원동행 서비스를 따로 운영합니다.',
      benefit: '장애 등록 시 KTX·SRT·새마을호 50%(중증, 보호자 1인 포함), 경증 30%(주말·공휴일 제외). 지자체 사업 예: 보령시 희귀질환 교통비 관내 1만 원·관외 5만 원, 광주 남구 산정특례 대상 병원택시 월 2회, 통합돌봄 병원동행(접수·수납·약 수령까지 동행).',
      channel: '주민등록지 읍·면·동 행정복지센터, 보건소',
      timing: '지자체 예산에 따라 상시',
      timingType: 'always',
      phone: '129 / 코레일 1544-7788',
      docs: [
        { label: '신분증, 주민등록등본', type: 'required' },
        { label: '복지카드(장애인 등록증) — 철도 감면', type: 'conditional' },
        { label: '진단서·산정특례 등록 확인서 — 지자체 교통비 지원', type: 'conditional' },
        { label: '거주 지자체에 해당 사업이 있는지(없는 곳도 많아요)', type: 'check' }
      ],
      overlapTags: ['교통비 지원은 의료비 지원과 별개라 중복 제한이 없는 경우가 많지만, 지자체 조례에 따라 조정될 수 있어 신청 시 확인하세요.'],
      caution: '지자체 사업은 예산 소진 시 조기 종료되고, 병원동행은 거동·이동 여건 평가를 거쳐 선정합니다. 요양보호사 동행은 교통비가 별도인 경우가 많아요. 철도 감면은 본인 확인(복지카드)이 필요합니다.',
      officialUrl: 'https://www.korail.com/',
      urlLabel: '코레일 — 공공할인(장애인)',
      links: [
        { label: '코레일 — 공공할인(장애인)', url: 'https://www.korail.com/' },
        { label: '복지로 — 지자체 복지서비스 검색', url: 'https://www.bokjiro.go.kr/' }
      ],
      localOverrides: {
        seoul_dongjak: '서울: 자치구 통합돌봄과에서 병원동행 서비스를 운영하는 곳이 있고, 장애인콜택시(1588-4388)도 이용할 수 있어요.',
        seoul_gwanak: '서울: 자치구 통합돌봄과에서 병원동행 서비스를 운영하는 곳이 있고, 장애인콜택시(1588-4388)도 이용할 수 있어요.',
        seoul_seocho: '서울: 자치구 통합돌봄과에서 병원동행 서비스를 운영하는 곳이 있고, 장애인콜택시(1588-4388)도 이용할 수 있어요.',
        gyeonggi_suwon: '중소도시·군: 희귀질환 교통비 정액 지원을 운영하는 지자체가 있으니 보건소에 문의해 보세요.',
        default: '온라인: 복지로에서 지역별 교통·동행 서비스를 검색할 수 있어요.'
      },
      verifiedQuarter: '2026 Q4'
    },

    {
      id: 'disability_register',
      name: '장애인 등록·활동지원 연계',
      icon: 'device',
      tone: 'sky',
      categories: ['장애', '돌봄'],
      stages: ['stage3', 'stage4'],
      stageLabel: '기능손상 발생 시',
      targetLine: '기능손상이 고정된 뒤',
      amount: '활동지원·감면 연계',
      lead: '치료 후 기능손상이 남으면',
      incomeCeil: 999,
      match: { disease: ['cancer_adult', 'cancer_child', 'rare', 'intractable'] },
      summary: '암이나 희귀질환 자체로는 장애 등록이 되지 않아요. 치료 후 장루·요루·신장·간·뇌병변 등 영구적인 기능손상이 남았을 때 장애인 등록을 신청할 수 있습니다.',
      benefit: '장애인 등록 시 장애인 활동지원(만 6세 이상), 장애인연금, 의료비·세제·통신·교통 감면, 장애인 보조기기 지원을 받을 수 있어요. 세법상 장애인증명서와는 별개 제도입니다.',
      channel: '주민등록지 읍·면·동 행정복지센터 → 국민연금공단 장애정도 심사',
      timing: '기능손상 고정 후',
      timingType: 'transition',
      phone: '129',
      docs: [
        { label: '장애인 등록 신청서, 장애진단서(의료기관)', type: 'required' },
        { label: '검사 결과지 등 장애 정도 판정 자료', type: 'required' },
        { label: '신분증, 주민등록등본', type: 'required' },
        { label: '장애 유형별 최소 진단 기간(치료 경과) 충족 여부', type: 'check' }
      ],
      overlapTags: ['장애인 등록과 산정특례는 별개라 함께 유지할 수 있어요. 활동지원을 받으면 그 이용료는 연말정산 의료비 공제 대상에 포함됩니다(2024년 지출분부터).'],
      caution: '장애 유형·정도 기준을 충족해야 하고, 일정 기간 치료 경과가 필요해요. 재판정 주기가 정해질 수 있으며, 등록 후에도 활동지원은 별도 신청·대기(판정) 절차가 있습니다.',
      officialUrl: 'https://www.bokjiro.go.kr/',
      urlLabel: '복지로 — 장애인 등록',
      links: [
        { label: '복지로 — 장애인 등록', url: 'https://www.bokjiro.go.kr/' },
        { label: '국민연금공단 — 장애정도 심사', url: 'https://www.nps.or.kr/' }
      ],
      localOverrides: {
        seoul_dongjak: '서울: 동 주민센터에서 등록 신청 후 국민연금공단 심사를 거쳐 약 1개월 내 결과가 나와요.',
        seoul_gwanak: '서울: 동 주민센터에서 등록 신청 후 국민연금공단 심사를 거쳐 약 1개월 내 결과가 나와요.',
        seoul_seocho: '서울: 동 주민센터에서 등록 신청 후 국민연금공단 심사를 거쳐 약 1개월 내 결과가 나와요.',
        gyeonggi_suwon: '중소도시·군: 장애정도 심사 일정이 몰리면 대기가 길어질 수 있어 치료 종결 전에 상담하세요.',
        default: '온라인: 복지로에서 장애인 연금·활동지원 모의계산과 신청 안내를 확인할 수 있어요.'
      },
      verifiedQuarter: '2026 Q4'
    },

    {
      id: 'pediatric_homecare',
      name: '중증소아 재택의료',
      icon: 'house',
      tone: 'mint',
      categories: ['소아', '재택의료'],
      stages: ['stage2', 'stage3'],
      stageLabel: '만 18세 이하 재택',
      targetLine: '만 18세 이하 재택치료',
      amount: '방문진료 · 본인부담 5%',
      lead: '본인부담 5%',
      incomeCeil: 999,
      match: { disease: ['cancer_child', 'rare', 'intractable'] },
      summary: '인공호흡기·산소·영양관리 등이 필요한 아이가 집에서 지낼 수 있도록 의료팀이 방문하는 시범사업이에요. 반복 입원을 줄이고 가족의 병원 동행 부담을 덜어 줍니다.',
      benefit: '방문진료·방문간호·방문재활·교육상담과 전화 상시 관리를 제공하고, 본인부담은 요양급여비용의 5%(차상위·의료급여 수급권자는 면제). 처치·재료비는 별도, 비급여는 전액 부담.',
      channel: '상급종합병원·어린이공공전문진료센터의 재택의료팀(주치의 의뢰)',
      timing: '퇴원 전후 의뢰',
      timingType: 'transition',
      phone: '129',
      docs: [
        { label: '주치의 의뢰서(재택의료팀 의뢰)', type: 'required' },
        { label: '재택의료팀 초기평가·상담 후 대상자 등록', type: 'required' },
        { label: '참여기관 여부와 거주지 거리(편도 30분 이내)', type: 'check' },
        { label: '진료비 후불(하이패스) 등록', type: 'check' }
      ],
      overlapTags: ['입원 대신 재택으로 전환하면 입원료·간병 부담이 줄지만, 방문 처치·재료비는 별도로 청구됩니다. 산정특례는 재택의료에도 적용돼요.'],
      caution: '참여 기관이 상급종합병원과 어린이공공전문진료센터로 한정되고, 기관별 방문 가능 지역(편도 30분 이내)이 있습니다. 2026년 8월부터 참여기관이 늘었으니 다니는 병원에 문의하세요.',
      officialUrl: 'https://www.mohw.go.kr/',
      urlLabel: '보건복지부 — 중증소아 재택의료',
      links: [
        { label: '보건복지부 — 중증소아 재택의료', url: 'https://www.mohw.go.kr/' },
        { label: '분당서울대병원 — 중증소아 재택의료 안내', url: 'https://www.snubh.org/' }
      ],
      localOverrides: {
        seoul_dongjak: '서울: 세브란스 어린이병원 등 상급종합병원 재택의료팀이 서울·수도권 일부 지역을 방문해요.',
        seoul_gwanak: '서울: 세브란스 어린이병원 등 상급종합병원 재택의료팀이 서울·수도권 일부 지역을 방문해요.',
        seoul_seocho: '서울: 세브란스 어린이병원 등 상급종합병원 재택의료팀이 서울·수도권 일부 지역을 방문해요.',
        gyeonggi_suwon: '중소도시·군: 방문 가능 거리를 벗어나면 이용이 어려울 수 있어, 퇴원 전에 인근 참여기관을 확인해야 해요.',
        default: '온라인: 보건복지부·심평원 자료에서 시범사업 참여기관 목록을 확인할 수 있어요.'
      },
      verifiedQuarter: '2026 Q4'
    }
  ];

  return { POLICIES: POLICIES };
});
