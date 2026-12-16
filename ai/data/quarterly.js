/**
 * 늘품아이 — 분기 갱신 내역과 알림 문구
 * 분기마다: 새 분기 항목을 추가하고 status를 'current'로, 지난 분기는 'past'로 바꿉니다.
 * 로딩 방식: 브라우저(file:// 포함)는 window.NEULPUM, Node(테스트)는 module.exports.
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

  var QUARTERS =   [
    {
      "quarter": "2026 Q1",
      "label": "2026년 1분기",
      "status": "past",
      "reviewedAt": "2026-03-15",
      "title": "1분기 — 2026년 한부모 기준 확대·지역별 요금 감면",
      "updates": [
        {
          "text": "한부모 아동양육비 소득기준이 기준중위소득 65%로 확대되고 자녀 1인당 월 23만원이 유지됐습니다(2인 2,729,540원).",
          "policyIds": [
            "single_parent_allowance"
          ]
        },
        {
          "text": "추가아동양육비가 조손·35세 이상 미혼 한부모 5세 이하, 25~34세 청년 한부모 자녀로 확대돼 월 10만원이 지급됩니다.",
          "policyIds": [
            "single_parent_allowance",
            "single_parent_teen"
          ]
        },
        {
          "text": "서울 하수도 요금 2자녀 30% 감면이 3월 납기분부터 시행됐습니다.",
          "policyIds": [
            "multi_utility"
          ]
        },
        {
          "text": "2026학년도 교육급여 교육활동지원비가 초 502,000원·중 699,000원·고 860,000원으로 인상됐습니다.",
          "policyIds": [
            "education_cost"
          ]
        }
      ],
      "pushes": [
        {
          "target": "한부모·조손가구",
          "title": "올해 한부모 아동양육비 기준이 넓어졌어요",
          "body": "기준중위소득 65% 이하(4인 4,221,580원)면 자녀 1인당 월 23만원, 조손·청년 한부모는 월 10만원을 더 받아요."
        },
        {
          "target": "다자녀 가구",
          "title": "지역별 다자녀 요금 감면을 확인하세요",
          "body": "서울은 하수도 요금 2자녀 30% 감면이 3월 납기분부터 시행됐어요. 다른 지역도 시·도·시군구별 상수도·하수도·가스 감면이 있으니 고지서와 지자체 안내를 확인하세요."
        },
        {
          "target": "초·중·고 학부모",
          "title": "3월 교육급여·교육비 신청 기간이에요",
          "body": "교육급여는 중위 50% 이하, 방과후 자유수강권은 80% 이하가 대상이에요. 신청일부터 지원돼요."
        }
      ]
    },
    {
      "quarter": "2026 Q2",
      "label": "2026년 2분기",
      "status": "past",
      "reviewedAt": "2026-06-15",
      "title": "2분기 — 에너지바우처 신청 시작·여름 전기요금 감면 점검",
      "updates": [
        {
          "text": "2026년 에너지바우처 신규 신청이 6월 15일부터 12월 31일까지 진행됩니다(4인 이상 701,300원).",
          "policyIds": [
            "culture_energy"
          ]
        },
        {
          "text": "다자녀 아이돌봄 본인부담 10% 추가지원과 인구감소지역 5% 추가지원이 2026년 기준으로 적용됩니다.",
          "policyIds": [
            "idolbom"
          ]
        },
        {
          "text": "2학기 다자녀 국가장학금 1차 신청이 5월 22일~6월 22일에 진행됐습니다.",
          "policyIds": [
            "multi_scholarship_tax"
          ]
        }
      ],
      "pushes": [
        {
          "target": "기초생활수급 가구",
          "title": "에너지바우처 신청하세요",
          "body": "4인 이상 701,300원, 3인 532,700원이에요. 6월 15일부터 12월 31일까지 동주민센터나 복지로에서 신청할 수 있어요."
        },
        {
          "target": "3자녀 이상 가구",
          "title": "전기요금 30% 감면 등록돼 있나요?",
          "body": "한전ON에서 한 번 등록하면 매달 최대 16,000원이 자동 감면돼요. 여름 냉방비 전에 확인하세요."
        }
      ]
    },
    {
      "quarter": "2026 Q3",
      "label": "2026년 3분기",
      "status": "past",
      "reviewedAt": "2026-09-15",
      "title": "3분기 — KTX·SRT 통합, 양육비 선지급 소득기준 폐지",
      "updates": [
        {
          "text": "2026년 9월 1일부터 SRT가 코레일+로 통합되어 KTX 다자녀 행복 기준(2자녀 30%·3자녀 50%)을 함께 적용합니다.",
          "policyIds": [
            "multi_transit"
          ]
        },
        {
          "text": "양육비 선지급제의 소득기준(중위 150% 이하)이 2026년 10월 29일부터 폐지됩니다.",
          "policyIds": [
            "child_support_advance"
          ]
        },
        {
          "text": "여름방학 아이돌봄 단기서비스와 다문화 자녀 언어발달지원 하반기 모집이 진행됐습니다.",
          "policyIds": [
            "idolbom",
            "multicultural_language"
          ]
        }
      ],
      "pushes": [
        {
          "target": "한부모 양육비 채권자",
          "title": "10월 29일부터 소득 상관없이 양육비 선지급 신청",
          "body": "집행권원이 있고 최근 3개월 양육비를 받지 못했다면 자녀 1인당 월 최대 20만원을 신청할 수 있어요."
        },
        {
          "target": "2자녀 이상 가구",
          "title": "추석 기차표, 다자녀 등록부터 하세요",
          "body": "명절 특별수송기간에는 다자녀 할인이 운영되지 않아요. 평소 코레일+에서 가족 등록·인증을 마쳐 두세요."
        }
      ]
    },
    {
      "quarter": "2026 Q4",
      "label": "2026년 4분기",
      "status": "past",
      "reviewedAt": "2026-12-15",
      "title": "4분기 — 2027학년도 장학금 신청·연말정산·동절기 감면",
      "updates": [
        {
          "text": "2027학년도 1학기 다자녀 국가장학금 신청이 2026년 11월 24일~2027년 1월 7일입니다(셋째 이상 1~8구간 등록금 전액).",
          "policyIds": [
            "multi_scholarship_tax"
          ]
        },
        {
          "text": "2026년 귀속 자녀세액공제는 9세 이상 자녀 기준(2017년생 제외), 1명 25만·2명 55만·3명 95만원입니다.",
          "policyIds": [
            "multi_scholarship_tax"
          ]
        },
        {
          "text": "동절기(12~3월) 도시가스 다자녀 감면 월 18,000원과 지역난방 월 4,000원이 적용됩니다.",
          "policyIds": [
            "multi_utility"
          ]
        },
        {
          "text": "문화누리카드는 12월 31일까지 사용, 에너지바우처 신규 신청은 12월 31일 마감입니다.",
          "policyIds": [
            "culture_energy"
          ]
        },
        {
          "text": "2027년 1월 기준중위소득 고시 전에 한부모·교육급여 자격 변동을 미리 점검하세요.",
          "policyIds": [
            "single_parent_allowance",
            "education_cost"
          ]
        }
      ],
      "pushes": [
        {
          "target": "다자녀 대학생 가구",
          "title": "2027년 1학기 국가장학금 신청 중이에요",
          "body": "1월 7일 18시까지 신청·서류 제출을 마쳐야 해요. 셋째 이상은 1~8구간이면 등록금 전액이에요."
        },
        {
          "target": "직장인·다자녀 가구",
          "title": "연말정산 자녀세액공제 미리 확인하세요",
          "body": "2026년 귀속은 9세 이상 자녀 1명 25만·2명 55만·3명 95만원이에요. 6세 이하 자녀 의료비는 한도 없이 공제돼요."
        },
        {
          "target": "3자녀 이상 가구",
          "title": "겨울 가스비 감면과 문화누리카드 잔액",
          "body": "도시가스 동절기 월 18,000원 감면과 문화누리카드 12월 31일 사용 마감을 확인하세요."
        }
      ]
    },
    {
      "quarter": "2027 Q1",
      "label": "2027년 1분기",
      "status": "next",
      "reviewedAt": null,
      "title": "다음 검수 — 2027년 기준중위소득·교육급여·보육료 고시 반영",
      "updates": [
        {
          "text": "2027년 기준중위소득 고시에 맞춰 한부모 아동양육비·교육급여 소득 기준을 다시 계산합니다.",
          "policyIds": [
            "single_parent_allowance",
            "education_cost"
          ]
        },
        {
          "text": "2027년 보육료·유아학비·가정양육수당 단가와 아동수당 지급 연령(만 10세 미만 확대 여부)을 확인합니다.",
          "policyIds": [
            "childcare_fee",
            "child_allowance"
          ]
        },
        {
          "text": "2027년 다자녀 국가장학금 5구간 개편과 K-패스·고속도로 할인 지속 여부를 확인합니다.",
          "policyIds": [
            "multi_scholarship_tax",
            "multi_transit"
          ]
        },
        {
          "text": "2027년 문화누리카드·에너지바우처 신청 일정을 반영합니다.",
          "policyIds": [
            "culture_energy"
          ]
        }
      ],
      "pushes": [
        {
          "target": "초·중·고 학부모",
          "title": "2027년 교육급여 기준이 바뀝니다",
          "body": "1월 기준중위소득 고시가 나오면 교육급여·방과후 자유수강권 대상을 새 기준으로 다시 정리해 드릴게요."
        },
        {
          "target": "한부모·다문화·다자녀 가구",
          "title": "새해 지원금, 이렇게 바뀌어요",
          "body": "아동수당·보육료·다자녀 장학금 단가와 신청 일정을 분기 검수에서 다시 확인해 알려드려요."
        }
      ]
    }
  ];

  return { QUARTERS: QUARTERS };
});
