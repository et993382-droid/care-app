/**
 * 늘품 · 나라 — 월별 체크리스트
 * 1~12월, 달마다 5개 항목. stages에 내 상태 구분(meta.types의 id) 또는 'all'을 적습니다.
 * type: 신청 | 서류 | 점검 | 업데이트
 * policyIds: 로드맵 카드와 연결(없으면 빈 배열).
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
        id: 'm01-01',
        text: '2026년 보훈급여금(보상금 5% 인상분)이 1월 15일에 들어왔는지 확인',
        type: '점검',
        stages: ['merit'],
        policyIds: ['merit_register']
      },
      {
        id: 'm01-02',
        text: '병 봉급 명세서에서 2026년 계급별 금액(병장 150만 원) 확인',
        type: '점검',
        stages: ['serving'],
        policyIds: ['soldier_pay']
      },
      {
        id: 'm01-03',
        text: '올해 입영 예정이면 급여은행 지정 + 나라사랑카드 사전신청',
        type: '신청',
        stages: ['enlist'],
        policyIds: ['pre_enlist', 'nara_card']
      },
      {
        id: 'm01-04',
        text: '장병내일준비적금 납입한도(월 55만·은행별 30만)와 우대조건 점검',
        type: '점검',
        stages: ['serving'],
        policyIds: ['soldier_savings']
      },
      {
        id: 'm01-05',
        text: '국민내일배움카드 발급(5년 유효) — 전역 후 첫 달에 신청',
        type: '신청',
        stages: ['discharged'],
        policyIds: ['veteran_baeum']
      },
      {
        id: 'm01-06',
        text: '입영 예정자는 군종별 복무기간(육 18·해 20·공 21개월) 확인하고 예상 전역일 적어 두기',
        type: '점검',
        stages: ['enlist'],
        policyIds: ['soldier_savings']
      },
      {
        id: 'm01-07',
        text: '전역 6개월이 지나기 전 전직지원금 상담 예약(5년 이상 복무)',
        type: '신청',
        stages: ['discharged'],
        policyIds: ['veteran_job_fund']
      },
      {
        id: 'm01-08',
        text: '보훈병원 진료 감면 대상(본인·배우자·선순위 1인) 확인',
        type: '점검',
        stages: ['merit'],
        policyIds: ['merit_medical']
      }
    ],
    2: [
      {
        id: 'm02-01',
        text: '3월 17일 시행되는 참전유공자 배우자 등록 서류 미리 준비',
        type: '서류',
        stages: ['merit'],
        policyIds: ['merit_allowance']
      },
      {
        id: 'm02-02',
        text: '맞춤형 e북 지원 시작 — 장병e음 가입하고 지원 대상 도서 확인',
        type: '신청',
        stages: ['serving'],
        policyIds: ['soldier_selfdev']
      },
      {
        id: 'm02-03',
        text: '전역 6개월 이내라면 전직지원금 신청(5년 이상 복무자)',
        type: '신청',
        stages: ['discharged'],
        policyIds: ['veteran_job_fund']
      },
      {
        id: 'm02-04',
        text: '장병내일준비적금 가입자격확인서 발급(입영 예정)',
        type: '서류',
        stages: ['enlist'],
        policyIds: ['soldier_savings']
      },
      {
        id: 'm02-05',
        text: '국가유공자 등록 신청서·병적증명서·가족관계증명서 준비',
        type: '서류',
        stages: ['merit'],
        policyIds: ['merit_register']
      },
      {
        id: 'm02-06',
        text: '사회복무요원·대체복무요원은 소집 직후 적금 가입(최대 21개월)',
        type: '신청',
        stages: ['serving'],
        policyIds: ['social_service']
      },
      {
        id: 'm02-07',
        text: '입영 전 학자금대출 이자면제 대상(현역병·사회복무) 여부 확인',
        type: '점검',
        stages: ['enlist'],
        policyIds: ['soldier_costs']
      },
      {
        id: 'm02-08',
        text: '국민내일배움카드로 1학기 훈련과정 알아보기',
        type: '신청',
        stages: ['discharged'],
        policyIds: ['veteran_baeum']
      }
    ],
    3: [
      {
        id: 'm03-01',
        text: '3월 17일부터 사망 참전유공자 배우자 생계지원금(월 15만) 신청',
        type: '신청',
        stages: ['merit'],
        policyIds: ['merit_allowance']
      },
      {
        id: 'm03-02',
        text: '2026년 동원훈련(3월 3일 시작) 소집통지서와 계좌 확인',
        type: '점검',
        stages: ['discharged'],
        policyIds: ['veteran_reserve']
      },
      {
        id: 'm03-03',
        text: '입영 2개월이 지났는데 학자금 이자면제가 안 보이면 재단에 문의',
        type: '점검',
        stages: ['serving'],
        policyIds: ['soldier_costs']
      },
      {
        id: 'm03-04',
        text: '우리 지역 지정 위탁병원 목록 확인(보훈병원 원거리 거주 시)',
        type: '점검',
        stages: ['merit'],
        policyIds: ['merit_medical']
      },
      {
        id: 'm03-05',
        text: '입영 전 준비물(통장·카드·자격확인서) 최종 점검',
        type: '점검',
        stages: ['enlist'],
        policyIds: ['pre_enlist']
      },
      {
        id: 'm03-06',
        text: '나라사랑카드 사전신청(병역판정검사 30일 전부터)과 수령 방법 확인',
        type: '신청',
        stages: ['enlist'],
        policyIds: ['nara_card']
      },
      {
        id: 'm03-07',
        text: '아직 적금에 가입하지 않았다면 지금 가입(만기=전역일)',
        type: '신청',
        stages: ['serving'],
        policyIds: ['soldier_savings']
      },
      {
        id: 'm03-08',
        text: '예비군 1년차 소집통지서와 훈련장 위치 확인',
        type: '점검',
        stages: ['discharged'],
        policyIds: ['veteran_reserve']
      }
    ],
    4: [
      {
        id: 'm04-01',
        text: '부대 교육담당에게 군내 국가기술자격 검정 일정 문의',
        type: '신청',
        stages: ['serving'],
        policyIds: ['soldier_selfdev']
      },
      {
        id: 'm04-02',
        text: '국민내일배움카드로 2분기 훈련과정 신청',
        type: '신청',
        stages: ['discharged'],
        policyIds: ['veteran_baeum']
      },
      {
        id: 'm04-03',
        text: '보훈가족 자녀 수업료 면제·학습보조비 신청(신학기)',
        type: '신청',
        stages: ['merit'],
        policyIds: ['merit_family']
      },
      {
        id: 'm04-04',
        text: '건강보험 급여정지(보험료 면제) 반영 확인',
        type: '점검',
        stages: ['serving'],
        policyIds: ['soldier_costs']
      },
      {
        id: 'm04-05',
        text: '제대군인 사이버교육 신청(매월 10~20일)',
        type: '신청',
        stages: ['discharged'],
        policyIds: ['veteran_duty_job']
      },
      {
        id: 'm04-06',
        text: '입영 예정자는 학자금대출 잔액·다음 상환일 확인(복무 중 이자 면제)',
        type: '점검',
        stages: ['enlist'],
        policyIds: ['soldier_costs']
      },
      {
        id: 'm04-07',
        text: '입영 예정자는 병역판정검사 결과·신체등급 확인',
        type: '점검',
        stages: ['enlist'],
        policyIds: ['pre_enlist']
      },
      {
        id: 'm04-08',
        text: '보훈가족 취업지원대상자 등록(공무원 1차 시험 전)',
        type: '신청',
        stages: ['merit'],
        policyIds: ['merit_family']
      }
    ],
    5: [
      {
        id: 'm05-01',
        text: '통신 3사 군인 요금 할인(월정액 20%) 신청',
        type: '신청',
        stages: ['serving'],
        policyIds: ['nara_card']
      },
      {
        id: 'm05-02',
        text: '보훈병원 건강검진 예약(감면 대상 진료과 확인)',
        type: '신청',
        stages: ['merit'],
        policyIds: ['merit_medical']
      },
      {
        id: 'm05-03',
        text: '병역명문가 요건(3대 직계비속 남성 모두 현역 복무) 확인',
        type: '점검',
        stages: ['discharged'],
        policyIds: ['myeongmun']
      },
      {
        id: 'm05-04',
        text: '입영일이 확정됐다면 적금 만기일(전역일) 계산해 두기',
        type: '점검',
        stages: ['enlist'],
        policyIds: ['soldier_savings']
      },
      {
        id: 'm05-05',
        text: '생활조정수당 신청용 소득·재산 신고서 준비',
        type: '서류',
        stages: ['merit'],
        policyIds: ['merit_register']
      },
      {
        id: 'm05-06',
        text: '적금 가입자격확인서를 은행 앱에 제출해 비대면 가입 준비',
        type: '서류',
        stages: ['enlist'],
        policyIds: ['soldier_savings']
      },
      {
        id: 'm05-07',
        text: '통신요금 자동납부를 나라사랑카드로 바꿔 5% 캐시백',
        type: '신청',
        stages: ['serving'],
        policyIds: ['nara_card']
      },
      {
        id: 'm05-08',
        text: '전직지원금 수급자는 월 1회 구직활동 증빙 제출',
        type: '서류',
        stages: ['discharged'],
        policyIds: ['veteran_job_fund']
      }
    ],
    6: [
      {
        id: 'm06-01',
        text: '호국보훈의 달 지자체 위로금·참전 등록 누락 점검',
        type: '점검',
        stages: ['merit'],
        policyIds: ['merit_allowance']
      },
      {
        id: 'm06-02',
        text: '전역 예정자는 전역증·병적증명서 발급 방법 확인',
        type: '점검',
        stages: ['serving'],
        policyIds: ['soldier_savings']
      },
      {
        id: 'm06-03',
        text: '전직지원금 구직활동 증빙 제출(매월 1회)',
        type: '서류',
        stages: ['discharged'],
        policyIds: ['veteran_job_fund']
      },
      {
        id: 'm06-04',
        text: '2학기 원격강좌 학점취득 수강 신청',
        type: '신청',
        stages: ['serving'],
        policyIds: ['soldier_selfdev']
      },
      {
        id: 'm06-05',
        text: '취업지원대상자 증명서 발급(채용 가점·특별채용 대비)',
        type: '서류',
        stages: ['merit'],
        policyIds: ['merit_family']
      },
      {
        id: 'm06-06',
        text: '입영 예정자는 입영통지서·준비물·입영여비 계좌 확인',
        type: '점검',
        stages: ['enlist'],
        policyIds: ['pre_enlist']
      },
      {
        id: 'm06-08',
        text: '여름 입영 예정자는 입영여비 계좌·준비물 확인',
        type: '점검',
        stages: ['enlist'],
        policyIds: ['pre_enlist']
      },
      {
        id: 'm06-07',
        text: '제대군인 사이버교육 2분기 수강(연 12과목 한도 확인)',
        type: '신청',
        stages: ['discharged'],
        policyIds: ['veteran_duty_job']
      }
    ],
    7: [
      {
        id: 'm07-01',
        text: '하반기 제대군인 위탁교육 과정 목록 확인',
        type: '신청',
        stages: ['discharged'],
        policyIds: ['veteran_edu']
      },
      {
        id: 'm07-02',
        text: '전역 후 예비군 1년차 일정·계좌 안내 확인',
        type: '점검',
        stages: ['serving'],
        policyIds: ['veteran_reserve']
      },
      {
        id: 'm07-03',
        text: '보훈가족 채용 가점 시험 일정 확인(공무원·공공기관)',
        type: '점검',
        stages: ['merit'],
        policyIds: ['merit_family']
      },
      {
        id: 'm07-04',
        text: '2학기 입영 예정자는 나라사랑카드 수령 확인',
        type: '점검',
        stages: ['enlist'],
        policyIds: ['nara_card']
      },
      {
        id: 'm07-05',
        text: '75세 이상이면 위탁병원 감면 대상 여부 확인',
        type: '점검',
        stages: ['merit'],
        policyIds: ['merit_medical']
      },
      {
        id: 'm07-06',
        text: '2학기 입영 예정자는 입영일 확정 후 적금 만기 계산',
        type: '점검',
        stages: ['enlist'],
        policyIds: ['soldier_savings']
      },
      {
        id: 'm07-07',
        text: '하반기 학점취득 원격강좌 등록(학기 6학점)',
        type: '신청',
        stages: ['serving'],
        policyIds: ['soldier_selfdev']
      },
      {
        id: 'm07-08',
        text: '병역명문가 예우 협약 병원·문화시설 확인',
        type: '점검',
        stages: ['discharged'],
        policyIds: ['myeongmun']
      }
    ],
    8: [
      {
        id: 'm08-01',
        text: '적금 납입 내역 조회하고 만기 예상 수령액 확인',
        type: '점검',
        stages: ['serving'],
        policyIds: ['soldier_savings']
      },
      {
        id: 'm08-02',
        text: '제대군인 창업 워크숍·귀농귀촌 체험 신청',
        type: '신청',
        stages: ['discharged'],
        policyIds: ['veteran_edu']
      },
      {
        id: 'm08-03',
        text: '주소·계좌 등 신상변동을 보훈청에 신고',
        type: '신청',
        stages: ['merit'],
        policyIds: ['merit_register']
      },
      {
        id: 'm08-04',
        text: '예비군 훈련 참가비가 들어올 계좌를 정리(휴면·압류 확인)',
        type: '점검',
        stages: ['discharged'],
        policyIds: ['veteran_reserve']
      },
      {
        id: 'm08-05',
        text: '군 복무경험 학점인정 신청(2학기)',
        type: '신청',
        stages: ['serving'],
        policyIds: ['soldier_selfdev']
      },
      {
        id: 'm08-06',
        text: '입영 예정자는 군종별 적금 만기 수령액(육 2,019만·공 2,363만) 비교',
        type: '점검',
        stages: ['enlist'],
        policyIds: ['soldier_savings']
      },
      {
        id: 'm08-08',
        text: '사회복무·대체복무 예정자는 복무기관·보수 안내 확인',
        type: '점검',
        stages: ['enlist'],
        policyIds: ['social_service']
      },
      {
        id: 'm08-07',
        text: '75세 이상이면 위탁병원 감면 대상 여부 확인',
        type: '점검',
        stages: ['merit'],
        policyIds: ['merit_medical']
      }
    ],
    9: [
      {
        id: 'm09-01',
        text: '2학기 국민내일배움카드 훈련과정 신청',
        type: '신청',
        stages: ['discharged'],
        policyIds: ['veteran_baeum']
      },
      {
        id: 'm09-02',
        text: '전역 전 적금 만기해지 서류(전역증) 준비',
        type: '서류',
        stages: ['serving'],
        policyIds: ['soldier_savings']
      },
      {
        id: 'm09-03',
        text: '보훈 대부 한도·이율(주택구입 2.5% 등) 확인',
        type: '점검',
        stages: ['merit'],
        policyIds: ['merit_housing']
      },
      {
        id: 'm09-04',
        text: '자녀 학습보조비 지급 신청',
        type: '신청',
        stages: ['merit'],
        policyIds: ['merit_family']
      },
      {
        id: 'm09-05',
        text: '나라사랑카드 사전신청 기간 확인(병역판정검사 30일 전부터)',
        type: '신청',
        stages: ['enlist'],
        policyIds: ['pre_enlist']
      },
      {
        id: 'm09-06',
        text: '가을 입영 예정자는 급여은행 지정 변경 마감 확인',
        type: '점검',
        stages: ['enlist'],
        policyIds: ['pre_enlist']
      },
      {
        id: 'm09-07',
        text: '전역 예정자는 전역증 발급·적금 만기해지 일정 확인',
        type: '점검',
        stages: ['serving'],
        policyIds: ['soldier_savings']
      },
      {
        id: 'm09-08',
        text: '국민내일배움카드 잔액과 유효기간 확인',
        type: '점검',
        stages: ['discharged'],
        policyIds: ['veteran_baeum']
      }
    ],
    10: [
      {
        id: 'm10-01',
        text: '제대군인 채용행사·구인구직 행사 일정 확인',
        type: '점검',
        stages: ['discharged'],
        policyIds: ['veteran_duty_job']
      },
      {
        id: 'm10-02',
        text: '하반기 군내 자격검정 응시 신청',
        type: '신청',
        stages: ['serving'],
        policyIds: ['soldier_selfdev']
      },
      {
        id: 'm10-03',
        text: '2027년 국가유공자 주택 우선공급 공고 확인',
        type: '점검',
        stages: ['merit'],
        policyIds: ['merit_housing']
      },
      {
        id: 'm10-04',
        text: '국민연금 군복무 크레딧·건보 반영 여부 확인',
        type: '점검',
        stages: ['serving'],
        policyIds: ['soldier_costs']
      },
      {
        id: 'm10-05',
        text: '참전명예수당(월 49만) 입금 확인',
        type: '점검',
        stages: ['merit'],
        policyIds: ['merit_allowance']
      },
      {
        id: 'm10-06',
        text: '겨울 입영 예정자는 나라사랑카드 사전신청·수령 확인',
        type: '신청',
        stages: ['enlist'],
        policyIds: ['nara_card']
      },
      {
        id: 'm10-08',
        text: '겨울 입영 예정자는 나라사랑카드 사전신청',
        type: '신청',
        stages: ['enlist'],
        policyIds: ['nara_card']
      },
      {
        id: 'm10-07',
        text: '전직지원금 수급 종료 후 취업 일시금 신청 여부 확인',
        type: '점검',
        stages: ['discharged'],
        policyIds: ['veteran_job_fund']
      }
    ],
    11: [
      {
        id: 'm11-01',
        text: '연말 보훈급여금 정산, 2027년 인상분 확인',
        type: '점검',
        stages: ['merit'],
        policyIds: ['merit_register']
      },
      {
        id: 'm11-02',
        text: '5년 이상 복무 전역 예정자는 제대군인지원센터 상담 예약',
        type: '신청',
        stages: ['serving'],
        policyIds: ['veteran_job_fund']
      },
      {
        id: 'm11-03',
        text: '겨울 예비군 훈련 소집통지서 확인',
        type: '점검',
        stages: ['discharged'],
        policyIds: ['veteran_reserve']
      },
      {
        id: 'm11-04',
        text: '겨울 입영 예정자는 통장·카드·자격확인서 최종 정리',
        type: '서류',
        stages: ['enlist'],
        policyIds: ['pre_enlist']
      },
      {
        id: 'm11-05',
        text: '병역명문가 예우시설(병원·문화시설) 지역별 확인',
        type: '점검',
        stages: ['discharged'],
        policyIds: ['myeongmun']
      },
      {
        id: 'm11-06',
        text: '입영 예정자는 학자금대출 상환 일정 점검',
        type: '점검',
        stages: ['enlist'],
        policyIds: ['soldier_costs']
      },
      {
        id: 'm11-07',
        text: '연말 복무 중 자기개발 e북 한도 소진 계획',
        type: '점검',
        stages: ['serving'],
        policyIds: ['soldier_selfdev']
      },
      {
        id: 'm11-08',
        text: '생활조정수당 수급자는 연말 소득·재산 변동 신고',
        type: '신청',
        stages: ['merit'],
        policyIds: ['merit_register']
      }
    ],
    12: [
      {
        id: 'm12-01',
        text: '2027년 보훈급여금·생활조정수당 기준 확인',
        type: '점검',
        stages: ['merit'],
        policyIds: ['merit_register']
      },
      {
        id: 'm12-02',
        text: '연말 적금 납입 결산, 내년 납입 계획 세우기',
        type: '점검',
        stages: ['serving'],
        policyIds: ['soldier_savings']
      },
      {
        id: 'm12-03',
        text: '내년 예비군 1년차 훈련 일정 확인',
        type: '점검',
        stages: ['discharged'],
        policyIds: ['veteran_reserve']
      },
      {
        id: 'm12-04',
        text: '2027년 주택 우선공급 신청 기간 확인(12월 초 공고)',
        type: '신청',
        stages: ['merit'],
        policyIds: ['merit_housing']
      },
      {
        id: 'm12-05',
        text: '2027 Q1 검수(3월 15일) 반영 여부 확인 — 바뀐 기준은 제보로 알리기',
        type: '업데이트',
        stages: ['enlist', 'serving', 'discharged', 'merit'],
        policyIds: []
      },
      {
        id: 'm12-06',
        text: '내년 입영 예정자는 병역판정검사·입영통지 일정 확인',
        type: '점검',
        stages: ['enlist'],
        policyIds: ['pre_enlist']
      }
    ]
  };

  return { CHECKLISTS: CHECKLISTS };
});
