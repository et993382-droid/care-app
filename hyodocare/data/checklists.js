/**
 * 효도케어 — 월별 체크리스트
 * 각 항목: { id, text, type: '신청'|'서류'|'점검'|'갱신'|'연계', policyIds: [] }
 * policyIds는 data/policies.js의 id와 일치해야 합니다(테스트로 검증).
 * 월은 1~12, 각 월은 3~6개 항목을 유지합니다.
 */
(function (root, factory) {
  var data = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = data;
  }
  if (root) {
    root.HYODOCARE = root.HYODOCARE || {};
    Object.keys(data).forEach(function (key) {
      root.HYODOCARE[key] = data[key];
    });
  }
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null, function () {
  'use strict';

  var CHECKLISTS = {
    1: [
      {
        id: 'm1-1',
        text: '2026년 장기요양 등급별 월 한도액 인상분이 이번 달 청구서에 반영됐는지 확인',
        type: '점검',
        policyIds: ['ltc_home']
      },
      {
        id: 'm1-2',
        text: '기초연금 선정기준액(단독 247만·부부 395.2만 원)과 내 소득인정액 비교해 보기',
        type: '점검',
        policyIds: ['basic_pension']
      },
      {
        id: 'm1-3',
        text: '연말정산 장애인증명서·장기요양 본인부담금 납부확인서 회사에 제출',
        type: '서류',
        policyIds: ['tax_relief']
      },
      {
        id: 'm1-4',
        text: '복지용구 연 160만 원 한도가 새로 시작됐는지(인정 유효기간 개시일 기준) 확인',
        type: '점검',
        policyIds: ['welfare_equip']
      }
    ],
    2: [
      {
        id: 'm2-1',
        text: '설 연휴 주야간보호 휴무일 확인하고 가족휴가제(연 12일) 단기보호 미리 예약',
        type: '신청',
        policyIds: ['family_vacation', 'ltc_home']
      },
      {
        id: 'm2-2',
        text: '장기요양 유효기간 만료일을 달력에 적고 만료 90일 전 알림 맞춰두기',
        type: '갱신',
        policyIds: ['ltc_renew']
      },
      {
        id: 'm2-3',
        text: '치매치료관리비 2년 주기 소득조사 안내문이 왔는지 확인하고 기한 내 응하기',
        type: '서류',
        policyIds: ['dementia_med']
      },
      {
        id: 'm2-4',
        text: '치매안심센터 등록 상태와 조호물품 남은 지원 기간 확인',
        type: '점검',
        policyIds: ['dementia_center']
      }
    ],
    3: [
      {
        id: 'm3-1',
        text: '지역사회 통합돌봄(3월 27일 전국 시행) 서비스 목록을 읍면동에 문의',
        type: '연계',
        policyIds: ['family_caregiver']
      },
      {
        id: 'm3-2',
        text: '치매 진단 전이라면 무료 선별검사 예약, 진단·감별검사 소득기준(중위 120%) 확인',
        type: '신청',
        policyIds: ['dementia_exam']
      },
      {
        id: 'm3-3',
        text: '겨울 동안 쓴 보행기·욕창예방매트리스 파손 여부 점검, 교체·대여 문의',
        type: '점검',
        policyIds: ['welfare_equip']
      },
      {
        id: 'm3-4',
        text: '3월부터 달라지는 수가·급여 기준 공단 공지 확인',
        type: '점검',
        policyIds: ['ltc_home', 'ltc_facility']
      }
    ],
    4: [
      {
        id: 'm4-1',
        text: '건강보험료가 바뀌었다면 본인부담 감경(6%·9%) 자격 재확인',
        type: '점검',
        policyIds: ['ltc_home']
      },
      {
        id: 'm4-2',
        text: '응급안전안심 댁내장비(응급호출기·화재감지기) 작동 점검',
        type: '점검',
        policyIds: ['emergency_safety']
      },
      {
        id: 'm4-3',
        text: '치매안심센터 조호물품(기저귀·위생매트) 추가 신청 가능한지 확인',
        type: '신청',
        policyIds: ['dementia_center']
      },
      {
        id: 'm4-4',
        text: '봄철 나들이 전 배회인식표·지문 사전등록 상태 다시 확인',
        type: '점검',
        policyIds: ['dementia_center']
      }
    ],
    5: [
      {
        id: 'm5-1',
        text: '가정의 달에 부모님 치매 선별검사(만 60세 이상 무료) 예약',
        type: '신청',
        policyIds: ['dementia_exam']
      },
      {
        id: 'm5-2',
        text: '가족휴가제 연 12일 중 상반기 사용 계획(병원·경조사) 세우기',
        type: '신청',
        policyIds: ['family_vacation']
      },
      {
        id: 'm5-3',
        text: '아직 등급이 없다면 장기요양 인정신청과 노인맞춤돌봄 중 무엇이 맞는지 상담',
        type: '신청',
        policyIds: ['ltc_apply', 'custom_care']
      },
      {
        id: 'm5-4',
        text: '보호자 본인 우울·수면 상태 자가 점검하고 필요하면 1899-9988 상담',
        type: '점검',
        policyIds: ['dementia_family']
      }
    ],
    6: [
      {
        id: 'm6-1',
        text: '만 65세 생일이 다가오면 기초연금을 생일 속한 달 1개월 전에 신청',
        type: '신청',
        policyIds: ['basic_pension']
      },
      {
        id: 'm6-2',
        text: '장마·폭염 대비 방문요양 시간 조정과 실내 온도 점검',
        type: '점검',
        policyIds: ['ltc_home']
      },
      {
        id: 'm6-3',
        text: '여름철 치매환자쉼터·주야간보호 냉방·송영 차량 운행 확인',
        type: '점검',
        policyIds: ['dementia_center']
      },
      {
        id: 'm6-4',
        text: '가족교실·힐링프로그램 하반기 일정 확인해 미리 신청',
        type: '신청',
        policyIds: ['dementia_family']
      }
    ],
    7: [
      {
        id: 'm7-1',
        text: '7월 1일부터 재난적 의료비에서 경증질환·10만 원 미만 진료비가 빠진 점 확인',
        type: '점검',
        policyIds: ['catastrophic']
      },
      {
        id: 'm7-2',
        text: '상반기 재가급여 월 한도 초과 청구가 없었는지 급여 명세서 점검',
        type: '점검',
        policyIds: ['ltc_home']
      },
      {
        id: 'm7-3',
        text: '상반기 병원 본인부담금 누적이 최고상한(843만 원)에 가까운지 확인',
        type: '점검',
        policyIds: ['copay_cap']
      },
      {
        id: 'm7-4',
        text: '무더위에 어지러움·낙상이 늘었다면 등급 변경 신청 검토',
        type: '갱신',
        policyIds: ['ltc_renew']
      }
    ],
    8: [
      {
        id: 'm8-1',
        text: '본인부담상한제 사후환급 대상인지 공단 앱에서 조회(8월경 확정)',
        type: '점검',
        policyIds: ['copay_cap']
      },
      {
        id: 'm8-2',
        text: '망상·공격성·수면장애가 심해지면 치매안심병원 입원 상담',
        type: '연계',
        policyIds: ['dementia_hospital']
      },
      {
        id: 'm8-3',
        text: '가족이 요양보호사 자격으로 돌본다면 다른 직장 근무가 월 160시간 미만인지 확인',
        type: '점검',
        policyIds: ['family_caregiver']
      },
      {
        id: 'm8-4',
        text: '폭염 기간 독거 어르신 안부확인 주기를 응급안전안심 지역센터와 조율',
        type: '점검',
        policyIds: ['emergency_safety']
      }
    ],
    9: [
      {
        id: 'm9-1',
        text: '추석 연휴 전 단기보호·종일 방문요양(가족휴가제) 예약',
        type: '신청',
        policyIds: ['family_vacation']
      },
      {
        id: 'm9-2',
        text: '치매치료관리비 소득조사 안내를 받았다면 기한 내 서류 제출',
        type: '서류',
        policyIds: ['dementia_med']
      },
      {
        id: 'm9-3',
        text: '가을철 실종 위험이 커지는 시기 — 배회감지기·인식표 상태 점검',
        type: '점검',
        policyIds: ['dementia_center']
      },
      {
        id: 'm9-4',
        text: '등급 갱신 대상이면 만료 90일 전인지 확인하고 의사소견서 준비',
        type: '갱신',
        policyIds: ['ltc_renew']
      }
    ],
    10: [
      {
        id: 'm10-1',
        text: '동절기 대비 욕창예방매트리스·안전손잡이·보행기 상태 점검',
        type: '점검',
        policyIds: ['welfare_equip']
      },
      {
        id: 'm10-2',
        text: '독감·폐렴구균 예방접종 일정 확인하고 복용약 목록 정리',
        type: '점검',
        policyIds: ['dementia_hospital']
      },
      {
        id: 'm10-3',
        text: '인지지원등급이라면 쉼터와 주야간보호를 함께 이용할 수 있는지 센터·기관에 확인',
        type: '연계',
        policyIds: ['dementia_center', 'ltc_home']
      },
      {
        id: 'm10-4',
        text: '장기요양 유효기간이 올해 끝나는지 확인(1등급 5년·2~4등급 4년)',
        type: '갱신',
        policyIds: ['ltc_renew']
      }
    ],
    11: [
      {
        id: 'm11-1',
        text: '요양원 입소를 검토한다면 비급여(식재료비·상급침실료) 비교표 요청',
        type: '서류',
        policyIds: ['ltc_facility']
      },
      {
        id: 'm11-2',
        text: '연말 전 복지용구 잔여 한도와 품목별 사용 가능 햇수 확인',
        type: '점검',
        policyIds: ['welfare_equip']
      },
      {
        id: 'm11-3',
        text: '장애인증명서 유효기간이 끝나면 연말정산 전에 재발급',
        type: '서류',
        policyIds: ['tax_relief']
      },
      {
        id: 'm11-4',
        text: '가족이 없거나 도움이 어렵다면 치매공공후견 상담(결정까지 6개월 이상)',
        type: '연계',
        policyIds: ['public_guardian']
      }
    ],
    12: [
      {
        id: 'm12-1',
        text: '중증치매 산정특례(12월 1일부터 7%) 대상인지 확인하고 병원에 등록 요청',
        type: '신청',
        policyIds: ['dementia_hospital']
      },
      {
        id: 'm12-2',
        text: '연말정산 서류(장애인증명서·의료비·장기요양 납부확인서) 한곳에 모으기',
        type: '서류',
        policyIds: ['tax_relief']
      },
      {
        id: 'm12-3',
        text: '내년 1월 바뀌는 장기요양 수가·기초연금 기준 미리 확인',
        type: '점검',
        policyIds: ['ltc_home', 'basic_pension']
      },
      {
        id: 'm12-4',
        text: '올해 병원비가 많았다면 재난적 의료비 신청 기한(퇴원 후 180일) 남았는지 확인',
        type: '신청',
        policyIds: ['catastrophic']
      }
    ]
  };

  return { CHECKLISTS: CHECKLISTS };
});
