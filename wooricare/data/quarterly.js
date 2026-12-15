/**
 * 우리가족케어 — 분기 업데이트 (2026 Q1~Q4)
 *
 * 3개월마다 하는 일
 *  1) 새 분기 항목을 추가하고 이전 분기는 status:'past'로 바꿉니다.
 *  2) updates: 바뀐 수치·기준을 한 줄씩, policyIds로 근거 정책 연결
 *  3) pushes: 가구에 보낼 알림 문구 미리보기(앱은 발송하지 않음)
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

  var QUARTERS = [
    {
      quarter: '2026 Q1',
      status: 'past',
      reviewedAt: '2026-03-15',
      title: '1분기 — 2026년 한부모 기준 확대·서울 2자녀 하수도 감면',
      updates: [
        {
          text: '한부모 아동양육비 소득기준이 기준중위소득 65%로 확대되고 자녀 1인당 월 23만원이 유지됐습니다(2인 2,729,540원).',
          policyIds: ['single_parent_allowance']
        },
        {
          text: '추가아동양육비가 조손·35세 이상 미혼 한부모 5세 이하, 25~34세 청년 한부모 자녀로 확대돼 월 10만원이 지급됩니다.',
          policyIds: ['single_parent_allowance', 'single_parent_teen']
        },
        {
          text: '서울 하수도 요금 2자녀 30% 감면이 3월 납기분부터 시행됐습니다.',
          policyIds: ['multi_utility']
        },
        {
          text: '2026학년도 교육급여 교육활동지원비가 초 502,000원·중 699,000원·고 860,000원으로 인상됐습니다.',
          policyIds: ['education_cost']
        }
      ],
      pushes: [
        {
          target: '한부모·조손가구',
          title: '올해 한부모 아동양육비 기준이 넓어졌어요',
          body: '기준중위소득 65% 이하(4인 4,221,580원)면 자녀 1인당 월 23만원, 조손·청년 한부모는 월 10만원을 더 받아요.'
        },
        {
          target: '서울 2자녀 가구',
          title: '서울 하수도 요금 2자녀부터 30% 감면',
          body: '3월 납기분부터 적용돼요. 동주민센터에 고객번호를 알려 신청하면 다음 고지서에 반영됩니다.'
        },
        {
          target: '초·중·고 학부모',
          title: '3월 교육급여·교육비 신청 기간이에요',
          body: '교육급여는 중위 50% 이하, 방과후 자유수강권은 80% 이하가 대상이에요. 신청일부터 지원돼요.'
        }
      ]
    },
    {
      quarter: '2026 Q2',
      status: 'past',
      reviewedAt: '2026-06-15',
      title: '2분기 — 에너지바우처 신청 시작·여름 전기요금 감면 점검',
      updates: [
        {
          text: '2026년 에너지바우처 신규 신청이 6월 15일부터 12월 31일까지 진행됩니다(4인 이상 701,300원).',
          policyIds: ['culture_energy']
        },
        {
          text: '다자녀 아이돌봄 본인부담 10% 추가지원과 인구감소지역 5% 추가지원이 2026년 기준으로 적용됩니다.',
          policyIds: ['idolbom']
        },
        {
          text: '2학기 다자녀 국가장학금 1차 신청이 5월 22일~6월 22일에 진행됐습니다.',
          policyIds: ['multi_scholarship_tax']
        }
      ],
      pushes: [
        {
          target: '기초수급·차상위 가구',
          title: '여름·겨울 에너지바우처 신청하세요',
          body: '4인 이상 701,300원, 3인 532,700원이에요. 6월 15일부터 12월 31일까지 동주민센터나 복지로에서 신청할 수 있어요.'
        },
        {
          target: '3자녀 이상 가구',
          title: '전기요금 30% 감면 등록돼 있나요?',
          body: '한전ON에서 한 번 등록하면 매달 최대 16,000원이 자동 감면돼요. 여름 냉방비 전에 확인하세요.'
        }
      ]
    },
    {
      quarter: '2026 Q3',
      status: 'past',
      reviewedAt: '2026-09-15',
      title: '3분기 — KTX·SRT 통합, 양육비 선지급 소득기준 폐지',
      updates: [
        {
          text: '2026년 9월 1일부터 SRT가 코레일+로 통합되어 KTX 다자녀 행복 기준(2자녀 30%·3자녀 50%)을 함께 적용합니다.',
          policyIds: ['multi_transit']
        },
        {
          text: '양육비 선지급제의 소득기준(중위 150% 이하)이 2026년 10월 29일부터 폐지됩니다.',
          policyIds: ['child_support_advance']
        },
        {
          text: '여름방학 아이돌봄 단기서비스와 다문화 자녀 언어발달지원 하반기 모집이 진행됐습니다.',
          policyIds: ['idolbom', 'multicultural_language']
        }
      ],
      pushes: [
        {
          target: '한부모 양육비 채권자',
          title: '10월 29일부터 소득 상관없이 양육비 선지급 신청',
          body: '집행권원이 있고 최근 3개월 양육비를 받지 못했다면 자녀 1인당 월 최대 20만원을 신청할 수 있어요.'
        },
        {
          target: '2자녀 이상 가구',
          title: '추석 기차표, 다자녀 등록부터 하세요',
          body: '명절 특별수송기간에는 다자녀 할인이 운영되지 않아요. 평소 코레일+에서 가족 등록·인증을 마쳐 두세요.'
        }
      ]
    },
    {
      quarter: '2026 Q4',
      status: 'current',
      reviewedAt: '2026-12-15',
      title: '4분기 — 2027학년도 장학금 신청·연말정산·동절기 감면',
      updates: [
        {
          text: '2027학년도 1학기 다자녀 국가장학금 신청이 2026년 11월 24일~2027년 1월 7일입니다(셋째 이상 1~8구간 등록금 전액).',
          policyIds: ['multi_scholarship_tax']
        },
        {
          text: '2026년 귀속 자녀세액공제는 9세 이상 자녀 기준(2017년생 제외), 1명 25만·2명 55만·3명 95만원입니다.',
          policyIds: ['multi_scholarship_tax']
        },
        {
          text: '동절기(12~3월) 도시가스 다자녀 감면 월 18,000원과 지역난방 월 4,000원이 적용됩니다.',
          policyIds: ['multi_utility']
        },
        {
          text: '문화누리카드는 12월 31일까지 사용, 에너지바우처 신규 신청은 12월 31일 마감입니다.',
          policyIds: ['culture_energy']
        },
        {
          text: '2027년 1월 기준중위소득 고시 전에 한부모·교육급여 자격 변동을 미리 점검하세요.',
          policyIds: ['single_parent_allowance', 'education_cost']
        }
      ],
      pushes: [
        {
          target: '다자녀 대학생 가구',
          title: '2027년 1학기 국가장학금 신청 중이에요',
          body: '1월 7일 18시까지 신청·서류 제출을 마쳐야 해요. 셋째 이상은 1~8구간이면 등록금 전액이에요.'
        },
        {
          target: '직장인·다자녀 가구',
          title: '연말정산 자녀세액공제 미리 확인하세요',
          body: '2026년 귀속은 9세 이상 자녀 1명 25만·2명 55만·3명 95만원이에요. 6세 이하 자녀 의료비는 한도 없이 공제돼요.'
        },
        {
          target: '3자녀 이상 가구',
          title: '겨울 가스비 감면과 문화누리카드 잔액',
          body: '도시가스 동절기 월 18,000원 감면과 문화누리카드 12월 31일 사용 마감을 확인하세요.'
        }
      ]
    }
  ];

  return { QUARTERS: QUARTERS };
});
