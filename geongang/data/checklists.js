/**
 * 늘품건강 — 월별 체크리스트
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

  var CHECKLISTS =   {
    "1": [
      {
        "id": "m1-1",
        "text": "2026년 기준중위소득 변경 확인 — 희귀질환 의료비(140% 미만)·재난적 의료비(100% 이하, 100~200% 개별심사) 기준이 매년 1월 바뀝니다",
        "type": "점검",
        "policyIds": [
          "rare_med_support"
        ]
      },
      {
        "id": "m1-2",
        "text": "보건소 암환자 의료비 지원 연간 등록 갱신 신청(다음 해 등록은 보건소장 위임 가능)",
        "type": "신청",
        "policyIds": [
          "cancer_med_support"
        ]
      },
      {
        "id": "m1-3",
        "text": "올해 추가된 산정특례 대상 희귀질환(2026년 70개 추가, 총 1,389개)에 내 질환이 있는지 확인",
        "type": "업데이트",
        "policyIds": [
          "special_copay"
        ]
      },
      {
        "id": "m1-4",
        "text": "의료급여 1·2종 자격·본인부담 확인 — 주민센터 신청, 산정특례 등록 시 2종→1종 전환",
        "type": "신청",
        "policyIds": [
          "medical_aid"
        ]
      }
    ],
    "2": [
      {
        "id": "m2-1",
        "text": "확진일 30일 이내 산정특례 등록 완료 여부를 The건강보험 앱에서 확인",
        "type": "신청",
        "policyIds": [
          "special_copay"
        ]
      },
      {
        "id": "m2-2",
        "text": "진료비 영수증·세부산정내역서를 급여/비급여 구분해 파일철에 정리(재난적 의료비·실손 청구 공통)",
        "type": "서류",
        "policyIds": [
          "catastrophic_med"
        ]
      },
      {
        "id": "m2-3",
        "text": "차상위 본인부담경감 신청 — 기준중위소득 50% 이하이면서 희귀·중증난치·암이 있으면 본인부담 0원",
        "type": "신청",
        "policyIds": [
          "cha_sangwi"
        ]
      }
    ],
    "3": [
      {
        "id": "m3-1",
        "text": "한 해 비급여 지출이 연소득의 10%를 넘었는지 점검 — 재난적 의료비 대상 여부",
        "type": "점검",
        "policyIds": [
          "catastrophic_med"
        ]
      },
      {
        "id": "m3-2",
        "text": "병원 의료사회복지사와 민간재단·지자체 치료비 지원 상담",
        "type": "신청",
        "policyIds": [
          "catastrophic_med"
        ]
      },
      {
        "id": "m3-3",
        "text": "연말정산용 장애인증명서를 12월 외래 때 미리 요청할 계획 세우기",
        "type": "서류",
        "policyIds": [
          "tax_relief"
        ]
      }
    ],
    "4": [
      {
        "id": "m4-1",
        "text": "소아암 항암 탈모 가발비(4~18세 미만 최대 200만 원) — 의사 소견서와 구매 영수증 준비",
        "type": "서류",
        "policyIds": [
          "child_cancer_support"
        ]
      },
      {
        "id": "m4-2",
        "text": "희귀질환 보조기기·인공호흡기·기침유발기 지원 품목에 해당하는지 확인",
        "type": "점검",
        "policyIds": [
          "rare_med_support"
        ]
      },
      {
        "id": "m4-3",
        "text": "갑작스러운 질병·부상으로 생계가 어려우면 긴급복지 의료비(300만 원)·생계지원 상담(129)",
        "type": "점검",
        "policyIds": [
          "emergency_welfare"
        ]
      }
    ],
    "5": [
      {
        "id": "m5-1",
        "text": "산정특례 만료 예정일을 달력에 표시(희귀·난치 5년, 상세불명 희귀 1년)",
        "type": "점검",
        "policyIds": [
          "special_copay"
        ]
      },
      {
        "id": "m5-2",
        "text": "여름 방학·치료 일정에 맞춰 가족돌봄휴가(연 10일) 사용 계획 세우기",
        "type": "신청",
        "policyIds": [
          "family_care_leave"
        ]
      },
      {
        "id": "m5-3",
        "text": "말기 치료 중이라면 호스피스·완화의료(소아는 단계 무관) 상담 — 중앙호스피스센터 1811-8080",
        "type": "신청",
        "policyIds": [
          "hospice"
        ]
      }
    ],
    "6": [
      {
        "id": "m6-1",
        "text": "7월 1일 진료분부터 바뀌는 재난적 의료비 기준(경증질환·10만 원 미만 제외) 미리 확인",
        "type": "업데이트",
        "policyIds": [
          "catastrophic_med"
        ]
      },
      {
        "id": "m6-2",
        "text": "6월 30일 이전 진료건은 종전 기준(1만 원 미만 제외)으로 청구 — 청구 시기 나누기",
        "type": "신청",
        "policyIds": [
          "catastrophic_med"
        ]
      },
      {
        "id": "m6-3",
        "text": "입원 예정이면 간호·간병통합서비스 병동 선택 가능 여부와 본인부담 확인",
        "type": "점검",
        "policyIds": [
          "integrated_nursing"
        ]
      }
    ],
    "7": [
      {
        "id": "m7-1",
        "text": "상반기 비급여·선별급여 지출 내역 중간 합산하기",
        "type": "점검",
        "policyIds": [
          "catastrophic_med"
        ]
      },
      {
        "id": "m7-2",
        "text": "여름철 감염 관리와 예방접종 일정을 주치의와 상의",
        "type": "점검",
        "policyIds": [
          "special_copay"
        ]
      },
      {
        "id": "m7-3",
        "text": "요양병원 간병비·지자체 가사간병 방문지원 대상 여부 확인 — 2027년 간병비 급여화 시범 대비",
        "type": "점검",
        "policyIds": [
          "caregiver_support"
        ]
      }
    ],
    "8": [
      {
        "id": "m8-1",
        "text": "본인부담상한제 사후 환급 안내문(8월경 발송) 확인 후 계좌 신청",
        "type": "신청",
        "policyIds": [
          "copay_ceiling"
        ]
      },
      {
        "id": "m8-2",
        "text": "지급동의계좌 등록 — 다음부터는 신청 없이 자동 입금",
        "type": "점검",
        "policyIds": [
          "copay_ceiling"
        ]
      },
      {
        "id": "m8-3",
        "text": "장루·요루·신장 등 영구 기능손상이 남았다면 장애인 등록 상담",
        "type": "점검",
        "policyIds": [
          "disability_register"
        ]
      }
    ],
    "9": [
      {
        "id": "m9-1",
        "text": "희귀·중증난치 산정특례 종료 3개월 전 도래자 재등록 준비(검사 면제 확대 질환 확인)",
        "type": "신청",
        "policyIds": [
          "special_copay"
        ]
      },
      {
        "id": "m9-2",
        "text": "가을철 면역 저하 환자 독감 예방접종 일정 잡기",
        "type": "점검",
        "policyIds": [
          "special_copay"
        ]
      },
      {
        "id": "m9-3",
        "text": "통원이 어려우면 지자체 병원동행·교통비 지원 확인, 장애인 등록 시 철도 감면",
        "type": "점검",
        "policyIds": [
          "medical_transport"
        ]
      }
    ],
    "10": [
      {
        "id": "m10-1",
        "text": "퇴원일로부터 180일이 지나기 전 재난적 의료비 공단 접수 완료하기",
        "type": "신청",
        "policyIds": [
          "catastrophic_med"
        ]
      },
      {
        "id": "m10-2",
        "text": "진료발생일 3개월 이내인 암환자 의료비 지원신청 누락분 확인",
        "type": "신청",
        "policyIds": [
          "cancer_med_support"
        ]
      },
      {
        "id": "m10-3",
        "text": "중증소아 재택치료가 필요하면 퇴원 전 시범사업 참여기관·방문진료 가능 여부 확인",
        "type": "신청",
        "policyIds": [
          "pediatric_homecare"
        ]
      }
    ],
    "11": [
      {
        "id": "m11-1",
        "text": "연말정산 대비 중증환자 장애인증명서(소득세법 시행규칙 별지 제38호) 병원에서 발급",
        "type": "서류",
        "policyIds": [
          "tax_relief"
        ]
      },
      {
        "id": "m11-2",
        "text": "내년 보건소 암환자·희귀질환 의료비 등록 갱신·위임 여부 확인",
        "type": "신청",
        "policyIds": [
          "rare_med_support"
        ]
      }
    ],
    "12": [
      {
        "id": "m12-1",
        "text": "2026년 12월 1일 진료분부터 희귀·중증난치 산정특례 본인부담 7% 적용 확인",
        "type": "업데이트",
        "policyIds": [
          "special_copay"
        ]
      },
      {
        "id": "m12-2",
        "text": "올해 남은 비급여 영수증과 실손24 청구 누락분 정리(청구권 3년)",
        "type": "신청",
        "policyIds": [
          "indemnity_insurance"
        ]
      },
      {
        "id": "m12-3",
        "text": "2027년 1월 시행 — 희귀질환 의료비 부양의무자 기준 폐지(799개 질환) 대상인지 확인",
        "type": "업데이트",
        "policyIds": [
          "rare_med_support"
        ]
      }
    ]
  };

  return { CHECKLISTS: CHECKLISTS };
});
