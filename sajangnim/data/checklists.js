/**
 * 늘품 · 사장님 — 월별 체크리스트 (2026 Q4 검수)
 * 항목 구조: { id, text, type, stages, policyIds }
 *  - type: '신청' | '서류' | '점검' | '업데이트'
 *  - stages: 이 항목이 보이는 사장님 단계(배열). 내 단계와 겹치면 표시합니다.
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

  var CHECKLISTS = {
    1: [
      {
        id: 'm1_vat',
        text: '부가가치세 2기 확정신고(직전 해 7~12월분) — 1월 25일, 주말이면 다음 평일',
        type: '신청',
        stages: ['run', 'crisis'],
        policyIds: []
      },
      {
        id: 'm1_loan_open',
        text: '소상공인 정책자금 접수 개시(2026년은 대리 1/5·직접 1/12, 2027년 일정은 공고 확인) — 서류 미리 발급',
        type: '신청',
        stages: ['run', 'crisis'],
        policyIds: ['policy_loan_general', 'policy_loan_growth', 'rechallenge']
      },
      {
        id: 'm1_hope_notice',
        text: '희망리턴패키지 새해 공고 확인 — 철거비는 폐업 전에 1차 신청',
        type: '점검',
        stages: ['close'],
        policyIds: ['oneshot_close']
      },
      {
        id: 'm1_startup',
        text: '혁신 소상공인 창업지원 다음 회차 공고 일정 확인(2026년 2차는 9월 17일 마감)',
        type: '신청',
        stages: ['pre'],
        policyIds: ['startup_support']
      },
      {
        id: 'm1_yellow',
        text: '노란우산공제 소득공제 한도 채우기 — 12월 납입분까지 반영',
        type: '점검',
        stages: ['run'],
        policyIds: ['yellow_umbrella']
      },
      {
        id: 'm1_withholding_doc',
        text: '근로소득 간이지급명세서(직전 해 7~12월분) 제출 준비 — 1월 31일',
        type: '서류',
        stages: ['run'],
        policyIds: ['durunuri']
      }
    ],
    2: [
      {
        id: 'm2_free_tax',
        text: '면세사업자 사업장현황신고 — 2월 10일',
        type: '신청',
        stages: ['run'],
        policyIds: []
      },
      {
        id: 'm2_docs',
        text: '사업자등록증명·납세증명서·부가세과세표준증명 발급해 두기(정책자금·보증 공통)',
        type: '서류',
        stages: ['run', 'crisis', 'close'],
        policyIds: ['policy_loan_general', 'credit_guarantee']
      },
      {
        id: 'm2_startup_apply',
        text: '혁신 소상공인 창업지원 다음 회차 공고가 나오면 사업계획서·증명원 제출',
        type: '신청',
        stages: ['pre'],
        policyIds: ['startup_support']
      },
      {
        id: 'm2_rebiz',
        text: '희망리턴패키지 재기사업화 공고 확인 — 자부담 50% 준비',
        type: '점검',
        stages: ['close'],
        policyIds: ['hope_rebiz']
      },
      {
        id: 'm2_consult',
        text: '찾아가는 1:1 경영컨설팅 대기 접수 — 자부담 면제 조건 확인',
        type: '점검',
        stages: ['run', 'crisis'],
        policyIds: ['consulting']
      }
    ],
    3: [
      {
        id: 'm3_payroll',
        text: '근로·사업소득 지급명세서 제출, 연말정산 환급 신청 — 3월 10일',
        type: '서류',
        stages: ['run'],
        policyIds: ['durunuri']
      },
      {
        id: 'm3_smart',
        text: '스마트상점 1차 모집(보통 3월 중순) — 대표자 본인 신청',
        type: '신청',
        stages: ['run'],
        policyIds: ['digital_store']
      },
      {
        id: 'm3_emp_ins',
        text: '자영업자 고용보험료 지원 신청 — 신규 가입은 토탈서비스에서 한 번에',
        type: '신청',
        stages: ['run', 'crisis'],
        policyIds: ['employment_insurance']
      },
      {
        id: 'm3_durunuri',
        text: '새로 뽑은 직원 두루누리 지원 신청(월보수 270만 원 미만)',
        type: '신청',
        stages: ['run'],
        policyIds: ['durunuri']
      },
      {
        id: 'm3_close_plan',
        text: '폐업을 고민 중이라면 임대차계약서·철거 견적을 먼저 확인',
        type: '점검',
        stages: ['close'],
        policyIds: ['oneshot_close']
      }
    ],
    4: [
      {
        id: 'm4_vat_pre',
        text: '부가가치세 1기 예정고지 납부 — 4월 25일(50만 원 미만은 고지 없음)',
        type: '신청',
        stages: ['run', 'crisis'],
        policyIds: []
      },
      {
        id: 'm4_income_prep',
        text: '종합소득세 준비 — 장부·경비 증빙 정리, 노란우산 납입증명서 확인',
        type: '서류',
        stages: ['run', 'crisis', 'close'],
        policyIds: ['yellow_umbrella']
      },
      {
        id: 'm4_eitc_notice',
        text: '근로·자녀장려금 신청 안내문 확인(모바일·우편)',
        type: '점검',
        stages: ['run', 'crisis', 'close'],
        policyIds: ['eitc']
      },
      {
        id: 'm4_smart_result',
        text: '스마트상점 1차 결과 확인 — 선정되면 의무사용기간 체크',
        type: '점검',
        stages: ['run'],
        policyIds: ['digital_store']
      },
      {
        id: 'm4_credit',
        text: '필요 자금이 있으면 지역신보 특례보증·이차보전 공고 함께 찾기',
        type: '점검',
        stages: ['run', 'crisis', 'pre'],
        policyIds: ['credit_guarantee']
      }
    ]
  };

  // 5~12월은 같은 형식으로 이어 붙입니다(가독성을 위해 위에서 나눠 작성).
  CHECKLISTS[5] = [
    {
      id: 'm5_eitc',
      text: '근로·자녀장려금 정기신청(5월 1일~5월 31일, 말일이 휴일이면 다음 평일) — 사업소득자는 정기신청만',
      type: '신청',
      stages: ['run', 'crisis', 'close'],
      policyIds: ['eitc']
    },
    {
      id: 'm5_income',
      text: '종합소득세 확정신고 — 5월 31일(성실신고는 6월 30일)',
      type: '신청',
      stages: ['run', 'crisis', 'close'],
      policyIds: []
    },
    {
      id: 'm5_yellow',
      text: '노란우산 추가납입으로 소득공제 한도 채우기',
      type: '점검',
      stages: ['run'],
      policyIds: ['yellow_umbrella']
    },
    {
      id: 'm5_loan_remain',
      text: '정책자금 잔여 예산 확인 — 하반기 자금 공고는 수시로 열립니다',
      type: '점검',
      stages: ['run', 'crisis'],
      policyIds: ['policy_loan_general', 'policy_loan_urgent']
    }
  ];

  CHECKLISTS[6] = [
    {
      id: 'm6_pre',
      text: '사업자등록 전 준비 — 상권분석과 임대차계약 특약(권리금·원상복구) 확인',
      type: '점검',
      stages: ['pre'],
      policyIds: ['startup_support']
    },
    {
      id: 'm6_income_due',
      text: '종합소득세 성실신고확인 대상 신고·납부 마감 — 6월 30일(일반 신고는 5월 31일, 말일이 휴일이면 다음 평일)',
      type: '신청',
      stages: ['run', 'crisis', 'close'],
      policyIds: []
    },
    {
      id: 'm6_vat_prep',
      text: '부가세 1기 확정신고 준비 — 1~6월 매출·매입 세금계산서 정리',
      type: '서류',
      stages: ['run', 'crisis'],
      policyIds: []
    },
    {
      id: 'm6_consult',
      text: '찾아가는 1:1 경영컨설팅 신청(7월 1일 개시) — 분야 미리 고르기',
      type: '신청',
      stages: ['run', 'crisis'],
      policyIds: ['consulting']
    },
    {
      id: 'm6_newstart',
      text: '연체가 3개월을 넘기기 전에 새출발기금 상담(1660-1378)',
      type: '신청',
      stages: ['crisis', 'close'],
      policyIds: ['newstart']
    },
    {
      id: 'm6_close_notice',
      text: '폐업 예정이면 세무대리인·재기플래너 상담 예약',
      type: '점검',
      stages: ['close'],
      policyIds: ['oneshot_close', 'hope_job']
    }
  ];

  CHECKLISTS[7] = [
    {
      id: 'm7_vat',
      text: '부가가치세 1기 확정신고(1~6월분) — 7월 25일, 주말이면 다음 평일',
      type: '신청',
      stages: ['run', 'crisis'],
      policyIds: []
    },
    {
      id: 'm7_withholding_half',
      text: '원천세 반기납 납부(1~6월분) — 7월 10일',
      type: '신청',
      stages: ['run'],
      policyIds: ['durunuri']
    },
    {
      id: 'm7_emp_refund',
      text: '자영업자 고용보험료 환급 입금 확인(납부 다음 달 말)',
      type: '점검',
      stages: ['run', 'crisis'],
      policyIds: ['employment_insurance']
    },
    {
      id: 'm7_close_docs',
      text: '폐업 예정이면 철거업체 견적·전자세금계산서 발행 가능 여부 확인',
      type: '서류',
      stages: ['close'],
      policyIds: ['oneshot_close']
    }
  ];

  CHECKLISTS[8] = [
    {
      id: 'm8_urgent',
      text: '여름 비수기 매출 15% 감소 여부 점검 — 긴급경영안정자금 요건',
      type: '점검',
      stages: ['run', 'crisis'],
      policyIds: ['policy_loan_urgent']
    },
    {
      id: 'm8_voucher_use',
      text: '경영안정 바우처 잔액 확인 — 전기·보험료 자동이체 카드 점검',
      type: '점검',
      stages: ['run', 'crisis'],
      policyIds: ['voucher']
    },
    {
      id: 'm8_durunuri',
      text: '두루누리 36개월 한도 남은 기간 확인',
      type: '점검',
      stages: ['run'],
      policyIds: ['durunuri']
    },
    {
      id: 'm8_rebiz',
      text: '재기사업화·재도전특별자금 준비(재창업 교육·사업계획서)',
      type: '서류',
      stages: ['close'],
      policyIds: ['hope_rebiz', 'rechallenge']
    }
  ];

  CHECKLISTS[9] = [
    {
      id: 'm9_pre',
      text: '예비창업 교육 수료 — 소상공인 지식배움터 무료 과정·업종별 기술교육',
      type: '신청',
      stages: ['pre'],
      policyIds: ['startup_support', 'consulting']
    },
    {
      id: 'm9_smart',
      text: '스마트상점 2차 모집 마감(9월 30일) — 추가지원 대상 확인',
      type: '신청',
      stages: ['run'],
      policyIds: ['digital_store']
    },
    {
      id: 'm9_vat_prep',
      text: '부가세 2기 예정고지 대비 — 7~9월 매출 정리',
      type: '서류',
      stages: ['run', 'crisis'],
      policyIds: []
    },
    {
      id: 'm9_holiday_cash',
      text: '추석 자금 필요하면 정책자금·보증 잔여 한도 확인',
      type: '점검',
      stages: ['run', 'crisis'],
      policyIds: ['policy_loan_general', 'credit_guarantee']
    },
    {
      id: 'm9_job_edu',
      text: '폐업 후 재취업을 택했다면 심화교육 수료 먼저(수료 → 취업 순서)',
      type: '신청',
      stages: ['close'],
      policyIds: ['hope_job']
    }
  ];

  CHECKLISTS[10] = [
    {
      id: 'm10_vat_pre',
      text: '부가가치세 2기 예정고지 납부 — 10월 25일',
      type: '신청',
      stages: ['run', 'crisis'],
      policyIds: []
    },
    {
      id: 'm10_hope_deadline',
      text: '희망리턴패키지 접수 마감(2026년 10월 21일) 여부 확인',
      type: '점검',
      stages: ['close'],
      policyIds: ['oneshot_close']
    },
    {
      id: 'm10_year_close',
      text: '연말 매출·경비 정리 — 내년 종합소득세·장려금 대비',
      type: '서류',
      stages: ['run', 'crisis', 'close'],
      policyIds: ['eitc']
    },
    {
      id: 'm10_refinance',
      text: '대환대출 확인서 유효기간(2026년분 12월 23일) 확인',
      type: '점검',
      stages: ['crisis'],
      policyIds: ['refinance']
    }
  ];

  CHECKLISTS[11] = [
    {
      id: 'm11_pre',
      text: '혁신 소상공인 창업지원 다음 회차 공고 일정 확인 후 사업계획서 초안 작성',
      type: '서류',
      stages: ['pre'],
      policyIds: ['startup_support']
    },
    {
      id: 'm11_prepay',
      text: '종합소득세 중간예납 — 11월 30일',
      type: '신청',
      stages: ['run', 'crisis', 'close'],
      policyIds: []
    },
    {
      id: 'm11_vat_prep',
      text: '부가세 2기 확정신고 준비 — 7~12월 세금계산서·현금영수증 점검',
      type: '서류',
      stages: ['run', 'crisis'],
      policyIds: []
    },
    {
      id: 'm11_newstart',
      text: '새출발기금 신청 기한(12월 31일) 전 상담·서류 준비',
      type: '신청',
      stages: ['crisis', 'close'],
      policyIds: ['newstart']
    },
    {
      id: 'm11_yellow_add',
      text: '노란우산 추가납입으로 올해 소득공제 한도 채우기(12월 납입분까지)',
      type: '점검',
      stages: ['run'],
      policyIds: ['yellow_umbrella']
    }
  ];

  CHECKLISTS[12] = [
    {
      id: 'm12_close_vat',
      text: '폐업하면 폐업일이 속한 달 말일부터 25일 안에 부가세 확정신고 — 남은 재고·설비도 간주공급',
      type: '서류',
      stages: ['close'],
      policyIds: []
    },
    {
      id: 'm12_pre',
      text: '사업자등록 시기 확정 — 등록 전에만 신청할 수 있는 지원을 먼저 끝내기',
      type: '점검',
      stages: ['pre'],
      policyIds: ['startup_support', 'credit_guarantee']
    },
    {
      id: 'm12_voucher',
      text: '경영안정 바우처 신청 마감(12월 31일 18시) — 연매출 1억 400만 원 미만',
      type: '신청',
      stages: ['run', 'crisis'],
      policyIds: ['voucher']
    },
    {
      id: 'm12_withholding_half',
      text: '원천세 반기별 납부 신청(다음 해 상반기분) — 12월 31일',
      type: '신청',
      stages: ['run'],
      policyIds: []
    },
    {
      id: 'm12_next_year_docs',
      text: '내년 정책자금 접수(2026년은 1/5·1/12, 2027년 일정은 공고 확인) 대비 서류 발급·사업계획서 준비',
      type: '서류',
      stages: ['run', 'crisis'],
      policyIds: ['policy_loan_general', 'policy_loan_growth']
    },
    {
      id: 'm12_vat_next',
      text: '부가세 2기 확정신고(1월) 대비 — 12월 매출 마감',
      type: '점검',
      stages: ['run', 'crisis'],
      policyIds: []
    },
    {
      id: 'm12_close_year',
      text: '폐업을 미뤘다면 1월 희망리턴패키지 공고를 달력에 표시',
      type: '점검',
      stages: ['close'],
      policyIds: ['oneshot_close']
    }
  ];

  return { CHECKLISTS: CHECKLISTS };
});
