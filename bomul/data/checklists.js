/**
 * 늘품보물 — 월별 체크리스트
 * 각 항목: { id, text, type: '신청'|'서류'|'점검'|'업데이트', policyIds: [] }
 * policyIds는 data/policies.js의 id와 일치해야 합니다(테스트로 검증).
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

  var CHECKLISTS =   {
    "1": [
      {
        "id": "m1-1",
        "text": "2026년 기준중위소득 인상분(4인 649만 4,738원)으로 내 소득 구간이 바뀌었는지 확인",
        "type": "점검",
        "policyIds": [
          "dev_rehab",
          "lang_dev"
        ]
      },
      {
        "id": "m1-2",
        "text": "거주지 시·군·구의 발달재활·언어발달 신규 모집 공고 확인 (대부분 1~2월)",
        "type": "신청",
        "policyIds": [
          "dev_rehab",
          "lang_dev"
        ]
      },
      {
        "id": "m1-3",
        "text": "연말정산 장애인 공제(350만 원)·장애인전용보험·특수교육비 서류 회사 제출",
        "type": "서류",
        "policyIds": [
          "utility_relief",
          "special_edu_tax"
        ]
      },
      {
        "id": "m1-4",
        "text": "장애아가족 양육지원 집중 신청 기간에 돌보미 신청·연간 시간 배분 계획 세우기",
        "type": "신청",
        "policyIds": [
          "family_care_support"
        ]
      }
    ],
    "2": [
      {
        "id": "m2-1",
        "text": "발달재활서비스 신규·재판정 서류를 동 주민센터에 제출 (2월 초 마감 지자체 많음)",
        "type": "서류",
        "policyIds": [
          "dev_rehab"
        ]
      },
      {
        "id": "m2-2",
        "text": "초1 입학준비금 1차 신청(2월 23~27일) — 제로페이 앱 가입 먼저",
        "type": "신청",
        "policyIds": [
          "school_entry_fund"
        ]
      },
      {
        "id": "m2-3",
        "text": "어린이집·유치원 입소 전 장애아 보육료 자격 신청 여부 점검",
        "type": "점검",
        "policyIds": [
          "childcare_fee"
        ]
      },
      {
        "id": "m2-4",
        "text": "영유아기·성인전환기 부모교육 모집 공고 확인하고 신청",
        "type": "신청",
        "policyIds": [
          "parent_education"
        ]
      }
    ],
    "3": [
      {
        "id": "m3-1",
        "text": "새 학기 특수교육 관련서비스(치료지원·통학비·자유수강권) 신청",
        "type": "신청",
        "policyIds": [
          "special_edu_services"
        ]
      },
      {
        "id": "m3-2",
        "text": "교육청 치료지원 카드 사용처·월 한도 확인, 당월 소멸 시간 확인",
        "type": "점검",
        "policyIds": [
          "special_edu_services"
        ]
      },
      {
        "id": "m3-3",
        "text": "초1 입학준비금 2차 신청(3월 9~13일) 또는 4월 상시 신청 준비",
        "type": "신청",
        "policyIds": [
          "school_entry_fund"
        ]
      },
      {
        "id": "m3-4",
        "text": "통학비 실비 청구용 영수증·출석확인서 보관 시작",
        "type": "서류",
        "policyIds": [
          "special_edu_services"
        ]
      }
    ],
    "4": [
      {
        "id": "m4-1",
        "text": "분기 업데이트 확인 — 이번 분기 바뀐 금액·일정 훑어보기",
        "type": "업데이트",
        "policyIds": []
      },
      {
        "id": "m4-2",
        "text": "(대기 중이라면) 상반기 추경 바우처 추가모집 공고 확인",
        "type": "신청",
        "policyIds": [
          "dev_rehab",
          "afterschool_activity"
        ]
      },
      {
        "id": "m4-3",
        "text": "여름방학 돌봄·방과후 프로그램 사전 신청 일정 확인",
        "type": "신청",
        "policyIds": [
          "afterschool_childcare",
          "family_care_support"
        ]
      },
      {
        "id": "m4-4",
        "text": "영유아 건강검진에서 심화평가 권고를 받았다면 발달 정밀검사비(최대 20~40만 원) 신청·영수증 보관",
        "type": "신청",
        "policyIds": [
          "dev_checkup"
        ]
      }
    ],
    "5": [
      {
        "id": "m5-1",
        "text": "공공요금·교통 감면 누락 항목 점검 (전기·가스·통신·고속도로)",
        "type": "점검",
        "policyIds": [
          "utility_relief"
        ]
      },
      {
        "id": "m5-2",
        "text": "아이 생일 기준으로 만 6세(활동지원·방과후활동 시작) 도래 여부 확인",
        "type": "점검",
        "policyIds": [
          "activity_support",
          "afterschool_activity"
        ]
      },
      {
        "id": "m5-3",
        "text": "가족휴식(힐링캠프·테마여행) 여름 일정 공고 확인",
        "type": "신청",
        "policyIds": [
          "parent_education"
        ]
      },
      {
        "id": "m5-4",
        "text": "장애인 보조기기(전동침대·휠체어·배회감지기 등) 필요 품목과 처방 서류 확인, 교부·건강보험 급여 신청",
        "type": "점검",
        "policyIds": [
          "assistive_device"
        ]
      },
      {
        "id": "m5-5",
        "text": "신변처리용품(기저귀) 구입비 분기 지급 — 동 주민센터 등록과 영수증 제출 확인",
        "type": "서류",
        "policyIds": [
          "incontinence_supplies"
        ]
      }
    ],
    "6": [
      {
        "id": "m6-1",
        "text": "여름방학 대비 어린이집 방과후 보육료 종일 이용(일 8시간) 지원 확인",
        "type": "점검",
        "policyIds": [
          "afterschool_childcare"
        ]
      },
      {
        "id": "m6-2",
        "text": "여름방학 긴급돌봄·발달장애인 긴급돌봄 예약 가능일 확인",
        "type": "신청",
        "policyIds": [
          "emergency_care"
        ]
      },
      {
        "id": "m6-3",
        "text": "하반기(7월) 시행 복지·교육 제도 개편안 미리 보기",
        "type": "업데이트",
        "policyIds": []
      },
      {
        "id": "m6-4",
        "text": "장애 자녀 명의 증여·신탁을 준비 중이면 장애인 신탁 증여세 특례(현행 5억 원 한도) 세무 상담",
        "type": "점검",
        "policyIds": [
          "disability_trust"
        ]
      }
    ],
    "7": [
      {
        "id": "m7-1",
        "text": "분기 업데이트 확인 — 7월 시행 제도와 내년 예산안 예고",
        "type": "업데이트",
        "policyIds": []
      },
      {
        "id": "m7-2",
        "text": "상반기 통학비·치료지원 바우처 사용 내역과 잔액 점검",
        "type": "점검",
        "policyIds": [
          "special_edu_services"
        ]
      },
      {
        "id": "m7-3",
        "text": "유치원·중·고 입학 예정이면 특수교육대상자 접수 일정 확인(지역별 6~10월)",
        "type": "신청",
        "policyIds": [
          "special_edu_placement"
        ]
      },
      {
        "id": "m7-4",
        "text": "장애인구강진료센터 사전 예약·구강검진 일정 확인(일반 치과 진료가 어려운 경우)",
        "type": "신청",
        "policyIds": [
          "dental_center"
        ]
      }
    ],
    "8": [
      {
        "id": "m8-1",
        "text": "2학기 방과후학교·방과후활동서비스 시간표와 제공기관 점검",
        "type": "점검",
        "policyIds": [
          "afterschool_activity"
        ]
      },
      {
        "id": "m8-2",
        "text": "초등 입학 예정: 특수교육대상자 진단·평가 예약, 의사 소견서 준비",
        "type": "서류",
        "policyIds": [
          "special_edu_placement"
        ]
      },
      {
        "id": "m8-3",
        "text": "장애아 보육료 재원 서류(2개월 내 진단서) 갱신 시기 확인",
        "type": "서류",
        "policyIds": [
          "childcare_fee"
        ]
      },
      {
        "id": "m8-4",
        "text": "장애 등록·재판정 예정이면 진단서 발급비·검사비 지원(진단서 4만·검사비 10만 원 이내) 확인",
        "type": "서류",
        "policyIds": [
          "dev_diagnosis_cost"
        ]
      }
    ],
    "9": [
      {
        "id": "m9-1",
        "text": "유치원·중·고 입학 예정 특수교육대상자 접수 (교육지원청별 9월 마감)",
        "type": "신청",
        "policyIds": [
          "special_edu_placement"
        ]
      },
      {
        "id": "m9-2",
        "text": "만 9세 도래 전 장애 등록 진행 여부 결정 (미등록 지원 종료 대비)",
        "type": "점검",
        "policyIds": [
          "dev_rehab",
          "parent_counseling"
        ]
      },
      {
        "id": "m9-3",
        "text": "만 18세 예정: 성인 주간활동·장애인연금 전환 기준 미리 확인",
        "type": "점검",
        "policyIds": [
          "adult_transition"
        ]
      },
      {
        "id": "m9-4",
        "text": "성인 전환기 자녀: 지역 발달장애인지원센터에서 개인별지원계획·권리구제 상담",
        "type": "점검",
        "policyIds": [
          "dev_support_center"
        ]
      }
    ],
    "10": [
      {
        "id": "m10-1",
        "text": "분기 업데이트 확인 — 초등 입학 마감·만 9·18세 전환 점검",
        "type": "업데이트",
        "policyIds": []
      },
      {
        "id": "m10-2",
        "text": "초등 입학 예정 특수교육대상자 서류 마감일 전 제출 (지역별 9~10월)",
        "type": "서류",
        "policyIds": [
          "special_edu_placement"
        ]
      },
      {
        "id": "m10-3",
        "text": "취학유예를 고민 중이면 장애아 보육료 예외 지원 조건 확인",
        "type": "점검",
        "policyIds": [
          "childcare_fee"
        ]
      },
      {
        "id": "m10-4",
        "text": "만 19세 도래 자녀: 발달장애인 공공후견 신청 상담(법원 결정까지 6개월 이상)",
        "type": "신청",
        "policyIds": [
          "public_guardianship"
        ]
      }
    ],
    "11": [
      {
        "id": "m11-1",
        "text": "특수교육대상자 선정·배치 결과 확인 (지역별 11월 말~12월 초)",
        "type": "점검",
        "policyIds": [
          "special_edu_placement"
        ]
      },
      {
        "id": "m11-2",
        "text": "만 18세 도래 재학생: 재학증명서로 방과후활동·발달재활 연장 신청",
        "type": "서류",
        "policyIds": [
          "afterschool_activity",
          "dev_rehab"
        ]
      },
      {
        "id": "m11-3",
        "text": "연말정산 미리보기로 장애인 의료비·특수교육비 공제 대상 정리",
        "type": "서류",
        "policyIds": [
          "utility_relief"
        ]
      }
    ],
    "12": [
      {
        "id": "m12-1",
        "text": "연말 소멸 예정 바우처 잔액 12월 안에 모두 사용",
        "type": "점검",
        "policyIds": [
          "dev_rehab",
          "lang_dev",
          "afterschool_activity"
        ]
      },
      {
        "id": "m12-2",
        "text": "초1 입학준비금 포인트 사용 마감(12월 20일) 확인",
        "type": "점검",
        "policyIds": [
          "school_entry_fund"
        ]
      },
      {
        "id": "m12-3",
        "text": "내년 1월 개편 지침 예고 확인 + 분기 검수 제보 정리",
        "type": "업데이트",
        "policyIds": []
      },
      {
        "id": "m12-4",
        "text": "가구 소득·재산 변동 사항 신고 (수당·바우처 자격 유지)",
        "type": "점검",
        "policyIds": [
          "child_allowance",
          "dev_rehab"
        ]
      }
    ]
  };

  return { CHECKLISTS: CHECKLISTS };
});
