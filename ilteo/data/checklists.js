/**
 * 늘품 · 일터 — 월별 체크리스트 (2026 Q4 검수)
 *
 * 구조: { 1: [ { id, text, type, policyIds[] } … ] … 12: […] }
 *  - type: '신청' | '갱신' | '서류' | '확인'
 *  - policyIds: 카드에서 정책 상세로 바로 이동
 *  - 3개월 갱신 때: 고시·공고 일정이 바뀌면 해당 월 항목만 고칩니다.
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
        id: 'm1-1',
        text: '새해 최저임금(10,320원)으로 바뀐 실업급여 하한 66,048원·상한 68,100원 확인하기',
        type: '확인',
        policyIds: ['unemployment_benefit']
      },
      {
        id: 'm1-2',
        text: '1월 1일 이후 이직이면 새 상한이 적용되는지 고용센터에 확인하기',
        type: '확인',
        policyIds: ['unemployment_benefit', 'early_reemployment']
      },
      {
        id: 'm1-3',
        text: '국민취업지원제도 구직촉진수당 월 60만 원 인상분이 반영됐는지 확인하기',
        type: '확인',
        policyIds: ['kukchwi_1']
      },
      {
        id: 'm1-4',
        text: '동절기 연료비 지원(월 15만 원) 마지막 달 신청·정산 확인하기',
        type: '신청',
        policyIds: ['emergency_welfare']
      }
    ],
    2: [
      {
        id: 'm2-1',
        text: '실업인정일을 확인하고 구직활동 증빙(입사지원·면접) 등록하기',
        type: '서류',
        policyIds: ['unemployment_benefit']
      },
      {
        id: 'm2-2',
        text: '국민내일배움카드로 상반기 훈련과정 수강 신청하기(유효기간 5년)',
        type: '신청',
        policyIds: ['naeil_card']
      },
      {
        id: 'm2-3',
        text: '훈련 시작 전 고용24 만족도 조사·출석 요건(80%) 확인하기',
        type: '확인',
        policyIds: ['naeil_card']
      }
    ],
    3: [
      {
        id: 'm3-1',
        text: '분기 검수 배지(2026 Q1)가 최신인지, 바뀐 금액이 있는지 확인하기',
        type: '확인',
        policyIds: ['unemployment_benefit', 'emergency_welfare']
      },
      {
        id: 'm3-2',
        text: '산재 요양 연장이 필요하면 주치의 소견서와 요양기간 연장 신청 준비하기',
        type: '신청',
        policyIds: ['injury_medical', 'injury_leave']
      },
      {
        id: 'm3-3',
        text: '체불임금 진정 기한(퇴직 다음 날부터 1년)이 지나지 않았는지 확인하기',
        type: '확인',
        policyIds: ['unpaid_guarantee']
      }
    ],
    4: [
      {
        id: 'm4-1',
        text: '건강보험 지역보험료 고지서를 확인하고 임의계속가입 기한(납부기한+2개월) 계산하기',
        type: '신청',
        policyIds: ['nhis_continue']
      },
      {
        id: 'm4-2',
        text: '국민연금 실업크레딧 본인부담 25%를 납부했는지 확인하기',
        type: '확인',
        policyIds: ['pension_credit']
      },
      {
        id: 'm4-3',
        text: '임금체불 생계비 융자(최대 1,000만 원) 신청 서류 준비하기',
        type: '서류',
        policyIds: ['unpaid_loan']
      }
    ],
    5: [
      {
        id: 'm5-1',
        text: '국민취업지원제도 Ⅰ유형 6개월 지급이 끝나면 연장(최대 1년) 신청 상담하기',
        type: '갱신',
        policyIds: ['kukchwi_1']
      },
      {
        id: 'm5-2',
        text: '취업성공수당 요건(취업 후 6개월 근무 등) 확인하고 청구 시점 잡기',
        type: '확인',
        policyIds: ['kukchwi_2']
      },
      {
        id: 'm5-3',
        text: '재취업 예정이면 조기재취업수당 요건(잔여 1/2·12개월 근무) 계산하기',
        type: '확인',
        policyIds: ['early_reemployment']
      }
    ],
    6: [
      {
        id: 'm6-1',
        text: '하반기 훈련과정 모집 일정 확인하고 140시간 이상 과정 고르기',
        type: '신청',
        policyIds: ['naeil_card']
      },
      {
        id: 'm6-2',
        text: '산재 치유 후 장해등급 판정을 위한 진단서·영상자료 준비하기',
        type: '서류',
        policyIds: ['injury_disability']
      },
      {
        id: 'm6-3',
        text: '생활안정자금 융자(연 1.5%) 한도와 신청 기한 확인하기',
        type: '확인',
        policyIds: ['living_loan']
      }
    ],
    7: [
      {
        id: 'm7-1',
        text: '실업급여 12개월 창의 남은 기간과 잔여 소정급여일수 확인하기',
        type: '확인',
        policyIds: ['unemployment_benefit']
      },
      {
        id: 'm7-2',
        text: '부분 취업을 시작했다면 부분휴업급여(차액 80%) 신청 상담하기',
        type: '신청',
        policyIds: ['injury_leave']
      },
      {
        id: 'm7-3',
        text: '부당해고·징계를 당했다면 3개월 기한 안에 구제신청서 준비하기',
        type: '서류',
        policyIds: ['unfair_dismissal']
      }
    ],
    8: [
      {
        id: 'm8-1',
        text: '2026.8.20. 개정된 도산대지급금(최종 6개월·최대 3,150만 원) 적용 여부 확인하기',
        type: '확인',
        policyIds: ['unpaid_guarantee']
      },
      {
        id: 'm8-2',
        text: '회사가 도산·폐업 상태면 도산등사실인정 신청(퇴직 다음 날부터 1년)하기',
        type: '신청',
        policyIds: ['unpaid_guarantee', 'legal_aid']
      },
      {
        id: 'm8-3',
        text: '긴급복지 생계지원 3개월이 끝나기 전 연장 심의 요청하기',
        type: '갱신',
        policyIds: ['emergency_welfare']
      }
    ],
    9: [
      {
        id: 'm9-1',
        text: '추석 전 체불이 생기면 노동청 진정과 대지급금 청구 시점 확인하기',
        type: '확인',
        policyIds: ['unpaid_guarantee', 'unpaid_loan']
      },
      {
        id: 'm9-2',
        text: '산재 직장복귀를 앞두고 적응훈련·재활운동 지원 신청 여부 확인하기',
        type: '신청',
        policyIds: ['injury_rehab']
      },
      {
        id: 'm9-3',
        text: '훈련 수료 30일 내 고용24 만족도 조사했는지 확인하기',
        type: '확인',
        policyIds: ['naeil_card']
      }
    ],
    10: [
      {
        id: 'm10-1',
        text: '동절기 연료비(월 15만 원)와 주거지원 신청 기간 확인하기',
        type: '신청',
        policyIds: ['emergency_welfare']
      },
      {
        id: 'm10-2',
        text: '4분기 검수에서 2027년 최저임금·실업급여 상한 변경 반영 여부 확인하기',
        type: '확인',
        policyIds: ['unemployment_benefit']
      },
      {
        id: 'm10-3',
        text: '임금채권 소멸시효 3년이 다가오면 내용증명·소송으로 시효 끊기',
        type: '서류',
        policyIds: ['unpaid_guarantee', 'legal_aid']
      }
    ],
    11: [
      {
        id: 'm11-1',
        text: '국민취업지원제도 취업성공수당 청구서와 재직 증빙 제출하기',
        type: '신청',
        policyIds: ['kukchwi_2', 'kukchwi_1']
      },
      {
        id: 'm11-2',
        text: '재취업 12개월이 지났으면 조기재취업수당 청구서 제출하기',
        type: '신청',
        policyIds: ['early_reemployment']
      },
      {
        id: 'm11-3',
        text: '간병이 계속 필요하면 간병급여 청구(3년 시효) 놓치지 않기',
        type: '갱신',
        policyIds: ['injury_nursing']
      }
    ],
    12: [
      {
        id: 'm12-1',
        text: '12월 이직 예정이면 이직확인서 제출을 회사에 미리 요청하기',
        type: '서류',
        policyIds: ['unemployment_benefit']
      },
      {
        id: 'm12-2',
        text: '실업급여·산재급여 비과세 항목 확인하고 연말정산 자료 정리하기',
        type: '확인',
        policyIds: ['unemployment_benefit', 'injury_leave']
      },
      {
        id: 'm12-3',
        text: '12월 31일 이전 이직이면 2026년 상한·2027년 상한 중 무엇이 적용되는지 확인하기',
        type: '확인',
        policyIds: ['unemployment_benefit']
      },
      {
        id: 'm12-4',
        text: '다음 해 기준중위소득 고시로 긴급복지 기준이 바뀌는지 1월에 다시 확인하기',
        type: '확인',
        policyIds: ['emergency_welfare']
      }
    ]
  };

  return { CHECKLISTS: CHECKLISTS };
});
