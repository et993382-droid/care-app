/**
 * 늘품 · 사장님 — 분기 갱신 기록
 * 3개월마다 이 배열 끝에 새 분기를 더하고, 직전 분기의 status를 'past'로 바꿉니다.
 * status: 'past' | 'current'(정확히 1개) | 'next'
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

  var QUARTERS =   [
    {
      "quarter": "2026 Q1",
      "label": "2026년 1분기",
      "status": "past",
      "reviewedAt": "2026-03-16",
      "title": "새해 공고가 몰리는 분기 — 정책자금·희망리턴패키지 접수",
      "updates": [
        {
          "text": "2026년 소상공인 정책자금 3조 6,820억 원 규모 공고(대리대출 1/5, 직접대출 1/12 접수 개시).",
          "policyIds": [
            "policy_loan_general"
          ]
        },
        {
          "text": "희망리턴패키지 원스톱폐업지원 접수 시작 — 점포철거비 최대 400만 원에서 600만 원으로 상향.",
          "policyIds": [
            "oneshot_close"
          ]
        },
        {
          "text": "소상공인 경영안정 바우처(25만 원) 신청 개시 — 연매출 1억 400만 원 미만.",
          "policyIds": [
            "voucher"
          ]
        }
      ],
      "pushes": [
        {
          "target": "영업중 · 연매출 1억 원 이하",
          "title": "25만 원 바우처, 2월 9일부터 접수",
          "body": "전기·가스·4대 보험료에 쓰는 카드형 바우처입니다. 신청은 소상공인24에서 5분이면 끝납니다."
        }
      ]
    },
    {
      "quarter": "2026 Q2",
      "label": "2026년 2분기",
      "status": "past",
      "reviewedAt": "2026-06-15",
      "title": "5월 신고 철 — 종합소득세·장려금·노란우산",
      "updates": [
        {
          "text": "근로·자녀장려금 정기신청 5월 1일~6월 1일. 사업소득자는 반기신청이 없어 이때가 유일한 창구.",
          "policyIds": [
            "eitc"
          ]
        },
        {
          "text": "2025년 귀속 종합소득세 신고 기한이 5월 31일(일요일)에서 6월 1일로 조정.",
          "policyIds": []
        },
        {
          "text": "노란우산공제 소득공제 한도 4구간(600·500·400·200만 원) 적용 확인.",
          "policyIds": [
            "yellow_umbrella"
          ]
        }
      ],
      "pushes": [
        {
          "target": "사업소득 있는 모든 사장님",
          "title": "5월은 장려금 신청의 달",
          "body": "6월 2일 이후에 신청하면 95%만 받습니다. 홈택스에서 5분이면 끝납니다."
        }
      ]
    },
    {
      "quarter": "2026 Q3",
      "label": "2026년 3분기",
      "status": "past",
      "reviewedAt": "2026-09-15",
      "title": "여름 비수기 — 매출 감소 자금과 스마트상점 2차",
      "updates": [
        {
          "text": "스마트상점 2차 모집 8월 26일~9월 30일 — 추가지원 전용, 보편·일반 ↔ 배리어프리 교차 지원은 종료.",
          "policyIds": [
            "digital_store"
          ]
        },
        {
          "text": "찾아가는 1:1 경영컨설팅 7월 1일 개시 — 1,100건, 사업비 150만 원의 90% 지원.",
          "policyIds": [
            "consulting"
          ]
        },
        {
          "text": "자영업자 고용보험료 지원 2026년 시행 — 낸 보험료의 50~80%, 최대 5년.",
          "policyIds": [
            "employment_insurance"
          ]
        }
      ],
      "pushes": [
        {
          "target": "경영위기 · 매출 15% 감소",
          "title": "매출이 줄었다면 긴급경영안정자금",
          "body": "부가세 신고 매출로 15% 감소가 확인되면 연 4.12%로 7,000만 원까지 빌릴 수 있습니다."
        }
      ]
    },
    {
      "quarter": "2026 Q4",
      "label": "2026년 4분기",
      "status": "current",
      "reviewedAt": "2026-12-15",
      "title": "연말 마감 — 바우처·새출발기금·내년 접수 준비",
      "updates": [
        {
          "text": "경영안정 바우처 신청 마감이 12월 18일에서 12월 31일 18시로, 사용 기한이 2027년 2월 26일로 연장(12월 14일 수정공고). 집행률 96%로 예산 소진 임박.",
          "policyIds": [
            "voucher"
          ]
        },
        {
          "text": "새출발기금 신청 기한이 2026년 12월 31일까지로 공고돼 있습니다. 신청 다음 날부터 추심이 멈춥니다.",
          "policyIds": [
            "newstart"
          ]
        },
        {
          "text": "2026년 희망리턴패키지 사업정리컨설팅·점포철거비 접수는 10월 21일 마감. 2027년 공고(통상 1월)를 기다려야 합니다.",
          "policyIds": [
            "oneshot_close"
          ]
        },
        {
          "text": "2026년 4분기 정책자금 기준금리 연 4.12%(10월 10일 적용). 일반경영안정 4.72%, 대환 4.50%, 혁신성장 4.52%.",
          "policyIds": [
            "policy_loan_general",
            "refinance",
            "policy_loan_growth"
          ]
        },
        {
          "text": "2022~2025년에 운영된 배달·택배비 지원(최대 30만 원)과 전기요금 특별지원은 종료. 2026년에는 경영안정 바우처가 그 자리를 대신합니다.",
          "policyIds": [
            "voucher"
          ]
        }
      ],
      "pushes": [
        {
          "target": "영업중 · 연매출 1억 400만 원 미만",
          "title": "12월 31일 18시, 바우처 신청 마감",
          "body": "25만 원을 아직 안 받았다면 지금 신청하세요. 사용 기한은 2027년 2월 26일입니다."
        },
        {
          "target": "경영위기 · 연체 3개월",
          "title": "새출발기금, 올해가 신청 기한",
          "body": "원금 최대 80% 감면·추심 중단. 신청은 새출발기금.kr에서 본인 인증만 하면 됩니다."
        },
        {
          "target": "폐업 준비 · 1월 계획",
          "title": "철거비는 폐업 전에 신청해야 합니다",
          "body": "2027년 희망리턴패키지 공고가 나오면 폐업 전에 1차 신청서를 내세요. 자력철거는 지원되지 않습니다."
        }
      ]
    },
    {
      "quarter": "2027 Q1",
      "label": "2027년 1분기",
      "status": "next",
      "reviewedAt": null,
      "title": "다음 검수에서 확인할 것",
      "updates": [
        {
          "text": "2027년 소상공인 정책자금 공고·금리·한도(1월 초 발표 예정).",
          "policyIds": [
            "policy_loan_general"
          ]
        },
        {
          "text": "2027년 희망리턴패키지 예산·철거비 한도(600만 원 유지 여부).",
          "policyIds": [
            "oneshot_close"
          ]
        },
        {
          "text": "경영안정 바우처 2027년 예산 미반영 여부와 대체 고정비 지원.",
          "policyIds": [
            "voucher"
          ]
        },
        {
          "text": "새출발기금 신청 기한 연장·종료 여부.",
          "policyIds": [
            "newstart"
          ]
        },
        {
          "text": "혁신 소상공인 창업지원 다음 회차 공고 일정 확인(2026년 2차는 9월 17일 마감).",
          "policyIds": [
            "startup_support"
          ]
        }
      ],
      "pushes": [
        {
          "target": "전체",
          "title": "1월 초, 새 정책자금 접수 시작 예정",
          "body": "2026년에는 1월 5일에 대리대출 접수가 시작됐습니다. 예산 소진형이라 첫날 마감되는 자금이 있으니 서류를 미리 준비하고, 2027년 일정은 공고에서 확인하세요."
        }
      ]
    }
  ];

  return { QUARTERS: QUARTERS };
});
