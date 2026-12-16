/**
 * 늘품아가 — 분기 갱신 내역과 알림 문구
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
      "reviewedAt": "2026-01-05",
      "title": "1분기 (1~3월) — 출산휴가·단축 급여 상한 인상과 10시 출근제 신설",
      "updates": [
        {
          "text": "육아휴직 급여는 2025년 1월부터 1~3개월 250만·4~6개월 200만·7개월~160만 원이고 사후지급금이 폐지돼 휴직 중 전액 지급됩니다. 2026년에도 같은 기준입니다.",
          "policyIds": [
            "parental_leave"
          ]
        },
        {
          "text": "6+6 부모육아휴직제 첫 달 상한도 200만 원에서 250만 원으로 인상됐습니다.",
          "policyIds": [
            "parental_leave"
          ]
        },
        {
          "text": "육아기 10시 출근제가 신설돼 임금 감소 없이 1시간 조정한 중소·중견 사업주에게 월 30만 원이 지원됩니다.",
          "policyIds": [
            "work_reduction"
          ]
        },
        {
          "text": "출산전후휴가 급여 상한이 월 220만 원(90일 660만 원)으로, 배우자 출산휴가 급여는 1,684,210원으로 올랐습니다.",
          "policyIds": [
            "birth_leave"
          ]
        },
        {
          "text": "육아기 근로시간 단축 급여 상한이 최초 10시간 250만 원·나머지 160만 원으로 인상됐습니다.",
          "policyIds": [
            "work_reduction"
          ]
        }
      ],
      "pushes": [
        {
          "target": "맞벌이 부모",
          "title": "10시 출근제, 회사에 물어보세요",
          "body": "임금 삭감 없이 1시간 늦게 출근해 등원을 챙길 수 있어요. 회사가 신청하면 월 30만 원을 받습니다."
        },
        {
          "target": "육아휴직 중",
          "title": "사후지급금 없이 전액 받습니다",
          "body": "2025년 이후 시작한 육아휴직은 복직 후 6개월을 채우지 않아도 급여 전액이 나와요."
        }
      ]
    },
    {
      "quarter": "2026 Q2",
      "label": "2026년 2분기",
      "status": "past",
      "reviewedAt": "2026-04-01",
      "title": "2분기 (4~6월) — 아동수당 9세 확대와 서울 자녀 수 차등",
      "updates": [
        {
          "text": "아동수당이 만 8세 미만에서 만 9세 미만으로 확대되고, 1~3월분이 4월 24일에 소급 지급됐습니다.",
          "policyIds": [
            "child_allowance"
          ]
        },
        {
          "text": "비수도권 5천 원, 인구감소지역 1~2만 원의 지역 추가지급이 처음 반영됐습니다.",
          "policyIds": [
            "child_allowance"
          ]
        },
        {
          "text": "서울형 산후조리경비·임산부 교통비가 3월 30일부터 자녀 수 차등(산후조리 100·120·150만, 교통비 70·80·100만)으로 바뀌었습니다.",
          "policyIds": [
            "seoul_preg_postpartum"
          ]
        },
        {
          "text": "산모·신생아 건강관리 2026년 지침이 적용돼 단축·표준·연장 기간과 본인부담금이 조정됐습니다.",
          "policyIds": [
            "postpartum_care"
          ]
        }
      ],
      "pushes": [
        {
          "target": "만 8세 자녀",
          "title": "아동수당 9세까지 늘었어요",
          "body": "생일이 지나 끊겼던 아동수당을 다시 신청할 수 있어요. 4월에 1~3월분이 소급 지급됩니다."
        },
        {
          "target": "둘째 이상 출산 가구",
          "title": "둘째 이상 출산, 지자체 지원을 확인하세요",
          "body": "서울은 산후조리경비가 둘째 120만·셋째 150만 원으로 올랐어요. 다른 지역도 시·군·구별 산후조리·출산 지원이 있으니 거주지 보건소에서 확인하세요."
        }
      ]
    },
    {
      "quarter": "2026 Q3",
      "label": "2026년 3분기",
      "status": "past",
      "reviewedAt": "2026-07-01",
      "title": "3분기 (7~9월) — 서울 거주 요건과 기저귀 기준 완화",
      "updates": [
        {
          "text": "서울 교통비·산후조리경비는 7월 1일 신청분부터 신청일 기준 서울 90일 거주 요건이 붙고, 산후조리경비는 서울 안에서만 사용합니다.",
          "policyIds": [
            "seoul_preg_postpartum"
          ]
        },
        {
          "text": "저소득층 기저귀·조제분유의 장애인·다자녀 가구 소득 기준이 기준중위소득 80%에서 100% 이하로 완화됐습니다.",
          "policyIds": [
            "diaper_formula"
          ]
        },
        {
          "text": "다자녀 고속도로 통행료 할인이 7월 28일 3자녀 20%, 8월 22일 2자녀 10%로 시작됐습니다(2029년 8월까지).",
          "policyIds": [
            "multi_child"
          ]
        },
        {
          "text": "배우자 출산휴가가 9월 18일부터 \"배우자 출산전후휴가\"로 이름이 바뀌고 출산 전에도 쓸 수 있게 됐습니다.",
          "policyIds": [
            "birth_leave"
          ]
        }
      ],
      "pushes": [
        {
          "target": "서울 거주 출산 가구",
          "title": "서울 사업은 거주 요건을 확인하세요",
          "body": "서울 교통비·산후조리경비는 7월 1일 신청분부터 신청일 기준 서울 90일 거주 요건이 붙어요. 다른 지역은 거주지 시·군·구 기준을 확인하세요."
        },
        {
          "target": "다자녀 가구",
          "title": "주말 고속도로 10~20% 할인",
          "body": "하이패스에 다자녀 차량을 등록하면 주말·공휴일 통행료가 깎여요. 세대당 1대입니다."
        }
      ]
    },
    {
      "quarter": "2026 Q4",
      "label": "2026년 4분기",
      "status": "current",
      "reviewedAt": "2026-12-15",
      "title": "4분기 (10~12월) — 난임휴가 4일 유급과 2027년 예고",
      "updates": [
        {
          "text": "난임치료휴가가 11월 27일부터 연 6일·최초 4일 유급으로 늘고, 급여 상한도 4일분 336,840원으로 올랐습니다.",
          "policyIds": [
            "preg_work"
          ]
        },
        {
          "text": "배우자 출산전후휴가 20일을 3회까지 나눠 쓸 수 있고, 출산예정일 50일 전부터 사용할 수 있습니다.",
          "policyIds": [
            "birth_leave"
          ]
        },
        {
          "text": "산모·신생아 건강관리의 기준중위소득 150% 초과 예외지원(라형)은 2026년 9월 30일 접수분까지만 운영됐습니다.",
          "policyIds": [
            "postpartum_care"
          ]
        },
        {
          "text": "2026년 아동수당 지역 추가지급이 정착했습니다. 수도권 10만·비수도권 10.5만·인구감소 우대 11만·특별 12만 원입니다.",
          "policyIds": [
            "child_allowance"
          ]
        },
        {
          "text": "2027년 1월부터 최저임금이 오르고, 아동수당 대상은 만 10세 미만으로 한 살 더 늘어납니다(2027년 기준).",
          "policyIds": [
            "child_allowance"
          ]
        }
      ],
      "pushes": [
        {
          "target": "난임 치료 중",
          "title": "난임휴가 유급 4일로 늘었어요",
          "body": "11월 27일부터 연 6일 중 최초 4일이 유급이에요. 회사에 신청서를 내고 급여도 챙기세요."
        },
        {
          "target": "12월 출산",
          "title": "올해 안에 신청하세요",
          "body": "부모급여·아동수당은 출생 60일 안에 신청해야 소급됩니다. 산후조리경비(서울 180일)처럼 지역별 지원 기한도 함께 확인하세요."
        },
        {
          "target": "내년 입학",
          "title": "3월 입소·입학 서류 미리",
          "body": "보육료·유아학비는 신청일부터 적용돼요. 1월에 신청해야 3월부터 빠짐없이 받습니다."
        }
      ]
    },
    {
      "quarter": "2027 Q1",
      "label": "2027년 1분기",
      "status": "next",
      "reviewedAt": null,
      "title": "1분기 (1~3월) — 다음 검수 예정",
      "updates": [
        {
          "text": "2027년 급여 상한·보육료 단가 고시가 나오면 표의 금액을 새 값으로 바꿉니다(1월 고시).",
          "policyIds": [
            "parental_leave",
            "birth_leave",
            "childcare_fee"
          ]
        },
        {
          "text": "아동수당 지급 연령이 만 10세 미만으로 확대되는지 확인해 반영합니다.",
          "policyIds": [
            "child_allowance"
          ]
        },
        {
          "text": "육아기 10시 출근제·단축 급여 지원금 단가가 바뀌는지 확인합니다.",
          "policyIds": [
            "work_reduction"
          ]
        }
      ],
      "pushes": [
        {
          "target": "전체 가입자",
          "title": "2027년 금액으로 새로 검수합니다",
          "body": "1월 고시가 나오면 급여 상한과 보육료 단가를 새 값으로 바꿔 알려드릴게요."
        }
      ]
    }
  ];

  return { QUARTERS: QUARTERS };
});
