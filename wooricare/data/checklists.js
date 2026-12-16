/**
 * 우리가족케어 — 월별 체크리스트 (2026 Q4 검수)
 *
 * 구조: { 1: [ { id, text, type, policyIds[] } … ] … 12: […] }
 *  - type: '신청' | '갱신' | '서류' | '확인'
 *  - policyIds: 카드에서 정책 상세로 바로 이동
 *  - 3개월 갱신 때: 분기별 공고·신청 일정이 바뀌면 해당 월 항목만 고칩니다.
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

  var CHECKLISTS = {
    1: [
      {
        id: 'm1-1',
        text: '새해 기준중위소득으로 아동양육비·교육급여 자격이 바뀌었는지 확인하기',
        type: '확인',
        policyIds: ['single_parent_allowance', 'education_cost']
      },
      {
        id: 'm1-2',
        text: '한부모가족증명서를 새로 발급해 두기 (주거·교육비 신청에 사용)',
        type: '서류',
        policyIds: ['single_parent_housing', 'education_cost']
      },
      {
        id: 'm1-3',
        text: '도시가스 다자녀 감면 자격 확인서 갱신 제출하기',
        type: '갱신',
        policyIds: ['multi_utility']
      }
    ],
    2: [
      {
        id: 'm2-1',
        text: '문화누리카드 신청·재충전하기 (2월 2일부터, 11월 30일까지)',
        type: '신청',
        policyIds: ['culture_energy']
      },
      {
        id: 'm2-2',
        text: '다문화가족 자녀 방문학습·언어발달지원 상반기 모집 신청하기',
        type: '신청',
        policyIds: ['multicultural_child_edu', 'multicultural_language']
      },
      {
        id: 'm2-3',
        text: '3월 신학기 전 교육급여·교육비 신청 서류 준비하기',
        type: '서류',
        policyIds: ['education_cost']
      }
    ],
    3: [
      {
        id: 'm3-1',
        text: '교육급여·교육비 집중 신청 기간(3월 초~중순)에 신청하기',
        type: '신청',
        policyIds: ['education_cost']
      },
      {
        id: 'm3-2',
        text: '초1 입학준비금·방과후 자유수강권 지급 여부 학교에 확인하기',
        type: '확인',
        policyIds: ['education_cost']
      },
      {
        id: 'm3-3',
        text: '서울 하수도 2자녀 감면이 3월 납기분부터 적용됐는지 고지서 확인하기',
        type: '확인',
        policyIds: ['multi_utility']
      }
    ],
    4: [
      {
        id: 'm4-1',
        text: '자동차 구입 계획이 있으면 등록 전 다자녀 취득세 감면 한도 확인하기',
        type: '확인',
        policyIds: ['multi_car_tax']
      },
      {
        id: 'm4-2',
        text: '코레일 다자녀 행복 가족 등록·인증 완료하기',
        type: '신청',
        policyIds: ['multi_transit']
      },
      {
        id: 'm4-3',
        text: 'K-패스 카드 발급·등록하고 2자녀·3자녀 환급 유형 선택하기',
        type: '신청',
        policyIds: ['multi_transit']
      }
    ],
    5: [
      {
        id: 'm5-1',
        text: '2학기 다자녀 국가장학금 신청 기간 확인하기 (1차 5월 말~6월)',
        type: '신청',
        policyIds: ['multi_scholarship_tax']
      },
      {
        id: 'm5-2',
        text: '아이돌봄서비스 여름방학 정기 신청·아이돌봄사 매칭 확인하기',
        type: '신청',
        policyIds: ['idolbom']
      },
      {
        id: 'm5-3',
        text: '다문화가족 이중언어 환경조성·부모교육 프로그램 신청하기',
        type: '신청',
        policyIds: ['multicultural_translate', 'multicultural_visit_edu']
      }
    ],
    6: [
      {
        id: 'm6-1',
        text: '여름 냉방비 전 3자녀 전기요금 감면이 적용 중인지 한전ON에서 확인하기',
        type: '확인',
        policyIds: ['multi_utility']
      },
      {
        id: 'm6-2',
        text: '에너지바우처 신규 신청 기간 시작(6월 15일) 확인하기',
        type: '신청',
        policyIds: ['culture_energy']
      },
      {
        id: 'm6-3',
        text: '만 12세 이하 다문화 자녀 언어발달지원 평가 신청하기',
        type: '신청',
        policyIds: ['multicultural_language']
      }
    ],
    7: [
      {
        id: 'm7-1',
        text: '주말·공휴일 고속도로 통행료 감면(2자녀 10%·3자녀 이상 20%) 하이패스 등록 확인하기',
        type: '확인',
        policyIds: ['multi_transit']
      },
      {
        id: 'm7-2',
        text: '여름방학 아이돌봄 단기 서비스 신청하기',
        type: '신청',
        policyIds: ['idolbom']
      },
      {
        id: 'm7-3',
        text: '양육비 선지급 신청 요건(집행권원·최근 3개월 미지급) 점검하기',
        type: '확인',
        policyIds: ['child_support_advance']
      }
    ],
    8: [
      {
        id: 'm8-1',
        text: '2학기 개학 전 다문화 자녀 교육활동비·방문학습 신청 상태 확인하기',
        type: '확인',
        policyIds: ['multicultural_child_edu']
      },
      {
        id: 'm8-2',
        text: '큰아이 만 18세·25세 도래로 다자녀·KTX 기준이 바뀌는지 점검하기',
        type: '확인',
        policyIds: ['multi_car_tax', 'multi_transit']
      },
      {
        id: 'm8-3',
        text: '2학기 국가장학금 2차 신청 기간(8월 중순~9월 초) 확인하기',
        type: '신청',
        policyIds: ['multi_scholarship_tax']
      }
    ],
    9: [
      {
        id: 'm9-1',
        text: '추석 연휴 KTX 다자녀 할인은 특별수송기간에 운영되지 않는지 확인하기',
        type: '확인',
        policyIds: ['multi_transit']
      },
      {
        id: 'm9-2',
        text: '가을 이사 예정이면 전세임대·버팀목 대출 서류 미리 준비하기',
        type: '서류',
        policyIds: ['single_parent_housing']
      },
      {
        id: 'm9-3',
        text: '사회통합프로그램 4단계·귀화용 평가 일정 확인하기',
        type: '확인',
        policyIds: ['multicultural_nationality']
      }
    ],
    10: [
      {
        id: 'm10-1',
        text: '겨울 난방비 전 도시가스 다자녀 감면(동절기 1.8만원) 신청 상태 확인하기',
        type: '확인',
        policyIds: ['multi_utility']
      },
      {
        id: 'm10-2',
        text: '청소년한부모 만 25세 도래 시 일반 한부모 전환 서류 준비하기',
        type: '서류',
        policyIds: ['single_parent_teen', 'single_parent_allowance']
      },
      {
        id: 'm10-3',
        text: '에너지바우처 동절기 사용(10월~2027년 5월) 시작 확인하기',
        type: '확인',
        policyIds: ['culture_energy']
      }
    ],
    11: [
      {
        id: 'm11-1',
        text: '다음 학년도 1학기 다자녀 국가장학금 신청하기 (11월 24일~1월 7일)',
        type: '신청',
        policyIds: ['multi_scholarship_tax']
      },
      {
        id: 'm11-2',
        text: '연말정산 자녀세액공제(9세 이상 1명 25만·2명 55만·3명 95만) 확인하기',
        type: '확인',
        policyIds: ['multi_scholarship_tax']
      },
      {
        id: 'm11-3',
        text: '문화누리카드 잔액을 12월 31일 전에 사용하기',
        type: '확인',
        policyIds: ['culture_energy']
      }
    ],
    12: [
      {
        id: 'm12-1',
        text: '내년 소득·재산 변동을 미리 정리해 1월 자격 재판정 대비하기',
        type: '서류',
        policyIds: ['single_parent_allowance', 'education_cost']
      },
      {
        id: 'm12-2',
        text: '한부모가족증명서·다자녀 가족관계증명서를 새로 떼어 두기',
        type: '서류',
        policyIds: ['single_parent_housing', 'multi_car_tax']
      },
      {
        id: 'm12-3',
        text: '에너지바우처 신청 마감(12월 31일) 전에 신청했는지 확인하기',
        type: '확인',
        policyIds: ['culture_energy']
      }
    ]
  };

  return { CHECKLISTS: CHECKLISTS };
});
