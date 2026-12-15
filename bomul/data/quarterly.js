/**
 * 늘품보물 — 분기 갱신 내역과 알림 문구
 * 분기마다: 새 분기 항목을 추가하고 status를 'current'로, 지난 분기는 'past'로 바꿉니다.
 * status는 'past' | 'current' | 'next' 중 하나여야 합니다(테스트로 검증).
 */
(function (root, factory) {
  var data = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = data;
  }
  if (root) {
    root.NEULPUM_BOMUL = root.NEULPUM_BOMUL || {};
    Object.keys(data).forEach(function (key) {
      root.NEULPUM_BOMUL[key] = data[key];
    });
  }
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null, function () {
  'use strict';

  var QUARTERS = [
    {
      quarter: '2026 Q1',
      label: '2026년 1분기',
      status: 'past',
      reviewedAt: '2026-03-16',
      title: '새해 개편 단가·기준중위소득 반영과 새 학기 준비',
      updates: [
        { text: '2026년 기준중위소득 6.51% 인상(4인 649만 4,738원) 반영, 바우처 소득 구간 재계산', policyIds: ['dev_rehab', 'lang_dev'] },
        { text: '발달재활서비스 총 구매력 월 25만 → 26만 원(기준단가 32,500원·월 8회) 반영', policyIds: ['dev_rehab'] },
        { text: '장애인 활동지원 시간당 단가 17,270원, 장애인연금 최대 439,700원으로 갱신', policyIds: ['activity_support', 'adult_transition'] },
        { text: '지자체 1~2월 발달재활 집중모집 일정과 3월 교육청 치료지원 신청 절차 업데이트', policyIds: ['special_edu_services'] }
      ],
      pushes: [
        {
          target: '전체 부모',
          title: '올해 달라진 우리 아이 지원금',
          body: '기준중위소득과 바우처 금액이 바뀌었어요. 내 조건으로 받을 수 있는 금액을 확인해 보세요.'
        },
        {
          target: '미신청·대기',
          title: '발달재활 바우처 모집이 시작됐어요',
          body: '1~2월은 지자체 집중모집 기간이에요. 만 9세 미만은 의뢰서로도 신청할 수 있어요.'
        },
        {
          target: '초·중·고 학령기',
          title: '새 학기 치료지원·통학비 챙기셨나요?',
          body: '3월 집중 신청 기간이에요. 학교와 교육청별 한도를 지금 확인해 보세요.'
        }
      ]
    },
    {
      quarter: '2026 Q2',
      label: '2026년 2분기',
      status: 'past',
      reviewedAt: '2026-06-15',
      title: '추경 추가모집·여름방학 돌봄 대비',
      updates: [
        { text: '지자체 상반기 추경에 따른 발달재활·방과후활동 대기자 해소 공고 반영', policyIds: ['dev_rehab', 'afterschool_activity'] },
        { text: '여름방학 방과후 보육료 종일 이용(일 8시간) 지원 기준 갱신', policyIds: ['afterschool_childcare'] },
        { text: '발달장애인 긴급돌봄 여름 예약 절차(3일 전 예약, 소진 사유는 7일 전) 안내 추가', policyIds: ['emergency_care'] },
        { text: '가족휴식(힐링캠프·테마여행) 여름 모집 일정 반영', policyIds: ['parent_education'] }
      ],
      pushes: [
        {
          target: '바우처 대기자',
          title: '우리 동네 바우처 추가모집 알림',
          body: '상반기 추경으로 대기가 풀린 지자체가 있어요. 거주지 공고를 확인해 보세요.'
        },
        {
          target: '유아·초등 학부모',
          title: '여름방학 돌봄 미리 신청하세요',
          body: '방학 중 방과후 보육료 추가지원과 긴급돌봄 예약 일정을 미리 확인할 수 있어요.'
        }
      ]
    },
    {
      quarter: '2026 Q3',
      label: '2026년 3분기',
      status: 'past',
      reviewedAt: '2026-09-14',
      title: '하반기 제도와 차기 학년도 특수교육 접수',
      updates: [
        { text: '2027학년도 특수교육대상자 선정·배치 일정을 교육지원청별로 반영(동작관악 7.20~9.11, 남부 7.20~10.2, 북부 8.24~9.11, 수원 6.15~6.26)', policyIds: ['special_edu_placement'] },
        { text: '7월 시행 복지·교육 개편 사항과 2027년 정부 예산안 예고 반영', policyIds: [] },
        { text: '만 9세(미등록 종료)·만 18세(재학 연장·성인 전환) 체크포인트 보강', policyIds: ['dev_rehab', 'adult_transition'] }
      ],
      pushes: [
        {
          target: '전체 부모',
          title: '하반기부터 바뀌는 복지 혜택',
          body: '7월 이후 새로 시행되는 돌봄·지원 정책을 아이 나이에 맞춰 정리했어요.'
        },
        {
          target: '유·중·고 입학예정',
          title: '내년 특수교육 선정·배치 접수 시작',
          body: '유치원·중·고 입학 예정자는 9월 접수 기간을 놓치지 마세요. 필요 서류를 모았어요.'
        }
      ]
    },
    {
      quarter: '2026 Q4',
      label: '2026년 4분기',
      status: 'current',
      reviewedAt: '2026-12-15',
      title: '초등 입학 마감·연말 소멸 점검과 2027년 준비',
      updates: [
        { text: '초등 입학 예정 특수교육 선정·배치 결과 안내(지역별 11월 말~12월 초)와 예비소집 일정 반영', policyIds: ['special_edu_placement'] },
        { text: '발달장애인 긴급돌봄 법제화(2027.3.30 시행) 예고 — 이용 일수·본인부담은 고시 확정 예정', policyIds: ['emergency_care'] },
        { text: '초1 입학준비금 20만 원 사용 마감(2026.12.20) 안내', policyIds: ['school_entry_fund'] },
        { text: '연말정산 장애인 공제(350만 원)·장애인 의료비 한도 없음 안내 보강', policyIds: ['utility_relief'] }
      ],
      pushes: [
        {
          target: '초등 입학예정',
          title: '특수교육 배치 결과, 예비소집 준비하세요',
          body: '12월 초 배치 결과가 나옵니다. 1월 예비소집 전에 통지서와 통학버스 안내를 확인하세요.'
        },
        {
          target: '만 9세·18세 도래',
          title: '서비스 연장·전환 시기가 다가와요',
          body: '만 18세 재학생은 재학증명서로 연장할 수 있어요. 성인 전환 신청 일정을 확인하세요.'
        },
        {
          target: '바우처 이용자',
          title: '올해 남은 바우처, 12월 안에 쓰세요',
          body: '당월·연말 미사용 바우처는 소멸될 수 있어요. 잔액을 확인하고 이달 안에 사용하세요.'
        }
      ]
    },
    {
      quarter: '2027 Q1',
      label: '2027년 1분기 (예정)',
      status: 'next',
      reviewedAt: null,
      title: '2027년 개편 단가·입학준비금 신청 개시',
      updates: [
        { text: '2027년 기준중위소득·바우처 단가·활동지원 단가 확정치 반영 예정', policyIds: ['dev_rehab', 'activity_support'] },
        { text: '긴급돌봄 법 시행(3.30)에 따른 이용 일수·본인부담 고시 반영 예정', policyIds: ['emergency_care'] },
        { text: '2027학년도 초1 입학준비금 신청 일정(2월 예상) 반영 예정', policyIds: ['school_entry_fund'] },
        { text: '2027학년도 특수교육대상자 예비소집·통학버스 안내 반영 예정', policyIds: ['special_edu_placement'] }
      ],
      pushes: [
        {
          target: '전체 부모',
          title: '2027년 지원금, 이렇게 바뀌어요',
          body: '새해 기준중위소득과 바우처 단가가 확정되면 아이 조건에 맞춰 다시 정리해 드릴게요.'
        },
        {
          target: '초등 입학예정',
          title: '입학준비금 신청 전 미리 준비하세요',
          body: '제로페이 앱 가입과 보호자 명의 휴대폰 확인만 해두면 2월 신청이 쉬워집니다.'
        }
      ]
    }
  ];

  return { QUARTERS: QUARTERS };
});
