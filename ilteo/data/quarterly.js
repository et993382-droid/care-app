/**
 * 늘품 · 일터 — 분기 업데이트 (2026 Q1~2027 Q1 예정)
 *
 * 3개월마다 하는 일
 *  1) 새 분기 항목을 추가하고 이전 분기는 status:'past'로 바꿉니다.
 *  2) updates: 바뀐 수치·기준을 한 줄씩, policyIds로 근거 정책 연결
 *  3) pushes: 근로자에게 보낼 알림 문구 미리보기(앱은 발송하지 않음)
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

  var QUARTERS = [
    {
      quarter: '2026 Q1',
      label: '2026년 1분기',
      status: 'past',
      reviewedAt: '2026-03-15',
      title: '1분기 — 실업급여 상한 68,100원·구직촉진수당 월 60만 원',
      updates: [
        {
          text: '2026.1.1. 이후 이직자부터 실업급여 1일 상한이 66,000원에서 68,100원으로 올랐습니다(기초일액 상한 113,500원). 2019년 이후 첫 상향입니다.',
          policyIds: ['unemployment_benefit']
        },
        {
          text: '최저임금 10,320원에 따라 실업급여 1일 하한은 66,048원이 됐습니다. 상한과의 차이가 2,052원으로 줄어 대부분 근로자가 이 범위에서 지급받습니다.',
          policyIds: ['unemployment_benefit', 'injury_leave']
        },
        {
          text: '국민취업지원제도 구직촉진수당이 월 50만 원에서 60만 원으로 인상됐습니다(6개월 360만 원, 부양가족 1인당 월 10만 원 추가).',
          policyIds: ['kukchwi_1']
        },
        {
          text: '2026년 산재보험 최고보상기준 1일 268,299원, 최저보상기준 1일 82,560원이 고시·시행됐습니다.',
          policyIds: ['injury_leave', 'injury_disability']
        },
        {
          text: '2026년 기준중위소득이 확정돼 긴급복지 소득기준(중위 75%)이 4인 4,871,054원으로 바뀌었습니다.',
          policyIds: ['emergency_welfare']
        }
      ],
      pushes: [
        {
          target: '2026년 이직자',
          title: '올해 퇴직자는 실업급여 상한이 올랐어요',
          body: '1일 66,048~68,100원으로 지급돼요. 퇴직 다음 날부터 12개월 안에 받아야 하니 고용24에서 바로 구직등록 하세요.'
        },
        {
          target: '저소득 구직자',
          title: '구직촉진수당 월 60만 원으로 인상',
          body: '국민취업지원제도 Ⅰ유형은 6개월간 360만 원, 부양가족이 있으면 월 최대 40만 원을 더 받아요.'
        },
        {
          target: '산재 요양 근로자',
          title: '2026년 산재 보상기준이 바뀌었어요',
          body: '휴업급여 상한은 1일 187,809원, 저소득자는 90% 특례로 최저 82,560원까지 보장돼요.'
        }
      ]
    },
    {
      quarter: '2026 Q2',
      label: '2026년 2분기',
      status: 'past',
      reviewedAt: '2026-06-15',
      title: '2분기 — 생활안정자금 확대·간병급여 단액 인상',
      updates: [
        {
          text: '생활안정자금 이차보전 융자가 확대돼 자녀양육비 대상이 18세 미만 자녀로, 혼례비 신청 기한이 혼인신고일부터 3년으로 늘고 노부모부양비·장례비가 신설됐습니다.',
          policyIds: ['living_loan']
        },
        {
          text: '2026년 간병급여 단액이 전문간병인 상시 53,060원·수시 35,370원, 가족·기타간병인 상시 46,250원·수시 30,830원으로 인상됐습니다(고시 제2025-95호).',
          policyIds: ['injury_nursing']
        },
        {
          text: '국민내일배움카드 훈련장려금이 K-디지털 트레이닝 등 특화과정에서 월 최대 20만 원으로 확대됐습니다.',
          policyIds: ['naeil_card']
        },
        {
          text: '2026년 기준중위소득 1인 가구 2,564,238원이 적용돼 긴급복지 1인 생계지원 783,000원, 금융재산 기준 856만 4,000원이 유지됩니다.',
          policyIds: ['emergency_welfare']
        }
      ],
      pushes: [
        {
          target: '재직 중 저소득 근로자',
          title: '생활안정자금 연 1.5%로 빌리세요',
          body: '월평균소득 268만 원 이하면 의료비·혼례비·장례비·자녀양육비를 최대 2,000만 원까지 빌릴 수 있어요.'
        },
        {
          target: '산재 장해인 가족',
          title: '간병급여 단액이 올랐어요',
          body: '전문간병인 상시 1일 53,060원, 가족 간병은 46,250원이에요. 실제 간병받은 날부터 3년 안에 청구하세요.'
        }
      ]
    },
    {
      quarter: '2026 Q3',
      label: '2026년 3분기',
      status: 'past',
      reviewedAt: '2026-09-15',
      title: '3분기 — 임금채권보장법 개정(도산대지급금 확대)',
      updates: [
        {
          text: '2026.8.20.부터 도산대지급금의 임금 지급 범위가 최종 3개월분에서 6개월분으로 2배 확대되고, 상한이 2,100만 원에서 3,150만 원으로 인상됐습니다.',
          policyIds: ['unpaid_guarantee']
        },
        {
          text: '체불청산지원 사업주 융자 한도가 1억 5,000만 원에서 2억 원(근로자 1인당 2,000만 원)으로, 최근 3개월 체불액이 2억 원을 넘으면 담보 제공 시 최대 10억 원 특별융자가 도입됐습니다.',
          policyIds: ['unpaid_guarantee', 'unpaid_loan']
        },
        {
          text: '간이대지급금은 종전과 같이 최종 3개월분 임금 700만 원·퇴직급여 700만 원, 합계 1,000만 원이 유지됩니다.',
          policyIds: ['unpaid_guarantee']
        },
        {
          text: '산재 직장복귀지원금(월 45만~80만 원, 최대 12개월)과 직장적응훈련비·재활운동비 신청 기한이 복귀일부터 3년임을 재확인했습니다.',
          policyIds: ['injury_rehab']
        }
      ],
      pushes: [
        {
          target: '임금체불 피해 근로자',
          title: '회사가 도산했다면 더 많이 받을 수 있어요',
          body: '도산대지급금이 최종 6개월분·최대 3,150만 원으로 늘었어요. 퇴직 다음 날부터 1년 안에 진정하세요.'
        },
        {
          target: '체불 사업장 재직자',
          title: '생계비 융자로 생활비를 먼저 메우세요',
          body: '1개월분 이상 체불되면 최대 1,000만 원을 연 1.5%로 빌릴 수 있어요. 확인서부터 준비하세요.'
        }
      ]
    },
    {
      quarter: '2026 Q4',
      label: '2026년 4분기',
      status: 'current',
      reviewedAt: '2026-12-15',
      title: '4분기 — 2027년 최저임금·연말 이직 주의점 점검',
      updates: [
        {
          text: '실업급여 상한·하한은 신청일이 아니라 이직일 기준입니다. 12월 31일 이전 이직자는 2026년 기준(상한 68,100원), 2027년 1월 1일 이후 이직자는 2027년 기준이 적용됩니다.',
          policyIds: ['unemployment_benefit']
        },
        {
          text: '2027년 최저임금 인상으로 실업급여 하한이 상한을 다시 넘을 수 있어 상한·지급방식 개편이 논의 중입니다. 2027 Q1 검수에서 확정 내용을 반영해야 합니다(확인 필요).',
          policyIds: ['unemployment_benefit', 'injury_leave']
        },
        {
          text: '건강보험 임의계속가입은 2026년 보험료율 7.19%에 50% 경감이 적용됩니다. 12월 퇴직자는 첫 지역보험료 고지서 납부기한을 기준으로 2개월 안에 신청해야 합니다.',
          policyIds: ['nhis_continue']
        },
        {
          text: '긴급복지 생계지원은 3개월 우선 지원 후 심의로 최대 6개월입니다. 연말·연초 위기 가구는 129로 먼저 상담하도록 안내 문구를 보강했습니다.',
          policyIds: ['emergency_welfare']
        },
        {
          text: '국민취업지원제도 Ⅰ유형은 실업급여 수급 중 참여할 수 없고, 수급 종료 후 6개월이 지나야 신청할 수 있다는 점을 카드 주의사항에 명시했습니다.',
          policyIds: ['kukchwi_1', 'kukchwi_2']
        }
      ],
      pushes: [
        {
          target: '12월 이직 예정자',
          title: '연말 퇴직, 실업급여 기준이 달라져요',
          body: '이직일이 12월 31일 이전이면 2026년 상한 68,100원, 1월 1일 이후면 2027년 기준이에요. 이직확인서를 미리 요청하세요.'
        },
        {
          target: '퇴직 2개월 차',
          title: '건강보험 임의계속가입 기한을 확인하세요',
          body: '첫 지역보험료 고지서 납부기한에서 2개월 안에 신청해야 해요. 가족 피부양자 등록이 가능한지도 먼저 확인하세요.'
        },
        {
          target: '산재 요양 근로자',
          title: '휴업급여 청구를 4주마다 챙기세요',
          body: '임금대장·상여금 내역을 함께 내면 평균임금이 낮게 잡히는 일을 줄일 수 있어요.'
        },
        {
          target: '임금체불 피해 근로자',
          title: '진정 1년·소송 2년, 기한이 지나면 못 받아요',
          body: '퇴직 다음 날부터 1년 안에 노동청에 진정해야 대지급금 청구가 가능해요. 한도 초과분은 무료법률구조(132)를 쓰세요.'
        }
      ]
    },
    {
      quarter: '2027 Q1',
      label: '2027년 1분기 (예정)',
      status: 'next',
      reviewedAt: null,
      title: '1분기 — 2027년 실업급여·보험료율·산재 기준 반영',
      updates: [
        {
          text: '2027년 최저임금 10,700원이 적용되면 실업급여 1일 하한도 다시 계산됩니다. 상한·하한과 지급방식 개편 확정치를 2027 Q1 검수에서 반영할 예정입니다.',
          policyIds: ['unemployment_benefit', 'injury_leave']
        },
        {
          text: '2027년 건강보험료율과 임의계속가입 경감 기준이 확정되면 nhis_continue 카드와 12월 퇴직자 안내를 갱신할 예정입니다.',
          policyIds: ['nhis_continue']
        },
        {
          text: '2027년 산재보험 최고·최저보상기준 고시가 나오면 휴업급여·장해급여 금액을 새 기준으로 바꿀 예정입니다.',
          policyIds: ['injury_leave', 'injury_disability', 'injury_nursing']
        },
        {
          text: '2027년 기준중위소득 확정치로 긴급복지 소득·재산 기준과 국민취업지원 Ⅰ유형 기준을 다시 맞출 예정입니다.',
          policyIds: ['emergency_welfare', 'kukchwi_1']
        }
      ],
      pushes: [
        {
          target: '2027년 1월 이직자',
          title: '새해 실업급여 기준으로 바뀌어요',
          body: '이직일이 1월 1일 이후면 2027년 상·하한이 적용돼요. 확정치가 나오면 이 화면에서 바로 알려 드릴게요.'
        }
      ]
    }
  ];

  return { QUARTERS: QUARTERS };
});
