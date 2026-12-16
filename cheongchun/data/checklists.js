/**
 * 늘품청춘 — 월별 체크리스트 (48개)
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
      { id: 'c1-1', text: '청년마음건강지원 새해 모집 확인 (서울은 1·3·7·9월)', type: '신청', policyIds: ['youth_mind'] },
      { id: 'c1-2', text: '연말정산 소득공제 자료 챙기기 (청년 주택드림 납입액 40%)', type: '서류', policyIds: ['housing_dream_account'] },
      { id: 'c1-3', text: '중소기업 소득세 감면 신청서 회사에 제출 (취업 다음 달 말일까지)', type: '서류', policyIds: ['sme_tax'] },
      { id: 'c1-4', text: 'K-패스 카드 유효기간·환급 계좌 확인', type: '점검', policyIds: ['kpass'] }
    ],
    2: [
      { id: 'c2-1', text: '청년문화예술패스 1차 신청 시작(2.25.) — 19~20세 해당 여부 확인', type: '신청', policyIds: ['culture_pass'] },
      { id: 'c2-2', text: '전세보증금 반환보증 보증료 지원 신청 (2025.3.31. 이후 가입분)', type: '신청', policyIds: ['deposit_fee'] },
      { id: 'c2-3', text: '청년마음건강 심리검사 예약하고 상담 일정 잡기', type: '점검', policyIds: ['youth_mind'] },
      { id: 'c2-4', text: '3월 청년월세 신청 대비 서류(임대차계약서·월세 이체내역) 준비', type: '서류', policyIds: ['youth_rent'] }
    ],
    3: [
      { id: 'c3-1', text: '서울 청년수당 1차 신청 (3.6.~3.13., 2만 명)', type: '신청', policyIds: ['seoul_allowance'] },
      { id: 'c3-2', text: '청년월세 지원 접수 시작(3.30.) — 복지로에서 신청', type: '신청', policyIds: ['youth_rent'] },
      { id: 'c3-3', text: '예비창업패키지 접수 (3.6.~3.24.) — 사업계획서 마무리', type: '신청', policyIds: ['startup_package'] },
      { id: 'c3-4', text: 'LH 청년 매입임대 1분기 공고 확인 (3월 공급)', type: '점검', policyIds: ['youth_rental_house'] }
    ],
    4: [
      { id: 'c4-1', text: '청년월세 신청 완료하고 접수번호 저장 (5.29. 마감)', type: '신청', policyIds: ['youth_rent'] },
      { id: 'c4-2', text: '국민취업지원제도 신청·상담 (Ⅰ유형 구직촉진수당 월 60만 원)', type: '신청', policyIds: ['kua_1'] },
      { id: 'c4-3', text: 'K-패스 출퇴근 시차 환급(4.1.~12월) 적용 여부 확인', type: '점검', policyIds: ['kpass'] },
      { id: 'c4-4', text: '전세자금대출 금리·만기 확인하고 갈아타기 검토', type: '점검', policyIds: ['jeonse_loan'] }
    ],
    5: [
      { id: 'c5-1', text: '청년내일저축계좌 신청 (5.4.~5.20.) — 소득·재산 서류 준비', type: '신청', policyIds: ['youth_tomorrow_account'] },
      { id: 'c5-2', text: '서울 청년수당 2차 신청 (5.27.~5.29., 6천 명)', type: '신청', policyIds: ['seoul_allowance'] },
      { id: 'c5-3', text: '청년월세 신청 마감(5.29.) 전 원가구 서류까지 제출', type: '서류', policyIds: ['youth_rent'] },
      { id: 'c5-4', text: '국민취업지원 취업활동계획 이행보고서 제출 (수당 지급 요건)', type: '점검', policyIds: ['kua_1'] }
    ],
    6: [
      { id: 'c6-1', text: '희망두배 청년통장 신청 (6.8.~6.19., 1만 명)', type: '신청', policyIds: ['hope_account'] },
      { id: 'c6-2', text: '청년문화예술패스 1차 신청 마감(6.30.) 확인', type: '점검', policyIds: ['culture_pass'] },
      { id: 'c6-3', text: '청년미래적금 모집 일정 확인 (반기별, 2차 10월)', type: '점검', policyIds: ['youth_future_saving'] },
      { id: 'c6-4', text: '중소기업 재직이라면 청년미래적금 우대형(12%) 대상인지 확인', type: '점검', policyIds: ['youth_future_saving'] }
    ],
    7: [
      { id: 'c7-1', text: '하반기 미래내일 일경험 프로그램 신청 (5~11월 모집)', type: '신청', policyIds: ['work_experience'] },
      { id: 'c7-2', text: '청년마음건강지원 3차 모집 확인 (서울 7월)', type: '신청', policyIds: ['youth_mind'] },
      { id: 'c7-3', text: '전세보증금 반환보증 갱신·보증료 지원 재신청 가능 여부 확인', type: '점검', policyIds: ['deposit_fee'] },
      { id: 'c7-4', text: 'LH 청년 매입임대 3분기 공고 확인 (9월 공급)', type: '점검', policyIds: ['youth_rental_house'] }
    ],
    8: [
      { id: 'c8-1', text: '청년문화예술패스 추가 발급(8.10.) — 미발급자만', type: '신청', policyIds: ['culture_pass'] },
      { id: 'c8-2', text: '청년도약계좌 만기·중도해지 조건 확인하고 갈아타기 검토', type: '점검', policyIds: ['youth_future_saving'] },
      { id: 'c8-3', text: '청년 주택드림 청약통장 2년 유지·우대금리 요건 점검', type: '점검', policyIds: ['housing_dream_account'] },
      { id: 'c8-4', text: '주거급여 분리지급 대상 여부 확인 (부모가 주거급여 수급 중)', type: '점검', policyIds: ['housing_benefit_split'] }
    ],
    9: [
      { id: 'c9-1', text: '청년미래적금 2차 모집(10.7.~10.16.) 준비 — 소득·가구 서류', type: '서류', policyIds: ['youth_future_saving'] },
      { id: 'c9-2', text: '청년마음건강지원 4차 모집 확인 (서울 9월)', type: '신청', policyIds: ['youth_mind'] },
      { id: 'c9-3', text: 'K-패스 시차 환급(12월까지 연장) 적용 시간대·이용 내역 확인', type: '점검', policyIds: ['kpass'] },
      { id: 'c9-4', text: '비수도권 취업자라면 청년일자리도약장려금 근속 인센티브 신청 확인', type: '점검', policyIds: ['youth_hiring_incentive'] }
    ],
    10: [
      { id: 'c10-1', text: '청년미래적금 2차 신청 (10.7.~10.16.)', type: '신청', policyIds: ['youth_future_saving'] },
      { id: 'c10-2', text: '국민취업지원 Ⅱ유형 참여수당·훈련수당 신청 여부 확인', type: '신청', policyIds: ['kua_2'] },
      { id: 'c10-3', text: '2027년 예비창업패키지 공고 대비 사업계획서 초안 작성', type: '서류', policyIds: ['startup_package'] },
      { id: 'c10-4', text: '청년 전세임대 1순위 접수 일정 확인', type: '점검', policyIds: ['youth_jeonse_rental'] }
    ],
    11: [
      { id: 'c11-1', text: '청년미래적금 계좌 개설 (11.16.~11.27.)', type: '신청', policyIds: ['youth_future_saving'] },
      { id: 'c11-2', text: '청년문화예술패스 마지막 발급(11.23.) — 잔액 확인', type: '신청', policyIds: ['culture_pass'] },
      { id: 'c11-3', text: '청년 주택드림 청약통장 소득요건 완화(11.30.부터 연 7,000만 원) 확인', type: '점검', policyIds: ['housing_dream_account'] },
      { id: 'c11-4', text: '연말정산 대비 청약 납입·보증료·월세 영수증 모으기', type: '서류', policyIds: ['housing_dream_account', 'deposit_fee'] }
    ],
    12: [
      { id: 'c12-1', text: '청년문화예술패스 잔액 사용 마감(12.31.) — 공연·도서 예매', type: '점검', policyIds: ['culture_pass'] },
      { id: 'c12-2', text: '청년 전세임대 1순위 접수 마감(12.31. 18시) 확인', type: '신청', policyIds: ['youth_jeonse_rental'] },
      { id: 'c12-3', text: '중소기업 취업 청년 소득세 감면 신청 (2026.12.31. 취업분까지)', type: '신청', policyIds: ['sme_tax'] },
      { id: 'c12-4', text: '내년 청년 사업 예산·모집 일정 정리 (청년수당·월세·적금)', type: '업데이트', policyIds: ['seoul_allowance', 'youth_rent'] }
    ]
  };

  return { CHECKLISTS: CHECKLISTS };
});
