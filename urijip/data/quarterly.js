/**
 * 늘품 · 우리집 — 분기 갱신 내역과 알림 문구
 * 분기마다: 새 분기 항목을 추가하고 status를 'current'로, 지난 분기는 'past'로 바꿉니다.
 * status는 'past' | 'current' | 'next' 중 하나여야 합니다(테스트로 검증).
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

  var QUARTERS = [
    {
      quarter: '2026 Q1',
      label: '2026년 1분기',
      status: 'past',
      reviewedAt: '2026-03-16',
      title: '전세사기 방지 대책 발표 — 예방 중심으로 전환',
      updates: [
        {
          text: '3월 10일 관계부처 합동 전세사기 방지 대책 — 계약 전 위험정보 통합 제공, 대항력을 전입신고 처리 시점으로 앞당기는 개정 추진',
          policyIds: ['prevent-checkup', 'move-in-fixed-date']
        },
        {
          text: '2026년 기준중위소득 6.51% 인상(1인 256만 4,238원·4인 649만 4,738원) — 주거급여 48% 기준과 기준임대료 반영',
          policyIds: ['housing-benefit', 'youth-monthly-rent']
        },
        { text: '청년월세 한시 특별지원을 계속사업으로 전환, 3월 30일부터 전국 6만 명 신규 접수', policyIds: ['youth-monthly-rent'] },
        { text: '소액임차인 최우선변제 기준은 2023년 2월 21일 개정값 유지(서울 1억 6,500만 원 이하·5,500만 원)', policyIds: ['small-tenant-priority'] }
      ],
      pushes: [
        {
          target: '계약 예정',
          title: '계약 전 위험진단, 이제 한 번에',
          body: '9월부터 안심전세앱에서 등기·확정일자·전입세대·체납을 묶어 위험도를 보여 줍니다. 그 전에는 등기부등본·건축물대장·전입세대를 직접 확인하세요.'
        },
        {
          target: '월세 거주 청년',
          title: '청년월세, 올해도 3월 30일부터',
          body: '월 20만 원씩 최대 24개월. 한시사업이 계속사업으로 바뀌었으니 올해 접수 기간을 놓치지 마세요.'
        }
      ]
    },
    {
      quarter: '2026 Q2',
      label: '2026년 2분기',
      status: 'past',
      reviewedAt: '2026-06-15',
      title: '특별법 개정 공포 — 최소보장·직접 매입 추가',
      updates: [
        {
          text: '5월 12일 전세사기피해자법 개정 공포 — 최소보장제도, 피해주택 직접 매입, 경·공매 완료자 공공임대 지원 신설(11월 13일 시행)',
          policyIds: ['fraud-victim-decision', 'lh-buyback']
        },
        { text: '서울시 청년 임차보증금 이자지원 소득 기준 6월 5일부터 연 4천만→5천만 원(기혼 6천만 원)', policyIds: ['seoul-youth-interest'] },
        { text: '청년월세 2026년 접수 5월 29일 마감 — 9월 14일 선정자 발표, 5월분 소급', policyIds: ['youth-monthly-rent'] },
        { text: '2025년 6월 1일 이후 체결한 주택임대차 계약부터 미신고 과태료 부과 중(2만~30만 원) — 계도기간은 2025년 5월 31일 종료', policyIds: ['move-in-fixed-date'] }
      ],
      pushes: [
        {
          target: '피해 임차인',
          title: '최소보장제도, 11월부터',
          body: '대항력·우선변제로 받은 금액이 최소보장금에 못 미치면 부족분을 지원합니다. 결정문을 받았다면 11월 시행 내용을 확인하세요.'
        },
        {
          target: '서울 청년',
          title: '임차보증금 이자지원 문턱이 낮아졌어요',
          body: '6월 5일부터 연소득 5천만 원까지 신청할 수 있습니다. 추천서 단계 소득심사도 은행으로 통합됐습니다.'
        }
      ]
    },
    {
      quarter: '2026 Q3',
      label: '2026년 3분기',
      status: 'past',
      reviewedAt: '2026-09-14',
      title: '안심전세앱 개편 — 주소·보증금만 넣으면 위험도',
      updates: [
        {
          text: '9월 안심전세앱 개편 — 전세가율 80·90% 3단계, 위반건축물·압류·신탁 자동 탐지, 임대인 동의 48시간',
          policyIds: ['prevent-checkup']
        },
        { text: '7월 14일 다방·직방·KB부동산·N pay 부동산·한방과 위험진단 정보 연계 협약(2027년 확대)', policyIds: ['prevent-checkup'] },
        { text: '청년월세 2026년 선정자 9월 14일 발표 — 5월분부터 소급 지급', policyIds: ['youth-monthly-rent'] },
        { text: 'LH 전세사기 피해주택 매입 2026년 8월 말까지 1만 718호', policyIds: ['lh-buyback'] }
      ],
      pushes: [
        {
          target: '계약 예정',
          title: '안심전세앱이 바뀌었어요',
          body: '주소와 보증금만 넣으면 주택과 임대인 위험도를 3단계로 보여 줍니다. 결과가 위험이면 계약을 다시 검토하세요.'
        },
        {
          target: '피해 임차인',
          title: '배당요구 종기일, 놓치면 배당에서 빠집니다',
          body: '경매 통지서를 받았다면 종기일을 달력에 표시하고, 임차권등기와 배당요구를 따로 챙기세요.'
        }
      ]
    },
    {
      quarter: '2026 Q4',
      label: '2026년 4분기',
      status: 'current',
      reviewedAt: '2026-12-15',
      title: '연말 마감 점검 — 면제 종료와 2027년 기준 예고',
      updates: [
        { text: '10월 30일 신청분부터 HUG 전세반환보증 사전한도심사(안심전세앱) 시작', policyIds: ['deposit-guarantee'] },
        {
          text: '11월 13일 특별법 개정 시행 — 최소보장금 선지급, 피해주택 직접 매입, 경·공매 완료 후 공공임대 지원',
          policyIds: ['fraud-victim-decision', 'lh-buyback']
        },
        { text: '임차권등기 등록면허세·등기수수료 면제가 2026년 12월 31일까지 — 연내 신청 필요', policyIds: ['lease-registration'] },
        { text: '2027년 기준중위소득 1인 273만 6,042원·4인 692만 9,885원 예고 — 2027 Q1에 주거급여 기준 반영', policyIds: ['housing-benefit'] },
        { text: '2026년 청년월세 접수 종료(3.30~5.29) — 다음 모집은 복지로 공고 확인', policyIds: ['youth-monthly-rent'] }
      ],
      pushes: [
        {
          target: '피해 임차인',
          title: '임차권등기, 연내에 하면 수수료가 없습니다',
          body: '전세사기피해자는 등록면허세와 등기수수료가 면제되는데, 등록면허세 면제는 12월 31일까지입니다. 이사 전에 신청하세요.'
        },
        {
          target: '거주 중',
          title: '만기 2개월 전, 통지했나요',
          body: '갱신·해지 통지는 만료 6개월 전부터 2개월 전까지입니다. 지나면 묵시적 갱신되고 해지통지 후 3개월이 필요합니다.'
        },
        {
          target: '전체',
          title: '2027년 기준으로 금액이 바뀝니다',
          body: '1분기 갱신에서 중위소득·주거급여 기준임대료·청년월세 일정을 2027년 기준으로 다시 확인해 반영합니다.'
        }
      ]
    },
    {
      quarter: '2027 Q1',
      label: '2027년 1분기',
      status: 'next',
      reviewedAt: null,
      title: '2027년 예산·고시 확정분 반영 예정',
      updates: [
        { text: '2027년 기준중위소득(1인 273만 6,042원) 확정에 맞춰 주거급여 48% 기준과 기준임대료 갱신', policyIds: ['housing-benefit'] },
        { text: '2027년 청년월세 모집 일정·지역별 선정 인원 공고 반영', policyIds: ['youth-monthly-rent'] },
        { text: '안심전세앱 위험진단의 민간 플랫폼 연계(2027년) 확대 상황 확인', policyIds: ['prevent-checkup'] },
        { text: '특별법 유효기간(2027-05-31) 종료 전 결정 신청 안내 강화', policyIds: ['fraud-victim-decision'] }
      ],
      pushes: [
        {
          target: '전체',
          title: '특별법 일몰까지 5개월',
          body: '피해자 결정 신청은 2027년 5월 31일까지입니다. 아직 접수하지 않았다면 경·공매 일정과 함께 계산하세요.'
        },
        {
          target: '월세 거주',
          title: '청년월세 2027년 모집을 기다리는 중',
          body: '모집이 열리면 복지로에서 신청할 수 있습니다. 소득·재산 서류를 미리 준비해 두면 접수 첫날 바로 낼 수 있어요.'
        }
      ]
    }
  ];

  return { QUARTERS: QUARTERS };
});
