/**
 * 늘품배움 — 월별 체크리스트 (41개)
 * 각 항목: { id, text, type: '신청'|'서류'|'점검'|'업데이트', policyIds: [] }
 * policyIds는 data/policies.js의 id와 일치해야 합니다(테스트로 검증).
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
      { id: 'm1-1', text: '2026년 기준중위소득(4인 649만 4,738원)으로 내 학자금 지원구간이 바뀌었는지 확인', type: '점검', policyIds: ['scholarship1'] },
      { id: 'm1-2', text: '국민내일배움카드 발급·잔액 확인하고 올해 들을 훈련 과정 1~2개 정하기', type: '신청', policyIds: ['naeil_card'] },
      { id: 'm1-3', text: '연말정산 교육비 공제 자료(학원비·대학원비·교재비) 정리해 회사에 제출', type: '서류', policyIds: ['credit_bank'] },
      { id: 'm1-4', text: '거주지 평생학습관 1분기 강좌 접수일 확인 (인기 강좌는 당일 마감, 문해교실은 별도 모집)', type: '신청', policyIds: ['local_lifelong', 'adult_literacy'] }
    ],
    2: [
      { id: 'm2-1', text: '올해 1회 검정고시 원서접수 (2.9.~2.13. 예시) — 사진 2장·최종학력 증명서 준비', type: '서류', policyIds: ['ged'] },
      { id: 'm2-2', text: '국가장학금 1학기 2차 신청 (2.3.~3.17.) — 가구원 동의까지 마치기', type: '신청', policyIds: ['scholarship1'] },
      { id: 'm2-3', text: '평생교육이용권 우리 지역 공고 확인 (대부분 3월 시작, 서울은 3월 중순)', type: '점검', policyIds: ['lifelong_voucher'] },
      { id: 'm2-4', text: '일학습병행 학습기업 모집 공고 확인 (취업과 자격을 함께)', type: '점검', policyIds: ['work_study'] }
    ],
    3: [
      { id: 'm3-1', text: '평생교육이용권 신청 (시·도별 3월 접수, 장애인 이용권은 정부24)', type: '신청', policyIds: ['lifelong_voucher'] },
      { id: 'm3-2', text: '국가근로장학금 학기 배정 확인 — 근로지·시간표 정하기', type: '점검', policyIds: ['work_scholarship'] },
      { id: 'm3-3', text: 'K-디지털 트레이닝·국가기간·전략산업직종훈련 상반기 과정 지원 (고용24에서 직종 확인)', type: '신청', policyIds: ['kdt', 'national_training'] },
      { id: 'm3-4', text: '새일센터 봄 직업교육훈련 접수 (과정마다 2주 안팎)', type: '신청', policyIds: ['saeil'] }
    ],
    4: [
      { id: 'm4-1', text: '검정고시 시험일(4.4. 예시) 준비물·시험장 확인, 과목면제 신청 여부 점검', type: '점검', policyIds: ['ged'] },
      { id: 'm4-2', text: '국가기술자격 원서접수 때 청년 응시료 50%가 자동 적용됐는지 확인', type: '점검', policyIds: ['cert_fee'] },
      { id: 'm4-3', text: '학점은행제 학습자 등록·학점인정 신청 (연 1회 등록비)', type: '신청', policyIds: ['credit_bank'] },
      { id: 'm4-4', text: '디지털배움터 봄 학기 무료 과정 신청 (생성형 AI·스마트폰)', type: '신청', policyIds: ['digital_baeumteo'] }
    ],
    5: [
      { id: 'm5-1', text: '2학기 국가근로장학금 1차 신청 (5.22.~6.22.) — 방학 집중근로도 여기서', type: '신청', policyIds: ['work_scholarship'] },
      { id: 'm5-2', text: '평생교육이용권 2차 접수 일정 확인 (6월 중순~7월 초)', type: '점검', policyIds: ['lifelong_voucher'] },
      { id: 'm5-3', text: '서울런 멘토링 다음 기수 모집 공고 확인 (4개월 단위)', type: '신청', policyIds: ['seoulrun'] }
    ],
    6: [
      { id: 'm6-1', text: '평생교육이용권 2차 신청 (지역별 6월)', type: '신청', policyIds: ['lifelong_voucher'] },
      { id: 'm6-2', text: 'K-디지털 기초역량훈련 여름 과정 수강 신청 (계좌와 별도 50만 원)', type: '신청', policyIds: ['kdc'] },
      { id: 'm6-3', text: '국민내일배움카드 잔액과 하반기 훈련 계획 점검 (5년 유효기간)', type: '점검', policyIds: ['naeil_card'] }
    ],
    7: [
      { id: 'm7-1', text: '2학기 학자금대출 신청 시작 (7.1.) — 등록 마감 8주 전 신청 권장', type: '신청', policyIds: ['icl'] },
      { id: 'm7-2', text: '검정고시 2회 원서접수 (교육청 공고 확인)', type: '서류', policyIds: ['ged'] },
      { id: 'm7-3', text: '서울런 생성형 AI 지원 이용 (고등학생 이상, 2027.2.까지)', type: '점검', policyIds: ['seoulrun'] }
    ],
    8: [
      { id: 'm8-1', text: '2학기 국가장학금 2차 신청 (8.12.~9.9.) — 1차(5.22.~6.22.)를 놓친 재학생', type: '신청', policyIds: ['scholarship1'] },
      { id: 'm8-2', text: '등록금 고지서에서 Ⅰ·Ⅱ유형·다자녀 장학금 감면 내역 대조', type: '점검', policyIds: ['scholarship2', 'multi_child'] },
      { id: 'm8-3', text: '디지털배움터 하반기 과정 신청 (6.8.~12.11. 운영)', type: '신청', policyIds: ['digital_baeumteo'] }
    ],
    9: [
      { id: 'm9-1', text: '국가근로장학금 2학기 근로지 배정·출근표 확인', type: '점검', policyIds: ['work_scholarship'] },
      { id: 'm9-2', text: '평생교육이용권 우수이용자 신청 (9월 중, 지역별)', type: '신청', policyIds: ['lifelong_voucher'] },
      { id: 'm9-3', text: '학점은행제 학점인정 결과 확인하고 부족한 학점 채우기', type: '점검', policyIds: ['credit_bank'] }
    ],
    10: [
      { id: 'm10-1', text: '2학기 학자금대출 추가 신청 (10.21.~10.29.) — 미신청자만', type: '신청', policyIds: ['icl'] },
      { id: 'm10-2', text: '국가기술자격 4회 원서접수 (연 3회 응시료 지원 남은 횟수 확인)', type: '신청', policyIds: ['cert_fee'] },
      { id: 'm10-3', text: '내년 평생교육이용권·평생학습관 강좌 계획 미리 세우기', type: '업데이트', policyIds: ['lifelong_voucher'] }
    ],
    11: [
      { id: 'm11-1', text: '2027학년도 1학기 국가장학금 1차 신청 (11.24.~1.7.)', type: '신청', policyIds: ['scholarship1'] },
      { id: 'm11-2', text: '2학기 학자금대출 신청 마감(11.17.)·실행 마감(11.18.) 전 등록금 납부 확인', type: '점검', policyIds: ['general_loan'] },
      { id: 'm11-3', text: '연말정산 대비 교육비·교재비·자격응시료 영수증 모으기', type: '서류', policyIds: ['cert_fee', 'credit_bank'] }
    ],
    12: [
      { id: 'm12-1', text: '국가장학금 1차 신청 마감(1.7.) 전 가구원 동의(1.14. 마감)까지 완료', type: '신청', policyIds: ['scholarship1'] },
      { id: 'm12-2', text: '올해 안에 평생교육이용권·훈련 크레딧 잔액 모두 사용', type: '점검', policyIds: ['lifelong_voucher', 'kdc'] },
      { id: 'm12-3', text: '국민내일배움카드 유효기간·잔액 확인하고 내년 훈련 계획 정리', type: '점검', policyIds: ['naeil_card'] },
      { id: 'm12-4', text: '분기 검수 제보 정리 — 2027년 1분기 바뀌는 제도 확인', type: '업데이트', policyIds: [] }
    ]
  };

  return { CHECKLISTS: CHECKLISTS };
});
