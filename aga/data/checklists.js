/**
 * 늘품아가 — 월별 체크리스트
 * 각 항목: { id, text, type, policyIds } — policyIds는 data/policies.js의 id와 일치해야 합니다(테스트로 검증).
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

  var CHECKLISTS = {
<<<<<<< Updated upstream:aga/data/checklists.js
    '1': [
      {
        id: 'm01a',
        text: '새해 급여·바우처 금액(육아휴직 250만, 출산휴가 월 220만으로 인상) 확인',
        type: '점검',
        policyIds: ['parental_leave', 'birth_leave']
      },
=======
    1: [
      { id: 'm01a', text: '새해 급여·바우처 금액(육아휴직 250만, 출산휴가 월 220만으로 인상) 확인', type: '점검', policyIds: ['parental_leave', 'birth_leave'] },
>>>>>>> Stashed changes:ibomcare/data/checklists.js
      { id: 'm01b', text: '3월 입소·입학 앞두고 보육료·유아학비 신청서 미리 내기', type: '신청', policyIds: ['childcare_fee'] },
      { id: 'm01c', text: '회사에 육아기 단축·10시 출근제 신청서 제출(개시 30일 전)', type: '신청', policyIds: ['work_reduction'] },
      { id: 'm01d', text: '아동수당 지급 연령·지역 추가지급 금액 확인', type: '점검', policyIds: ['child_allowance'] }
    ],
    '2': [
      { id: 'm02a', text: '신학기 어린이집 입소 확정 후 보육료 자격 전환 확인', type: '갱신', policyIds: ['childcare_fee'] },
      { id: 'm02b', text: '유치원 입학아 유아학비·방과후 과정비 신청', type: '신청', policyIds: ['childcare_fee'] },
      { id: 'm02c', text: '부모급여 0세→1세 금액 변동(100만→50만) 가계 반영', type: '점검', policyIds: ['parent_benefit'] },
      { id: 'm02d', text: '3월 학기 대비 아이돌봄 시간제 예약(2~3주 전)', type: '신청', policyIds: ['idolbom'] }
    ],
    '3': [
      { id: 'm03a', text: '3~5세 누리과정 5만 원 추가지원이 반영됐는지 확인', type: '점검', policyIds: ['childcare_fee'] },
      { id: 'm03b', text: '학기 시작에 맞춰 육아기 단축·10시 출근제 개시', type: '신청', policyIds: ['work_reduction'] },
      { id: 'm03c', text: '임신 확인 즉시 진료비 바우처(100만 원) 신청', type: '신청', policyIds: ['maternity_voucher'] },
      { id: 'm03d', text: '난임 시술 재개 전 지원결정통지서 유효기간(6개월) 확인', type: '점검', policyIds: ['infertility'] }
    ],
    '4': [
      { id: 'm04a', text: '출산예정일 40일 전 — 산모·신생아 건강관리 신청', type: '신청', policyIds: ['postpartum_care'] },
      { id: 'm04b', text: '보건소 임산부 등록하고 엽산제·철분제 수령', type: '점검', policyIds: ['preg_supplement'] },
      { id: 'm04c', text: '고위험 임신 입원 시 분만 후 6개월 청구 기한 달력에 표시', type: '갱신', policyIds: ['high_risk'] },
      { id: 'm04d', text: '서울 거주라면 임산부 교통비(70~100만 원) 신청', type: '신청', policyIds: ['seoul_preg_postpartum'] }
    ],
    '5': [
      { id: 'm05a', text: '가정의 달 — 첫만남이용권 잔액과 사용기한 확인', type: '점검', policyIds: ['first_meeting'] },
      { id: 'm05b', text: '출생 60일 지난 부모급여 신청은 없는지 점검', type: '점검', policyIds: ['parent_benefit'] },
      { id: 'm05c', text: '배우자 출산휴가 3회 분할 일정 회사와 확정', type: '신청', policyIds: ['birth_leave'] },
      { id: 'm05d', text: '난임치료휴가(연 6일·최초 4일 유급) 사용 계획', type: '신청', policyIds: ['preg_work'] }
    ],
    '6': [
      { id: 'm06a', text: '6+6 부모육아휴직제 순서·시기 부부 상의(생후 18개월 내)', type: '신청', policyIds: ['parental_leave'] },
      { id: 'm06b', text: '여름 냉방비 전 다자녀·출산가구 전기요금 30% 할인 신청', type: '신청', policyIds: ['multi_child'] },
      { id: 'm06c', text: '여름방학 아이돌봄 시간 확대 예약', type: '신청', policyIds: ['idolbom'] },
      { id: 'm06d', text: '유치원 방과후 과정 신청·변경', type: '신청', policyIds: ['childcare_fee'] }
    ],
    '7': [
      {
        id: 'm07a',
        text: '서울 90일 거주 요건 시행 — 교통비·산후조리경비 자격 확인',
        type: '점검',
        policyIds: ['seoul_preg_postpartum']
      },
      { id: 'm07b', text: '출산 후 180일 — 서울 산후조리경비 신청 마감 확인', type: '갱신', policyIds: ['seoul_preg_postpartum'] },
      { id: 'm07c', text: '기저귀·조제분유 60일 안에 신청했는지 점검(24개월분)', type: '신청', policyIds: ['diaper_formula'] },
      { id: 'm07d', text: '하반기 지자체 다자녀·출산지원금 공고 확인', type: '점검', policyIds: ['multi_child'] }
    ],
    '8': [
      { id: 'm08a', text: '내년 3월 어린이집 입소 대기 신청·우선순위 서류 준비', type: '신청', policyIds: ['childcare_fee'] },
      { id: 'm08b', text: '육아휴직 종료 후 급여 신청(종료 후 12개월 내)', type: '갱신', policyIds: ['parental_leave'] },
      { id: 'm08c', text: '미숙아·선천성이상아 퇴원 6개월 청구 기한 확인', type: '갱신', policyIds: ['premature'] },
      { id: 'm08d', text: '첫만남이용권 2년 소멸 도래 아동 잔액 사용', type: '점검', policyIds: ['first_meeting'] }
    ],
    '9': [
      { id: 'm09a', text: '영유아 독감 예방접종 일정과 어린이집 결석 규정 확인', type: '연계', policyIds: ['childcare_fee'] },
      { id: 'm09b', text: '산후조리경비 사용기한(출생 후 1년) 남았는지 확인', type: '점검', policyIds: ['seoul_preg_postpartum'] },
      { id: 'm09c', text: '아동수당 9세 미만 확대·지역 추가지급 반영 확인', type: '점검', policyIds: ['child_allowance'] },
      { id: 'm09d', text: '다자녀 가구 자동차 취득세 감면(등록 시 신청)', type: '신청', policyIds: ['multi_child'] }
    ],
    '10': [
      { id: 'm10a', text: '내년 입소·입학 서류(등본·가족관계증명서) 미리 발급', type: '서류', policyIds: ['childcare_fee'] },
      { id: 'm10b', text: '육아휴직 1년 6개월 연장 요건(부모 각 3개월) 충족 확인', type: '점검', policyIds: ['parental_leave'] },
      { id: 'm10c', text: '출산전후휴가 급여 신청 기한(종료 후 12개월) 확인', type: '갱신', policyIds: ['birth_leave'] },
      { id: 'm10d', text: '아이돌봄 소득 유형 재판정 결과 확인', type: '갱신', policyIds: ['idolbom'] }
    ],
    '11': [
      { id: 'm11a', text: '연말정산 자녀세액공제·산후조리원 영수증 정리', type: '서류', policyIds: ['multi_child'] },
      { id: 'm11b', text: '난임치료휴가 유급 4일(11.27 시행) 적용 여부 확인', type: '점검', policyIds: ['preg_work'] },
      { id: 'm11c', text: '생후 24개월 도래 — 부모급여 종료·가정양육수당 전환', type: '갱신', policyIds: ['childcare_fee'] },
      { id: 'm11d', text: '진료비 바우처 잔액과 2년 사용기한 확인', type: '점검', policyIds: ['maternity_voucher'] }
    ],
    '12': [
      {
        id: 'm12a',
        text: '출생 60일 이내 부모급여·아동수당 소급 신청 점검',
        type: '신청',
        policyIds: ['parent_benefit', 'child_allowance']
      },
      { id: 'm12b', text: '내년 아동수당 대상 연령(10세 미만) 확인', type: '점검', policyIds: ['child_allowance'] },
      { id: 'm12c', text: '전기·도시가스 할인 자격 재확인·재신청', type: '갱신', policyIds: ['multi_child'] },
      { id: 'm12d', text: '내년 1월부터 달라지는 급여·바우처 금액 미리 보기', type: '점검', policyIds: ['parent_benefit'] }
    ]
  };

  return { CHECKLISTS: CHECKLISTS };
});
