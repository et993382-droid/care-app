/**
 * 늘품보물 — 정책 데이터 (2026 Q4 검수, 2026-12-15) · 늘품 시리즈 1번
 *
 * 구조 원칙
 *  - 모든 수치는 2026년 사업안내·공식 안내 페이지에서 확인한 값입니다. 출처는 docs/SOURCES.md.
 *  - regionType: 'welfare'(시·군·구 복지) | 'edu'(교육청) | 'national'(전국 공통)
 *  - localOverrides: regionType에 맞는 지역 키 + 'default'(필수). UI는 선택 지역 → default 순으로 표시.
 *  - docs[].type: 'required'(필수) | 'conditional'(해당 시) | 'check'(기관 확인)
 *  - 3개월 갱신 시: 수치(benefit/table) → docs → localOverrides → verifiedQuarter 순으로 손봅니다.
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

  var POLICIES =   [
    {
      "id": "dev_rehab",
      "supportType": "voucher",
      "status": "always",
      "name": "발달재활서비스",
      "categories": [
        "바우처",
        "재활치료"
      ],
      "stages": [
        "stage1",
        "stage2",
        "stage3",
        "stage4"
      ],
      "stageLabel": "만 18세 미만",
      "ageMin": 0,
      "ageMax": 17,
      "regTypes": [
        "registered",
        "unregistered"
      ],
      "incomeTypes": [
        "basic",
        "median120",
        "median180"
      ],
      "regionType": "welfare",
      "timing": "연중 · 지자체 1~2월 집중모집",
      "timingType": "urgent",
      "summary": "언어·감각·운동·놀이 재활치료비를 매달 바우처로 지원하는 대표 아동 바우처.",
      "benefit": "2026년 총 구매력은 소득 구간별 월 26·24·22·20·18만 원이고 본인부담은 면제·2·4·6·8만 원입니다. 정부 바우처 지원액은 총 구매력에서 본인부담을 뺀 금액입니다(보건복지부 안내 기준). 기준단가 회당 32,500원(50분) × 월 8회.",
      "highlights": [
        "월 18~26만 원 총 구매력"
      ],
      "channel": "동 주민센터 · 복지로",
      "officialUrl": "https://www.mohw.go.kr/menu.es?mid=a10710060600",
      "urlLabel": "보건복지부 발달재활서비스",
      "docs": [
        {
          "label": "사회보장급여(사회서비스이용권) 신청서",
          "type": "required"
        },
        {
          "label": "보호자 신분증",
          "type": "required"
        },
        {
          "label": "건강보험료 납부확인서 등 소득 확인 서류",
          "type": "required",
          "note": "건강보험료로 소득 구간을 가립니다."
        },
        {
          "label": "발달재활서비스 의뢰서 + 세부영역 검사자료",
          "type": "conditional",
          "note": "만 9세 미만 미등록 아동. 신청일 기준 6개월 이내 발급분."
        },
        {
          "label": "복지카드(장애인등록증)",
          "type": "conditional",
          "note": "등록 아동"
        },
        {
          "label": "국민행복카드(바우처 카드)",
          "type": "check",
          "note": "선정 후 카드사에서 발급"
        }
      ],
      "overlapTags": [
        "언어발달지원과 동시 이용 불가",
        "아동인지능력향상서비스 중복 불가"
      ],
      "ageRules": [
        "만 9세 미만은 등록 없이 의뢰서·검사자료로 신청, 만 9세가 되는 달까지 지원",
        "만 18세 도래 시 초·중·고·특수학교 재학 중이면 재학증명서로 만 20세까지 연장"
      ],
      "caution": "선정은 신청 달 다음 달 1일부터 시작되므로 매월 초에 신청해야 한 달을 아낍니다. 회당 단가가 높은 기관을 고르면 26만 원으로 받는 횟수가 줄어듭니다.",
      "table": {
        "title": "소득 구간별 바우처·본인부담 (2026)",
        "head": [
          "소득 구간(등급)",
          "바우처",
          "본인부담"
        ],
        "rows": [
          [
            "기초생활수급자(다형)",
            "월 26만 원",
            "면제"
          ],
          [
            "차상위계층(가형)",
            "월 24만 원",
            "2만 원"
          ],
          [
            "차상위 초과 ~ 중위 65%(나형)",
            "월 22만 원",
            "4만 원"
          ],
          [
            "중위 65% 초과 ~ 120%(라형)",
            "월 20만 원",
            "6만 원"
          ],
          [
            "중위 120% 초과 ~ 180%(마형)",
            "월 18만 원",
            "8만 원"
          ]
        ]
      },
      "verifiedQuarter": "2026 Q4",
      "localOverrides": {
        "seoul_dongjak": "동작구: 동 주민센터(상도·사당 등) 접수 후 구청 장애인복지과에서 선정. 연초 모집 공고는 동작구청 공지와 동 주민센터 게시판에서 확인.",
        "seoul_gwanak": "관악구: 동 주민센터 접수, 관악구청 장애인복지과 선정. 관내 제공기관은 사회서비스 전자바우처에서 검색.",
        "seoul_seocho": "서초구: 1~2월 정기모집 외 결원 시 수시 대기 순번 배정. 서초구청 사회복지과·동 주민센터 확인.",
        "gyeonggi_suwon": "수원시: 매년 1~2월 초 동 행정복지센터 집중 접수, 2월 말 선정 안내. 수원시청 장애인복지과 공고 확인.",
        "default": "전국 공통: 시·군·구 예산 범위에서 모집 일정이 달라 거주지 동 주민센터 공고를 확인해야 합니다."
      }
    },
    {
      "id": "child_allowance",
      "supportType": "cash",
      "status": "always",
      "name": "장애아동수당",
      "categories": [
        "현금지원"
      ],
      "stages": [
        "stage1",
        "stage2",
        "stage3",
        "stage4"
      ],
      "stageLabel": "만 18세 미만 (재학 시 20세 이하)",
      "ageMin": 0,
      "ageMax": 17,
      "regTypes": [
        "registered"
      ],
      "incomeTypes": [
        "basic"
      ],
      "regionType": "welfare",
      "timing": "상시 신청 · 매월 20일 지급",
      "timingType": "always",
      "summary": "저소득 등록 장애아동에게 매달 현금을 지급하는 소득보전 수당.",
      "benefit": "중증 22만 원(생계·의료) / 17만 원(주거·교육·차상위) / 9만 원(보장시설), 경증 11만 원 / 11만 원 / 3만 원. 매월 20일 지급(토·공휴일은 전일).",
      "highlights": [
        "월 최대 22만 원 현금"
      ],
      "channel": "동 주민센터 · 복지로",
      "officialUrl": "https://www.mohw.go.kr/menu.es?mid=a10710030200",
      "urlLabel": "보건복지부 장애수당·장애아동수당",
      "docs": [
        {
          "label": "사회보장급여 신청서",
          "type": "required"
        },
        {
          "label": "신분증, 지급받을 계좌 통장사본",
          "type": "required"
        },
        {
          "label": "소득·재산 확인 서류",
          "type": "conditional",
          "note": "수급·차상위 자격 확인"
        },
        {
          "label": "복지카드(장애인등록증)",
          "type": "check",
          "note": "행복e음으로 확인되면 생략 가능"
        }
      ],
      "overlapTags": [
        "장애인연금과 중복 불가",
        "기초생활보장 생계급여와는 별도 지급"
      ],
      "ageRules": [
        "만 18세 미만(학교 재학 시 20세 이하)까지",
        "만 18세 도래 시 장애인연금(중증)·장애수당(경증)으로 전환 신청"
      ],
      "caution": "수급·차상위 자격이 바뀌면 금액이 달라지므로 소득 변동 시 반드시 신고하세요. 18~20세 재학 중 중증이면 장애인연금과 선택 신청할 수 있습니다.",
      "verifiedQuarter": "2026 Q4",
      "localOverrides": {
        "seoul_dongjak": "동작구: 전국 기준 동일. 동 주민센터에서 신청하면 매월 20일 계좌로 입금됩니다.",
        "seoul_gwanak": "관악구: 전국 기준 동일. 18세 전환 대상자는 관악구청 장애인복지과에서 연금 상담을 함께 받을 수 있습니다.",
        "seoul_seocho": "서초구: 전국 기준 동일 적용.",
        "gyeonggi_suwon": "수원시: 전국 기준 동일 적용. 수원시청 장애인복지과에서 전환 상담 가능.",
        "default": "전국 공통 기준이 동일하게 적용됩니다."
      }
    },
    {
      "id": "childcare_fee",
      "supportType": "cash",
      "status": "always",
      "name": "장애아 보육료",
      "categories": [
        "보육"
      ],
      "stages": [
        "stage1",
        "stage2"
      ],
      "stageLabel": "만 12세 이하 미취학",
      "ageMin": 0,
      "ageMax": 11,
      "regTypes": [
        "registered",
        "unregistered"
      ],
      "incomeTypes": [
        "none",
        "basic",
        "median120",
        "median180"
      ],
      "regionType": "welfare",
      "timing": "입소 전·상시",
      "timingType": "always",
      "summary": "장애아 전담·통합 어린이집 보육료를 사실상 전액 지원(소득 무관).",
      "benefit": "1:3 반 편성 + 장애아 전담교사 배치 시 월 634,000원(부모부담 0원). 누리과정 3~5세 장애아도 동일. 조건 미충족 시 해당 반 보육료 상한액.",
      "highlights": [
        "월 634,000원 전액 지원"
      ],
      "channel": "동 주민센터 · 복지로 · 어린이집",
      "officialUrl": "https://central.childcare.go.kr/lcentral/d1_30000/d1_600058/d1_600320/d1_600323.jsp",
      "urlLabel": "중앙육아종합지원센터 장애아 보육료",
      "docs": [
        {
          "label": "보육료 지원 신청서(어린이집·주민센터)",
          "type": "required"
        },
        {
          "label": "복지카드",
          "type": "conditional",
          "note": "등록 아동"
        },
        {
          "label": "장애소견이 있는 의사진단서",
          "type": "conditional",
          "note": "5세 이하 미등록 아동. 신청일 전 2개월 내 발급분."
        },
        {
          "label": "특수교육대상자 진단·평가 결과 통지서",
          "type": "conditional",
          "note": "만 3~5세 특수교육대상자"
        },
        {
          "label": "취학유예 확인서",
          "type": "conditional",
          "note": "취학유예 아동"
        }
      ],
      "overlapTags": [
        "특수학교(유치부·초등과정) 이용 시 중복 불가",
        "방과후 보육료와 동시 지원 불가"
      ],
      "ageRules": [
        "원칙적으로 만 12세 이하 미취학 아동",
        "취학유예 시 복지카드 소지자는 만 6~12세, 특수교육대상자는 만 6~8세까지",
        "초등 취학 후에는 방과후 보육료로 전환"
      ],
      "caution": "1:3 반이 없거나 전담교사가 없으면 지원액이 크게 줄어듭니다. 입소 전에 어린이집에 반 편성과 교사 배치를 확인하세요.",
      "verifiedQuarter": "2026 Q4",
      "localOverrides": {
        "seoul_dongjak": "동작구: 동작구육아종합지원센터에서 장애아 전문·통합어린이집 현황과 입소 대기를 안내합니다.",
        "seoul_gwanak": "관악구: 관악구육아종합지원센터에서 관내 장애아 전담·통합 어린이집 목록을 확인할 수 있습니다.",
        "seoul_seocho": "서초구: 서초구육아종합지원센터에서 입소 대기와 보육료 연동을 안내합니다.",
        "gyeonggi_suwon": "수원시: 수원시육아종합지원센터에서 장애아 전문·통합어린이집 현황을 확인하세요.",
        "default": "전국 공통: 1:3 반 미편성 시설은 해당 반별 정부지원단가·수납한도액 기준으로 적용됩니다."
      }
    },
    {
      "id": "special_edu_placement",
      "supportType": "inkind",
      "status": "open",
      "name": "특수교육대상자 선정·배치",
      "categories": [
        "교육",
        "행정"
      ],
      "stages": [
        "stage2",
        "stage3",
        "stage4"
      ],
      "stageLabel": "만 3세 ~ 고등학교",
      "ageMin": 3,
      "ageMax": 18,
      "regTypes": [
        "registered",
        "unregistered"
      ],
      "incomeTypes": [
        "none",
        "basic",
        "median120",
        "median180"
      ],
      "regionType": "edu",
      "timing": "입학 전 해 6~10월 (지역별)",
      "timingType": "deadline",
      "summary": "특수학급·특수학교 배치를 받고 치료지원·통학비 등 관련서비스 자격을 얻는 관문.",
      "benefit": "특수학급·특수학교 배치, 치료지원·통학비·보조공학기기·방과후 자유수강권 등 관련서비스 자격 부여.",
      "highlights": [
        "배치 + 관련서비스 자격"
      ],
      "channel": "관할 교육지원청 특수교육지원센터",
      "officialUrl": "https://www.childcare.go.kr/?menuno=658",
      "urlLabel": "아이사랑 — 특수교육대상자 선정·배치·관련서비스",
      "docs": [
        {
          "label": "특수교육대상자 선정 신청서",
          "type": "required"
        },
        {
          "label": "진단·평가 의뢰서",
          "type": "required"
        },
        {
          "label": "의사 진단서 또는 소견서",
          "type": "conditional",
          "note": "장애 유형·정도에 따라 필요. 최근 발급분을 준비."
        },
        {
          "label": "기존 특수교육대상자 선정 통지서",
          "type": "conditional",
          "note": "기선정 아동"
        },
        {
          "label": "주민등록등본",
          "type": "check",
          "note": "거주지 확인용"
        }
      ],
      "overlapTags": [
        "복지부 장애 등록과 별개 심사",
        "특수학교 배치 시 장애아 보육료 중복 불가"
      ],
      "ageRules": [
        "유치원·중·고 입학 예정자는 입학 전 해 여름~가을 접수",
        "초등 입학 예정자는 지역별로 6~10월 접수, 10~12월 결과 안내(2027학년도: 수원 6월 접수·10월 중순 이후 결과, 서울 7~10월 접수·11월 말~12월 초 결과)",
        "기선정 아동도 재배치를 원하면 다시 신청"
      ],
      "caution": "접수 기간이 교육지원청마다 다르고 2~3주만 열리는 곳도 있습니다. 신규 신청자는 진단·평가 기간이 필요하므로 1~2달 먼저 상담하세요.",
      "verifiedQuarter": "2026 Q4",
      "localOverrides": {
        "gwangju_jeonnam_edu": "전남광주통합특별시교육청: 통합특별시교육청 관할 특수교육지원센터 공고에서 2027학년도 접수 기간과 서식을 확인하세요.",
        "seoul_edu": "서울시교육청: 2027학년도 특수학교 신입생 선정·배치 계획은 2026.7.3., 고등학교 입학 계획은 2026.8.26. 공고됐고 접수·결과 일정은 공고 첨부에 있습니다. 유·초·중은 교육지원청 특수교육지원센터별로 다릅니다.",
        "busan_edu": "부산시교육청: 2027학년도 선정·배치 계획이 시교육청(고등·특수학교, 2026.7.20.)과 서부·북부·남부교육지원청(7.24~7.29)에서 각각 공고됐습니다. 접수 기간은 해당 공고 첨부에서 확인하세요.",
        "daejeon_edu": "대전시교육청: 2027학년도 특수교육대상자 선정·배치 추진 계획(2026.6.10. 게시)이 대전특수교육원 자료실에 있습니다. 접수 기간은 계획 첨부에서 확인하세요.",
        "incheon_edu": "인천시교육청: 고등학교 입학은 시교육청이 일괄 접수합니다(2027학년도 2026.9.14~9.23 신청, 결과 11.2 발표 예정). 유·초·중은 교육지원청별이며, 특수교육지원센터 안내상 신규 신청 시기는 유치원 9월 중순, 중학교 11월 초, 초등학교 12월 초입니다(학년도 미표기 안내 기준).",
        "jeonbuk_edu": "전북도교육청: 고정 접수 기간 없이 보호자 또는 학교장이 진단평가 의뢰서를 센터에 수시로 제출합니다. 접수 후 센터가 30일 이내 진단·평가하고 결정을 보호자·학교에 통보합니다. 유·초·중은 관할 지역교육청, 고등은 도교육청에 접수합니다.",
        "jeju_edu": "제주도교육청: 고정 접수 기간 없이 보호자 직접 신청 또는 학교장 신청(보호자 사전동의)으로 접수합니다. 센터가 30일 이내 진단·평가하고 결정 후 2주 이내 보호자에게 서면 통지합니다. 제주시·서귀포시 교육지원청 특수교육지원센터가 담당합니다.",
        "gyeongbuk_edu": "경북도교육청: 유·초·중은 시·군 특수교육운영위원회 심의 후 지역 교육지원청이, 고등은 도 특수교육운영위원회 심의 후 도교육청이 통지합니다. 접수 시기는 교육지원청 특수교육지원센터 공고를 함께 확인하세요.",
        "dongjak_gwanak": "동작관악교육지원청: 2027학년도 초등 입학분은 2026.7.20~9.11 접수(유치원 소속은 원으로, 가정양육·어린이집은 특수교육지원센터에 사전 전화예약 후 방문), 진단·평가 7.20~9.30, 결과 2026년 12월 초.",
        "gangnam_seocho": "강남서초교육지원청: 초등 입학분 2026.7.20~10.2 접수, 결과 2026.11.30~12.4 안내(서울 남부교육지원청 공고 기준).",
        "suwon": "수원교육지원청: 2027학년도 초·중·특수학교 입학분 접수 2026.6.15~6.26(방문 현장접수), 초등 결과 2026.10.16 이후 안내.",
        "other_edu": "전국 공통: 관할 교육지원청 특수교육지원센터 홈페이지 공고에서 접수 기간과 서식을 확인하세요.",
        "default": "관할 교육지원청 특수교육지원센터 공고가 기준입니다."
      }
    },
    {
      "id": "family_care_support",
      "supportType": "inkind",
      "status": "always",
      "name": "장애아가족 양육지원",
      "categories": [
        "돌봄",
        "휴식"
      ],
      "stages": [
        "stage1",
        "stage2",
        "stage3",
        "stage4"
      ],
      "stageLabel": "만 18세 미만",
      "ageMin": 0,
      "ageMax": 17,
      "regTypes": [
        "registered"
      ],
      "incomeTypes": [
        "basic",
        "median120",
        "median180",
        "none"
      ],
      "regionType": "welfare",
      "timing": "연중 · 1~2월 집중 신청",
      "timingType": "always",
      "summary": "장애아돌보미를 집으로 보내 부모가 쉬거나 일할 수 있게 하는 돌봄·휴식 지원.",
      "benefit": "연 1,200시간(월 160시간 원칙) 돌보미 파견. 기준중위 120% 이하 무료, 초과 가구는 시간당 5,120원(40%), 1,200시간 초과분은 12,800원.",
      "highlights": [
        "연 1,200시간 돌보미"
      ],
      "channel": "동 주민센터 · 복지로",
      "officialUrl": "https://www.broso.or.kr/contents.do?menuId=0509000000",
      "urlLabel": "중앙장애아동·발달장애인지원센터 양육지원",
      "docs": [
        {
          "label": "사회복지서비스 신청서",
          "type": "required"
        },
        {
          "label": "개인정보 제공·활용 동의서",
          "type": "required"
        },
        {
          "label": "건강보험증 사본",
          "type": "required",
          "note": "가구원 확인"
        },
        {
          "label": "소득 증명 자료",
          "type": "conditional",
          "note": "중위 120% 초과 가구 본인부담 판정"
        }
      ],
      "overlapTags": [
        "장애인 활동지원·아이돌봄서비스와 중복 불가",
        "방과후활동서비스와는 중복 이용 가능"
      ],
      "ageRules": [
        "만 18세 미만 장애 정도가 심한 등록 장애아동",
        "선정 후 만 18세가 되어도 해당 사업연도 종료일까지 유지"
      ],
      "caution": "수행기관 배정 인원이 한정되어 대기가 생깁니다. 돌보미를 구하지 못한 달은 시간이 소진되지 않지만, 연간 1,200시간을 넘기면 전액 자부담입니다.",
      "verifiedQuarter": "2026 Q4",
      "localOverrides": {
        "seoul_dongjak": "동작구: 서울시 지정 수행기관(서울시장애인부모회 등)을 통해 돌보미를 연계합니다. 동 주민센터 접수.",
        "seoul_gwanak": "관악구: 서울시 지정 수행기관을 통해 신청·연계. 관악구청 장애인복지과에서 대기 현황을 확인할 수 있습니다.",
        "seoul_seocho": "서초구: 서울시 지정 수행기관 연계. 서초구청 사회복지과 접수.",
        "gyeonggi_suwon": "수원시: 경기도·수원시 지정 수행기관을 통해 돌보미를 배정합니다.",
        "default": "전국 공통: 시·도 지정 수행기관별 대기 현황이 다릅니다."
      }
    },
    {
      "id": "lang_dev",
      "supportType": "inkind",
      "status": "always",
      "name": "언어발달지원",
      "categories": [
        "바우처",
        "언어"
      ],
      "stages": [
        "stage2",
        "stage3"
      ],
      "stageLabel": "만 12세 미만 비장애아동",
      "ageMin": 0,
      "ageMax": 11,
      "regTypes": [
        "unregistered",
        "registered"
      ],
      "incomeTypes": [
        "basic",
        "median120"
      ],
      "regionType": "welfare",
      "timing": "연중 (매월 초 처리)",
      "timingType": "always",
      "summary": "장애 부모·조부모를 둔 비장애 아동에게 언어재활 바우처를 주는 지원.",
      "benefit": "총 24만 원 상당(바우처 24·22·20·18만 원 + 본인부담 면제~6만 원), 월 8회·회당 50분.",
      "highlights": [
        "월 18~24만 원 바우처"
      ],
      "channel": "동 주민센터 · 복지로",
      "officialUrl": "https://www.mohw.go.kr/menu.es?mid=a10710040300",
      "urlLabel": "보건복지부 언어발달지원",
      "docs": [
        {
          "label": "사회서비스이용권 신청서",
          "type": "required"
        },
        {
          "label": "보호자 신분증",
          "type": "required"
        },
        {
          "label": "부모(조부모)의 장애인등록 확인 서류",
          "type": "required",
          "note": "복지카드 사본 등"
        },
        {
          "label": "건강보험료 납부확인서",
          "type": "required",
          "note": "중위 120% 이하 판정"
        }
      ],
      "overlapTags": [
        "발달재활서비스·아동인지능력향상서비스와 중복 불가"
      ],
      "ageRules": [
        "만 12세 미만 비장애아동",
        "선정된 달의 다음 달부터 만 12세가 되는 달까지"
      ],
      "caution": "아동 본인은 비장애아동이어야 합니다. 논술·학습지 지도는 지원 대상이 아니며, 부모 양쪽 모두 등록장애인이면 우선 지원됩니다.",
      "table": {
        "title": "소득 구간별 바우처·본인부담 (2026)",
        "head": [
          "소득 구간(등급)",
          "바우처",
          "본인부담"
        ],
        "rows": [
          [
            "기초생활수급자(다형)",
            "월 24만 원",
            "면제"
          ],
          [
            "차상위계층(가형)",
            "월 22만 원",
            "2만 원"
          ],
          [
            "차상위 초과 ~ 중위 65%(나형)",
            "월 20만 원",
            "4만 원"
          ],
          [
            "중위 65% 초과 ~ 120%(라형)",
            "월 18만 원",
            "6만 원"
          ]
        ]
      },
      "verifiedQuarter": "2026 Q4",
      "localOverrides": {
        "seoul_dongjak": "동작구: 연초에 발달재활서비스와 함께 동 주민센터에서 통합 모집하는 경우가 많습니다.",
        "seoul_gwanak": "관악구: 동 주민센터 접수, 관악구청 장애인복지과 선정. 관내 제공기관은 전자바우처에서 조회.",
        "seoul_seocho": "서초구: 동 주민센터 접수, 예산 소진 시 대기.",
        "gyeonggi_suwon": "수원시: 동 행정복지센터 접수, 지자체 예산 소진 시 대기될 수 있습니다.",
        "default": "전국 공통: 기준중위소득 120% 이하 기준이 동일하게 적용됩니다."
      }
    },
    {
      "id": "activity_support",
      "supportType": "discount",
      "status": "always",
      "name": "장애인 활동지원",
      "categories": [
        "돌봄",
        "활동보조"
      ],
      "stages": [
        "stage3",
        "stage4"
      ],
      "stageLabel": "만 6~64세 등록장애인",
      "ageMin": 6,
      "ageMax": 64,
      "regTypes": [
        "registered"
      ],
      "incomeTypes": [
        "none",
        "basic",
        "median120",
        "median180"
      ],
      "regionType": "welfare",
      "timing": "만 6세 도래·상시",
      "timingType": "transition",
      "summary": "활동지원사가 일상·이동·사회활동을 돕는 대표 성인 돌봄 서비스(만 6세부터).",
      "benefit": "2026년 시간당 17,270원(심야·공휴일 25,900원). 월 60시간(15구간)~480시간(1구간), 한도 104만~829만 3천 원. 본인부담 면제(수급)~10%, 월 상한 216,200원.",
      "highlights": [
        "월 최대 480시간"
      ],
      "channel": "동 주민센터 · 복지로 · 국민연금공단",
      "officialUrl": "https://www.mohw.go.kr/menu.es?mid=a10710040700",
      "urlLabel": "보건복지부 장애인활동지원",
      "docs": [
        {
          "label": "사회보장급여(활동지원) 신청서",
          "type": "required"
        },
        {
          "label": "복지카드(장애인등록증)",
          "type": "required"
        },
        {
          "label": "서비스 지원 종합조사 수검",
          "type": "required",
          "note": "국민연금공단 조사원 방문 조사"
        },
        {
          "label": "소득 확인 서류",
          "type": "conditional",
          "note": "본인부담 구간 판정"
        }
      ],
      "overlapTags": [
        "방과후활동서비스와 시간 중복 제한",
        "장애아가족 양육지원과 중복 불가"
      ],
      "ageRules": [
        "만 6세 이상 65세 미만 등록장애인",
        "종합조사 42점 이상이어야 하며, 점수에 따라 15구간으로 나뉨",
        "만 65세 이후에는 노인장기요양보험으로 전환"
      ],
      "caution": "종합조사를 받을 때 실제 어려움을 구체적으로 설명해야 구간이 높게 나옵니다. 성인 주간활동 확장형과 함께 쓰면 활동지원 한도가 일부 줄어듭니다.",
      "table": {
        "title": "구간별 월 한도 예시 (2026)",
        "head": [
          "구간(종합점수)",
          "월 시간",
          "월 한도액"
        ],
        "rows": [
          [
            "1구간(465점 이상)",
            "480시간",
            "8,293,000원"
          ],
          [
            "5구간(345~375점)",
            "360시간",
            "6,221,000원"
          ],
          [
            "8구간(255~285점)",
            "270시간",
            "4,665,000원"
          ],
          [
            "12구간(135~165점)",
            "150시간",
            "2,593,000원"
          ],
          [
            "15구간(42~75점)",
            "60시간",
            "1,040,000원"
          ]
        ]
      },
      "verifiedQuarter": "2026 Q4",
      "localOverrides": {
        "seoul_dongjak": "동작구: 국비 기본급여 외 동작구 추가 지원 여부는 동작구청 장애인복지과에 확인하세요.",
        "seoul_gwanak": "관악구: 국민연금공단 종합조사 결과에 따라 구 추가 시간을 연계하는 경우가 있습니다.",
        "seoul_seocho": "서초구: 기본 국비 시간 외 지자체 추가 지원은 서초구청 복지과 확인.",
        "gyeonggi_suwon": "수원시: 수원시 추가 지원 여부와 제공기관은 수원시청 장애인복지과에서 안내합니다.",
        "default": "전국 공통: 2026년 단가 17,270원 기준이 동일하게 적용됩니다."
      }
    },
    {
      "id": "afterschool_activity",
      "supportType": "voucher",
      "status": "always",
      "name": "청소년 발달장애인 방과후활동서비스",
      "categories": [
        "바우처",
        "방과후"
      ],
      "stages": [
        "stage3",
        "stage4"
      ],
      "stageLabel": "만 6~18세 미만 (재학 시 연장)",
      "ageMin": 6,
      "ageMax": 17,
      "regTypes": [
        "registered"
      ],
      "incomeTypes": [
        "none",
        "basic",
        "median120",
        "median180"
      ],
      "regionType": "welfare",
      "timing": "만 6세 도래·상시",
      "timingType": "transition",
      "summary": "하교 후 소그룹 취미·자립·체험 활동을 월 66시간 이용권으로 지원.",
      "benefit": "월 66시간 바우처(시간당 17,270원), 본인부담 0원. 월~토 09~21시, 하루 최대 9시간.",
      "highlights": [
        "월 66시간 · 본인부담 0원"
      ],
      "channel": "동 주민센터 · 복지로",
      "officialUrl": "https://www.mohw.go.kr/menu.es?mid=a10710041200",
      "urlLabel": "보건복지부 청소년 발달장애인 방과후활동서비스",
      "docs": [
        {
          "label": "사회서비스이용권 신청서",
          "type": "required"
        },
        {
          "label": "바우처카드(국민행복카드) 발급 신청서",
          "type": "required",
          "note": "신규 신청자"
        },
        {
          "label": "유사 서비스 이용 확인서",
          "type": "required"
        },
        {
          "label": "재학증명서",
          "type": "conditional",
          "note": "만 18세 이상 재학생"
        },
        {
          "label": "장애 정도 확인 서류",
          "type": "check",
          "note": "행복e음 확인이 어려울 때"
        }
      ],
      "overlapTags": [
        "지역아동센터·다함께돌봄·청소년방과후아카데미 중복 불가",
        "장애인 주간보호·주간활동서비스와 중복 불가",
        "초등돌봄교실·특수학교 종일반 이용자 제외"
      ],
      "ageRules": [
        "만 6세 이상 18세 미만 등록 지적·자폐성 장애인",
        "만 18세 이상 재학생은 재학증명서를 내고 방과후활동과 주간활동(단축형·기본형) 중 하나를 선택"
      ],
      "caution": "월 66시간은 이용권일 뿐 매일 고정 시간이 아닙니다. 제공기관 정원·프로그램에 따라 실제 이용표가 달라지고, 점심·송영비는 별도인 경우가 있습니다.",
      "verifiedQuarter": "2026 Q4",
      "localOverrides": {
        "seoul_dongjak": "동작구: 관내 지정 제공기관(우리공감, 상상동네 동작지점 등)에 등록 후 이용. 동 주민센터 접수.",
        "seoul_gwanak": "관악구: 관악사회서비스센터, 상상동네 관악지점 등 관내 제공기관에 등록. 고학년만 받는 기관이 있어 초1 수용 여부는 전화 확인이 필요합니다.",
        "seoul_seocho": "서초구: 관내 지정 제공기관 목록은 서초구청 장애인복지과 또는 전자바우처에서 확인.",
        "gyeonggi_suwon": "수원시: 관내 제공기관 목록을 수원시청 장애인복지과 또는 전자바우처에서 확인하세요.",
        "default": "전국 공통: 월 66시간·본인부담 0원 기준이 동일하며, 제공기관은 시·군·구가 지정합니다."
      }
    },
    {
      "id": "afterschool_childcare",
      "supportType": "inkind",
      "status": "always",
      "name": "방과후 보육료",
      "categories": [
        "보육"
      ],
      "stages": [
        "stage3"
      ],
      "stageLabel": "만 12세 이하 취학",
      "ageMin": 6,
      "ageMax": 12,
      "regTypes": [
        "registered",
        "unregistered"
      ],
      "incomeTypes": [
        "none",
        "basic",
        "median120",
        "median180"
      ],
      "regionType": "welfare",
      "timing": "초등 입학 후·상시",
      "timingType": "always",
      "summary": "초등 취학 후 어린이집 방과후 과정을 쓰면 보육료를 절반 수준으로 지원.",
      "benefit": "1:3 반 + 보수교육 이수 교사 배치 시 월 317,000원(장애아보육료의 50%). 일 4시간 이상·월 출석 11일 이상이면 100% 지원. 방학 중 종일 이용 시 별도 산정.",
      "highlights": [
        "월 317,000원"
      ],
      "channel": "동 주민센터 · 복지로",
      "officialUrl": "https://central.childcare.go.kr",
      "urlLabel": "중앙육아종합지원센터",
      "docs": [
        {
          "label": "보육료 지원 신청서",
          "type": "required"
        },
        {
          "label": "복지카드 또는 특수교육대상자 진단·평가 결과 통지서",
          "type": "required"
        },
        {
          "label": "재학증명서",
          "type": "check",
          "note": "초등 재학 확인"
        }
      ],
      "overlapTags": [
        "특수학교 초등과정 이용 시 중복 불가",
        "장애아 보육료와 동시 지원 불가"
      ],
      "ageRules": [
        "만 12세 이하 취학 장애아동",
        "특수교육대상자는 만 8세까지 방과후 보육료 지원 가능"
      ],
      "caution": "어린이집 도착부터 마친 시간까지만 이용시간으로 계산됩니다(셔틀 시간 제외). 일 4시간 미만은 출석일로 인정되지 않습니다.",
      "verifiedQuarter": "2026 Q4",
      "localOverrides": {
        "seoul_dongjak": "동작구: 방학 중 일 8시간 이상 이용 시 추가 지원이 자동 반영됩니다.",
        "seoul_gwanak": "관악구: 초등 입학 후 방과후 보육료 자격 전환을 동 주민센터에서 신청하세요.",
        "seoul_seocho": "서초구: 자격 전환 신청은 동 주민센터, 실제 지원은 어린이집 보육료 청구로 처리됩니다.",
        "gyeonggi_suwon": "수원시: 초등 입학 후 자격 전환 신청 필요. 수원시육아종합지원센터 안내 참고.",
        "default": "전국 공통: 1:3 반 기준 월 317,000원."
      }
    },
    {
      "id": "special_edu_services",
      "supportType": "inkind",
      "status": "always",
      "name": "특수교육 관련서비스 (치료·통학·방과후)",
      "categories": [
        "교육",
        "치료"
      ],
      "stages": [
        "stage3",
        "stage4"
      ],
      "stageLabel": "특수교육대상 학생",
      "ageMin": 6,
      "ageMax": 18,
      "regTypes": [
        "registered",
        "unregistered"
      ],
      "incomeTypes": [
        "none",
        "basic",
        "median120",
        "median180"
      ],
      "regionType": "edu",
      "timing": "매년 3월 집중 신청",
      "timingType": "urgent",
      "summary": "학교에서 받는 치료지원 바우처, 통학비, 방과후 자유수강권 등 관련서비스.",
      "benefit": "치료지원 바우처(교육청별 월 한도), 통학비(대중교통·특수차량 등 실비), 방과후 자유수강권, 보조공학기기 지원.",
      "highlights": [
        "치료지원 + 통학비"
      ],
      "channel": "재학 학교 특수학급 · 교육지원청",
      "officialUrl": "https://www.childcare.go.kr/?menuno=658",
      "urlLabel": "아이사랑 — 특수교육 관련서비스(치료·통학·지원)",
      "docs": [
        {
          "label": "관련서비스 지원 신청서",
          "type": "required",
          "note": "학교 특수학급에 제출"
        },
        {
          "label": "통학비 청구용 영수증·출석확인서",
          "type": "conditional",
          "note": "통학비 신청 시"
        },
        {
          "label": "치료기관 계약서·치료계획서",
          "type": "conditional",
          "note": "치료지원 신청 시"
        },
        {
          "label": "특수교육대상자 선정 통지서",
          "type": "check"
        }
      ],
      "overlapTags": [
        "발달재활서비스와 같은 치료 항목은 교육청 지침에 따라 조정",
        "당월 미사용 바우처는 소멸되는 경우가 많음"
      ],
      "ageRules": [
        "특수교육대상자로 선정된 학생",
        "고등학교 졸업 후에는 성인 서비스로 전환"
      ],
      "caution": "교육청마다 카드 이름과 한도가 다르고, 당월 미사용분이 소멸되는 곳이 많습니다. 학기 초에 학교 특수학급 담임과 신청 일정을 맞추세요.",
      "verifiedQuarter": "2026 Q4",
      "localOverrides": {
        "dongjak_gwanak": "동작관악교육지원청: 매년 3월 학교·지원청 안내에 따라 치료지원·통학비를 일괄 신청. 동작관악특수교육지원센터 공지 확인.",
        "gangnam_seocho": "강남서초교육지원청: 3월 신학기 안내에 따라 치료지원 카드 사용처와 월 한도를 확인하세요.",
        "suwon": "수원교육지원청: 학교를 통해 신청하며, 경기도교육청 치료지원 전용카드 사용처를 확인해야 합니다.",
        "other_edu": "전국 공통: 소속 학교 특수학급 담임교사와 3월 신청 일정을 확인하세요.",
        "default": "재학 학교 특수학급이 신청 창구입니다."
      }
    },
    {
      "id": "adult_transition",
      "supportType": "inkind",
      "status": "always",
      "name": "성인기 전환 (주간활동·장애인연금)",
      "categories": [
        "성인전환",
        "현금지원"
      ],
      "stages": [
        "stage4"
      ],
      "stageLabel": "만 18세 이상",
      "ageMin": 18,
      "ageMax": 99,
      "regTypes": [
        "registered"
      ],
      "incomeTypes": [
        "basic",
        "median120",
        "median180",
        "none"
      ],
      "regionType": "welfare",
      "timing": "만 18세 도래·졸업 전",
      "timingType": "transition",
      "summary": "고교 졸업 전후로 주간활동·연금·수당으로 갈아타는 성인 전환 묶음.",
      "benefit": "성인 주간활동 월 132/176시간, 장애인연금 2026년 최대 439,700원(기초 349,700 + 부가 90,000), 경증 장애수당 월 6만 원.",
      "highlights": [
        "연금 월 최대 43.9만 원"
      ],
      "channel": "동 주민센터 · 복지로",
      "officialUrl": "https://www.bokjiro.go.kr",
      "urlLabel": "복지로 (성인 전환 서비스)",
      "docs": [
        {
          "label": "사회보장급여 신청서",
          "type": "required"
        },
        {
          "label": "졸업·재학 확인서",
          "type": "conditional",
          "note": "재학 연장 또는 졸업 확인"
        },
        {
          "label": "소득·재산 신고서",
          "type": "required",
          "note": "연금·수당 자격 심사"
        },
        {
          "label": "복지카드",
          "type": "required"
        }
      ],
      "overlapTags": [
        "장애아동수당·청소년 방과후활동과 연속 수급 불가",
        "주간활동과 방과후활동은 중복 불가",
        "장애인연금과 장애수당 중복 불가"
      ],
      "ageRules": [
        "만 18세가 되면 아동 서비스가 끝나므로 6개월 전부터 전환 상담",
        "재학 중이면 재학증명서로 방과후활동·발달재활을 만 20세까지 연장",
        "만 65세 이후 활동지원은 노인장기요양으로 이동"
      ],
      "caution": "전환 신청을 늦추면 수당·연금이 끊기는 공백이 생깁니다. 고3 2학기에는 주간활동 제공기관 상담과 연금 모의계산을 함께 하세요.",
      "verifiedQuarter": "2026 Q4",
      "localOverrides": {
        "seoul_dongjak": "동작구: 만 18세 전후 동작구청 장애인복지과에서 전환 상담. 관내 주간활동 제공기관 배정은 대기가 있습니다.",
        "seoul_gwanak": "관악구: 고3 2학기부터 관내 주간활동 제공기관 사전 상담을 권장합니다.",
        "seoul_seocho": "서초구: 서초구청 복지과에서 연금·수당 전환 신청과 주간활동 배정을 함께 상담.",
        "gyeonggi_suwon": "수원시: 수원시청 장애인복지과에서 성인 전환 상담과 주간활동 배정을 진행합니다.",
        "default": "전국 공통: 만 18세 도래 시 아동수당 → 성인 연금·수당 전환 신청이 필수입니다."
      }
    },
    {
      "id": "emergency_care",
      "supportType": "discount",
      "status": "always",
      "name": "발달장애인 긴급돌봄",
      "categories": [
        "돌봄",
        "긴급"
      ],
      "stages": [
        "stage3",
        "stage4"
      ],
      "stageLabel": "만 6~64세 등록 발달장애인",
      "ageMin": 6,
      "ageMax": 64,
      "regTypes": [
        "registered"
      ],
      "incomeTypes": [
        "none",
        "basic",
        "median120",
        "median180"
      ],
      "regionType": "welfare",
      "timing": "상시 (3일 전 예약, 긴급 시 당일)",
      "timingType": "always",
      "summary": "보호자가 입원·경조사·소진으로 돌볼 수 없을 때 24시간 맡아주는 돌봄.",
      "benefit": "1회 1~7일, 연 최대 30일. 1일 3만 원(이용료 1.5만 + 식비 1.5만). 기초수급·차상위는 이용료 면제(식비 1.5만 원은 부담).",
      "highlights": [
        "연 30일 24시간 돌봄"
      ],
      "channel": "평일 주간 지역발달장애인지원센터 / 야간·주말 긴급돌봄센터",
      "officialUrl": "https://www.broso.or.kr",
      "urlLabel": "중앙장애아동·발달장애인지원센터",
      "docs": [
        {
          "label": "복지카드",
          "type": "required"
        },
        {
          "label": "주민등록등본(가족관계 확인)",
          "type": "required"
        },
        {
          "label": "이용사유 증빙서류",
          "type": "required",
          "note": "입원·진료 확인서, 경조사 안내문 등"
        },
        {
          "label": "건강 관련 서류",
          "type": "conditional",
          "note": "센터가 요청하는 경우"
        }
      ],
      "overlapTags": [
        "장애인 거주시설 입소자 제외",
        "전문 의료지원이 필요한 경우 제외"
      ],
      "ageRules": [
        "만 6세 이상 65세 미만 등록 지적·자폐성 장애인",
        "2027.3.30부터 법정 제도로 전환(이용 일수·본인부담은 장관 고시로 확정 예정)"
      ],
      "caution": "1회 이용 후 15일이 지나야 재입소할 수 있고, 정신적 소진은 이용 7일 전부터 예약됩니다. 만실이면 타 지역 센터 연계를 문의하세요.",
      "table": {
        "title": "이용료 (2026)",
        "head": [
          "구분",
          "이용료",
          "식비",
          "합계"
        ],
        "rows": [
          [
            "일반",
            "15,000원",
            "15,000원",
            "30,000원"
          ],
          [
            "기초수급·차상위",
            "면제",
            "15,000원",
            "15,000원"
          ]
        ]
      },
      "verifiedQuarter": "2026 Q4",
      "localOverrides": {
        "seoul_dongjak": "동작구: 평일 주간은 서울발달장애인지원센터(02-2135-3635), 야간·주말은 서울 발달장애인 긴급돌봄센터로 문의.",
        "seoul_gwanak": "관악구: 동일하게 서울발달장애인지원센터를 통해 접수. 당일 입소는 긴급돌봄센터로 직접 연락.",
        "seoul_seocho": "서초구: 서울발달장애인지원센터 접수 후 센터 배정.",
        "gyeonggi_suwon": "수원시: 경기도발달장애인지원센터와 경기도 긴급돌봄센터를 통해 접수합니다.",
        "default": "전국 공통: 지역발달장애인지원센터(1800-5921)에서 관할 센터를 안내합니다."
      }
    },
    {
      "id": "dev_checkup",
      "supportType": "inkind",
      "status": "open",
      "name": "영유아 발달 정밀검사비",
      "categories": [
        "의료",
        "조기발견"
      ],
      "stages": [
        "stage1",
        "stage2"
      ],
      "stageLabel": "영유아 건강검진 심화평가 권고",
      "ageMin": 0,
      "ageMax": 5,
      "regTypes": [
        "unregistered",
        "registered"
      ],
      "incomeTypes": [
        "none",
        "basic",
        "median120",
        "median180"
      ],
      "regionType": "national",
      "timing": "검진 후 1년 내 검사 · 다음 해 6월 말까지 청구",
      "timingType": "deadline",
      "summary": "영유아 건강검진에서 \"심화평가 권고\"를 받으면 발달 정밀검사비를 지원.",
      "benefit": "정밀검사비 건강보험 최대 20만 원, 기초수급·차상위 최대 40만 원(검사·진찰료, 비급여 포함).",
      "highlights": [
        "최대 20~40만 원"
      ],
      "channel": "보건소 · 정부24",
      "officialUrl": "https://www.gov.kr",
      "urlLabel": "정부24 (영유아 발달 정밀검사비)",
      "docs": [
        {
          "label": "영유아 건강검진 결과통보서",
          "type": "required",
          "note": "\"심화평가 권고\" 표시된 것"
        },
        {
          "label": "발달 정밀검사 결과통보서 또는 진단서",
          "type": "required",
          "note": "전문의 검사항목·결과 기록 필수"
        },
        {
          "label": "진료비 영수증 원본 + 세부내역서",
          "type": "required"
        },
        {
          "label": "청구서, 통장사본",
          "type": "required",
          "note": "보건소 비치 서식"
        },
        {
          "label": "수급·차상위 증빙",
          "type": "conditional",
          "note": "40만 원 한도 적용 시"
        }
      ],
      "overlapTags": [
        "동일 유형 발달장애로 이미 등록된 아동은 제외",
        "치료비·진단서 발급비는 제외"
      ],
      "ageRules": [
        "해당 차수 영유아 건강검진을 받은 날부터 1년 이내 검사",
        "검사한 해의 다음 연도 6월 말까지 신청"
      ],
      "caution": "검사기관이 상급기관에 위탁해 센터 명의로 발급한 간이영수증은 인정되지 않습니다. 건강보험공단의 \"영유아 발달정밀검사 의료기관\"인지 먼저 확인하세요.",
      "verifiedQuarter": "2026 Q4",
      "localOverrides": {
        "seoul_dongjak": "동작구: 동작구보건소 모자보건실에 청구. 검진 결과통보서와 검사 결과통보서를 함께 지참.",
        "seoul_gwanak": "관악구: 관악구보건소 모자보건팀에 방문 청구하거나 정부24로 신청.",
        "seoul_seocho": "서초구: 서초구보건소 모자보건실 접수.",
        "gyeonggi_suwon": "수원시: 거주지 보건소(권선·장안 등) 모자보건실에 청구.",
        "default": "전국 공통: 주소지 관할 보건소에 청구하며, 지자체별로 정부24 온라인 신청도 가능합니다."
      }
    },
    {
      "id": "parent_counseling",
      "supportType": "inkind",
      "status": "always",
      "name": "발달장애인 부모상담지원",
      "categories": [
        "심리상담"
      ],
      "stages": [
        "stage1",
        "stage2",
        "stage3",
        "stage4"
      ],
      "stageLabel": "지적·자폐성 자녀의 부모·보호자",
      "ageMin": 0,
      "ageMax": 99,
      "regTypes": [
        "registered",
        "unregistered"
      ],
      "incomeTypes": [
        "none",
        "basic",
        "median120",
        "median180"
      ],
      "regionType": "welfare",
      "timing": "연중",
      "timingType": "always",
      "summary": "발달장애 자녀를 키우는 부모에게 12개월 심리상담 바우처를 지원.",
      "benefit": "심리상담 바우처 월 16만 원(총 20만 원), 12개월(1회 12개월 연장 가능). 회당 50~100분·월 3~4회.",
      "highlights": [
        "월 16만 원 상담"
      ],
      "channel": "동 주민센터 · 복지로",
      "officialUrl": "https://www.mohw.go.kr/menu.es?mid=a10710040500",
      "urlLabel": "보건복지부 발달장애인 부모상담지원",
      "docs": [
        {
          "label": "사회서비스이용권 신청서",
          "type": "required"
        },
        {
          "label": "신분증",
          "type": "required"
        },
        {
          "label": "발달재활서비스 의뢰서 또는 최근 6개월 이내 의사소견서·진단서",
          "type": "conditional",
          "note": "만 9세 미만 미등록 자녀"
        },
        {
          "label": "복지카드",
          "type": "conditional",
          "note": "등록 자녀"
        }
      ],
      "overlapTags": [
        "부모가 각각 신청 가능(부모 동시 지원)",
        "유사 심리상담 바우처와 중복 불가"
      ],
      "ageRules": [
        "자녀 나이 제한 없음(영유아~성인)",
        "만 9세 미만 미등록은 의뢰서·소견서로 대체, 만 9세가 되는 달까지"
      ],
      "caution": "상담은 12개월을 기본으로 하되 필요하면 1회(12개월) 연장됩니다. 본인부담금(4천~4만 원)은 기관에 직접 내야 바우처가 유지됩니다.",
      "verifiedQuarter": "2026 Q4",
      "localOverrides": {
        "seoul_dongjak": "동작구: 동 주민센터 접수. 관내 장애인복지관·상담기관 중 바우처 제공기관을 선택해 계약합니다.",
        "seoul_gwanak": "관악구: 동 주민센터 접수 후 관내 제공기관과 상담 계획을 수립합니다.",
        "seoul_seocho": "서초구: 동 주민센터 접수, 제공기관은 전자바우처에서 검색.",
        "gyeonggi_suwon": "수원시: 동 행정복지센터 접수. 수원시 장애인복지관 등 제공기관과 연계.",
        "default": "전국 공통: 연중 신청, 매월 27일까지 선정되면 다음 달 바우처가 생성됩니다."
      }
    },
    {
      "id": "parent_education",
      "supportType": "inkind",
      "status": "always",
      "name": "부모교육·가족휴식 지원",
      "categories": [
        "가족지원",
        "교육"
      ],
      "stages": [
        "stage1",
        "stage2",
        "stage3",
        "stage4"
      ],
      "stageLabel": "발달장애인 가족",
      "ageMin": 0,
      "ageMax": 99,
      "regTypes": [
        "registered",
        "unregistered"
      ],
      "incomeTypes": [
        "none",
        "basic",
        "median120",
        "median180"
      ],
      "regionType": "welfare",
      "timing": "연중 (과정별 모집)",
      "timingType": "always",
      "summary": "시기별 부모교육과 가족 힐링캠프·테마여행을 지역센터에서 제공.",
      "benefit": "영유아기 부모교육(0~9세), 성인전환기 진로상담·코칭(12~18세), 성인권 교육, 가족휴식(힐링캠프·테마여행·자율여행) 무료 또는 실비 지원.",
      "highlights": [
        "부모교육 + 가족여행"
      ],
      "channel": "지역발달장애인지원센터 · 수행기관",
      "officialUrl": "https://www.broso.or.kr/contents.do?menuId=0504000000",
      "urlLabel": "중앙장애아동·발달장애인지원센터 부모교육지원사업",
      "docs": [
        {
          "label": "참가 신청서",
          "type": "required",
          "note": "센터 모집 공고별 서식"
        },
        {
          "label": "복지카드 또는 발달재활서비스 의뢰서",
          "type": "conditional",
          "note": "미등록 영유아"
        },
        {
          "label": "가족관계 확인 서류",
          "type": "check",
          "note": "가족휴식 신청 시"
        }
      ],
      "overlapTags": [
        "가족휴식은 기관별 모집 인원 제한",
        "부모상담지원과 별개로 함께 이용 가능"
      ],
      "ageRules": [
        "영유아기 부모교육: 자녀 만 0~9세",
        "성인전환기 진로상담·코칭: 자녀 만 12~18세",
        "성인권 교육: 전 연령(당사자·부모·형제)"
      ],
      "caution": "교육·여행 일정은 센터마다 분기별로 다르게 열립니다. 원하는 과정은 지역센터 홈페이지 모집 공고를 직접 확인해야 합니다.",
      "verifiedQuarter": "2026 Q4",
      "localOverrides": {
        "seoul_dongjak": "동작구: 서울발달장애인지원센터(02-2135-3635) 교육 일정 확인. 가족휴식은 서울시 수행기관 공고 참고.",
        "seoul_gwanak": "관악구: 서울발달장애인지원센터 교육·상담 신청, 가족휴식은 수행기관별 모집.",
        "seoul_seocho": "서초구: 서울발달장애인지원센터 일정 확인 후 신청.",
        "gyeonggi_suwon": "수원시: 경기도발달장애인지원센터(031-548-1393) 교육·가족휴식 일정 확인.",
        "default": "전국 공통: 거주지 지역발달장애인지원센터에서 과정별 모집 일정을 안내합니다."
      }
    },
    {
      "id": "assistive_device",
      "supportType": "voucher",
      "status": "always",
      "name": "장애인 보조기기 (교부·건강보험)",
      "categories": [
        "보조기기",
        "의료"
      ],
      "stages": [
        "stage1",
        "stage2",
        "stage3",
        "stage4"
      ],
      "stageLabel": "등록장애인",
      "ageMin": 0,
      "ageMax": 99,
      "regTypes": [
        "registered"
      ],
      "incomeTypes": [
        "none",
        "basic",
        "median120",
        "median180"
      ],
      "regionType": "national",
      "timing": "상시 (교부는 예산 범위)",
      "timingType": "always",
      "summary": "의사소통·자세·이동 보조기기를 무료 교부하거나 건강보험으로 값을 깎아줍니다.",
      "benefit": "교부: 수급·차상위 연 200만 원 한도·최대 3품목(2026년 46품목). 건강보험: 88품목 기준액의 90%(차상위 100%), 의료급여 100%.",
      "highlights": [
        "연 200만 원 보조기기"
      ],
      "channel": "동 주민센터 · 복지로 · 국민건강보험공단",
      "officialUrl": "https://www.nhis.or.kr/nhis/policy/wbhada10900m01.do",
      "urlLabel": "국민건강보험 장애인보조기기 급여",
      "docs": [
        {
          "label": "보조기기 교부 신청서",
          "type": "required",
          "note": "수급·차상위 교부 사업"
        },
        {
          "label": "복지카드",
          "type": "required"
        },
        {
          "label": "보조기기 처방전",
          "type": "conditional",
          "note": "건강보험 급여 품목(전동휠체어 등)"
        },
        {
          "label": "보조기기 검수확인서",
          "type": "conditional",
          "note": "일부 품목"
        },
        {
          "label": "세금계산서·카드전표",
          "type": "conditional",
          "note": "급여비 청구 시"
        }
      ],
      "overlapTags": [
        "동일 보조기기는 내구연한 내 1회",
        "교부 사업과 건강보험 급여는 품목·대상이 다름"
      ],
      "ageRules": [
        "나이 제한 없음(등록장애인)",
        "성장에 따라 자세보조용구·의지 재교부 가능(내구연한 기준)"
      ],
      "caution": "건강보험 급여는 공단에 등록된 업소에서 사야 합니다. 사전 승인 품목(전동휠체어·자세보조용구 등)은 승인 없이 사면 급여가 안 됩니다.",
      "verifiedQuarter": "2026 Q4",
      "localOverrides": {
        "seoul_other": "서울: 서울시 보조기기센터는 동남·동북·서남·서북 4개 권역으로 운영되며 대표 번호가 없습니다. 전국 보조기기 콜센터(1670-5529)에서 담당 권역을 안내받으세요.",
        "busan": "부산: 부산광역시보조기기센터에서 보조기기 상담을 받을 수 있습니다. 직통 번호는 확인하지 못했으니 전국 보조기기 콜센터(1670-5529)로 문의하세요.",
        "daegu": "대구: 대구광역시보조기기센터 (053-650-8340)에서 보조기기 상담을 받을 수 있습니다. 전국 콜센터는 1670-5529입니다.",
        "incheon": "인천: 인천광역시보조기기센터 (032-540-8989)에서 보조기기 상담을 받을 수 있습니다. 전국 콜센터는 1670-5529입니다.",
        "daejeon": "대전: 대전광역시보조기기센터 (042-338-2980)에서 보조기기 상담을 받을 수 있습니다. 전국 콜센터는 1670-5529입니다.",
        "ulsan": "울산: 울산광역시보조기기센터 (052-267-5529)에서 보조기기 상담을 받을 수 있습니다. 전국 콜센터는 1670-5529입니다.",
        "sejong": "세종: 세종특별자치시보조기기센터에서 보조기기 상담을 받을 수 있습니다. 직통 번호는 확인하지 못했으니 전국 보조기기 콜센터(1670-5529)로 문의하세요.",
        "gyeonggi_other": "경기: 경기도보조기기센터는 남부(수원)와 북부(양주) 2곳에서 운영합니다(남부 031-295-7363, 북부 031-852-7363). 전국 콜센터는 1670-5529입니다.",
        "gangwon": "강원: 강원특별자치도보조기기센터 (033-248-7751)에서 보조기기 상담을 받을 수 있습니다. 전국 콜센터는 1670-5529입니다.",
        "chungbuk": "충북: 충청북도보조기기센터에서 보조기기 상담을 받을 수 있습니다. 직통 번호는 확인하지 못했으니 전국 보조기기 콜센터(1670-5529)로 문의하세요.",
        "chungnam": "충남: 충청남도보조기기센터 (041-415-2861)에서 보조기기 상담을 받을 수 있습니다. 전국 콜센터는 1670-5529입니다.",
        "jeonbuk": "전북: 전북특별자치도보조기기센터에서 보조기기 상담을 받을 수 있습니다. 직통 번호는 확인하지 못했으니 전국 보조기기 콜센터(1670-5529)로 문의하세요.",
        "gyeongbuk": "경북: 경상북도보조기기센터 (053-850-5800)에서 보조기기 상담을 받을 수 있습니다. 전국 콜센터는 1670-5529입니다.",
        "gyeongnam": "경남: 경상남도보조기기센터 (055-237-8242)에서 보조기기 상담을 받을 수 있습니다. 전국 콜센터는 1670-5529입니다.",
        "jeju": "제주: 제주특별자치도보조기기센터 (064-753-9997)에서 보조기기 상담을 받을 수 있습니다. 전국 콜센터는 1670-5529입니다.",
        "seoul_dongjak": "동작구: 교부 사업은 동 주민센터 또는 복지로에서 신청(2026년부터 복지로 온라인 신청 가능). 품목 상담은 지역보조기기센터 1670-5529.",
        "seoul_gwanak": "관악구: 동 주민센터 접수. 건강보험 급여는 국민건강보험공단 관할 지사에서 승인.",
        "seoul_seocho": "서초구: 동 주민센터 접수 또는 복지로 신청.",
        "gyeonggi_suwon": "수원시: 동 행정복지센터 접수. 경기도 지역보조기기센터에서 품목 상담.",
        "default": "전국 공통: 교부는 읍·면·동, 건강보험 급여는 공단 지사에서 처리합니다.",
        "gwangju_jeonnam": "전남광주통합특별시: 광주 지역은 광주광역시보조기기센터(062-613-9365), 전남 지역은 전라남도보조기기센터(순천제일대학교 운영, 061-740-1501)에서 보조기기 상담을 받을 수 있습니다. 전국 콜센터는 1670-5529입니다."
      }
    },
    {
      "id": "incontinence_supplies",
      "supportType": "voucher",
      "status": "always",
      "name": "신변처리용품(기저귀) 구입비 지원",
      "categories": [
        "생활지원",
        "지자체"
      ],
      "stages": [
        "stage2",
        "stage3",
        "stage4"
      ],
      "stageLabel": "만 3~64세 뇌병변장애인",
      "ageMin": 3,
      "ageMax": 64,
      "regTypes": [
        "registered"
      ],
      "incomeTypes": [
        "none",
        "basic",
        "median120",
        "median180"
      ],
      "regionType": "welfare",
      "timing": "상시 등록 · 분기별 지급",
      "timingType": "always",
      "summary": "기저귀·패드·깔개매트 등 신변처리용품 구입비를 매달 최대 7만 원 지원(서울시).",
      "benefit": "신변처리용품 구입비의 50%, 월 최대 7만 원. 분기별로 영수증을 내고 분기 단위 일괄 지급.",
      "highlights": [
        "월 최대 7만 원"
      ],
      "channel": "동 주민센터 (서울시 사업)",
      "officialUrl": "https://wis.seoul.go.kr/wfs/dhs/spplProvide.do",
      "urlLabel": "서울복지포털 신변처리용품 지원",
      "docs": [
        {
          "label": "신청서, 개인정보 제공 동의서",
          "type": "required"
        },
        {
          "label": "일상생활동작검사서가 첨부된 진단서·소견서",
          "type": "conditional",
          "note": "배변·배뇨 조절 점수 각 2점 이하. 활동지원 종합조사표로 대체되는 경우 있음"
        },
        {
          "label": "복지카드 사본",
          "type": "conditional",
          "note": "행복e음 확인 시 생략"
        },
        {
          "label": "통장사본",
          "type": "conditional",
          "note": "행복e음 등록 계좌면 생략"
        },
        {
          "label": "구입 영수증(품목·금액 기재)",
          "type": "required",
          "note": "분기별 제출"
        }
      ],
      "overlapTags": [
        "장애인 거주시설 입소자 제외",
        "유사 지자체 사업 수급자 제외"
      ],
      "ageRules": [
        "만 3세~64세",
        "65세 이후에는 노인장기요양 복지용구로 대체 검토"
      ],
      "caution": "서울시 사업이라 타 시·도는 자체 기준을 확인해야 합니다. 영수증에 구입일·품목·금액이 있어야 하고, 기한을 넘긴 영수증은 인정되지 않습니다.",
      "verifiedQuarter": "2026 Q4",
      "localOverrides": {
        "seoul_dongjak": "동작구: 동 주민센터에서 대상자 등록 후 분기마다 영수증 제출. 3개월치 21만 원이 분기 지급됩니다.",
        "seoul_gwanak": "관악구: 동 주민센터 등록·영수증 제출 절차 동일.",
        "seoul_seocho": "서초구: 동 주민센터 등록, 분기별 청구.",
        "gyeonggi_suwon": "수원시: 서울시 사업은 적용되지 않습니다. 경기도·수원시의 신변처리용품 지원 사업 유무를 수원시청 장애인복지과에 확인하세요.",
        "default": "서울시 외 지역은 지자체별 자체 사업 여부를 확인해야 합니다."
      },
      "regionOnly": "seoul"
    },
    {
      "id": "school_entry_fund",
      "supportType": "cash",
      "status": "always",
      "name": "초등 입학준비금",
      "categories": [
        "교육",
        "지자체"
      ],
      "stages": [
        "stage2",
        "stage3"
      ],
      "stageLabel": "초1 신입생 (서울)",
      "ageMin": 5,
      "ageMax": 8,
      "regTypes": [
        "registered",
        "unregistered"
      ],
      "incomeTypes": [
        "none",
        "basic",
        "median120",
        "median180"
      ],
      "regionType": "edu",
      "timing": "2월 1·2차 접수 → 4~11월 상시",
      "timingType": "deadline",
      "summary": "서울 초등 신입생에게 20만 원 제로페이 포인트로 입학 준비물을 사게 하는 지원.",
      "benefit": "초1 20만 원, 중·고1 30만 원 제로페이 포인트(서울). 2026년분은 12월 20일까지 사용.",
      "highlights": [
        "초1 20만 원 포인트"
      ],
      "channel": "제로페이 마이데이터 (초등) · 학교 (중·고)",
      "officialUrl": "https://on.zeropaypoint.or.kr",
      "urlLabel": "제로페이 입학준비금 신청",
      "docs": [
        {
          "label": "제로페이 결제앱 가입(제로페이맵·비플페이 등)",
          "type": "required",
          "note": "상품권 서비스 약관 동의까지"
        },
        {
          "label": "제로페이 마이데이터 회원가입",
          "type": "required",
          "note": "보호자 본인 명의 휴대폰"
        },
        {
          "label": "학생 정보(학교·이름·생년월일)",
          "type": "required"
        },
        {
          "label": "학교 제출 개인정보 동의서",
          "type": "conditional",
          "note": "학교 일괄 제출 방식"
        }
      ],
      "overlapTags": [
        "타 시도 입학준비금·교복지원과 중복 불가",
        "미사용 포인트는 연말 회수"
      ],
      "ageRules": [
        "해당 학년도 초1 신입생(서울 소재 학교, 특수학교 포함)",
        "전·편입생도 신청 가능",
        "신청 시기: 2월 1·2차 집중 접수, 4월부터 상시(11월 30일까지)"
      ],
      "caution": "신청인과 휴대폰 명의자가 같아야 포인트가 지급됩니다. 사용기한(12월 20일)이 지나면 회수되므로 연말 전에 모두 쓰세요.",
      "verifiedQuarter": "2026 Q4",
      "localOverrides": {
        "seoul_edu": "서울 (그 외 교육지원청): 서울시교육청 사업이라 관내 모든 초1이 대상입니다. 2027학년도 신청 시기는 2027년 2월 공고를 확인하세요.",
        "incheon_edu": "인천: 시교육청이 초등학교 1학년 입학 준비금을 1인당 20만 원 지급합니다. 2026학년도에는 별도 신청 없이 학교 수익자부담경비 계좌로 지급됐습니다. 2027학년도 공고는 확인 필요.",
        "jeonbuk_edu": "전북: 도교육청 입학지원금(전북에듀페이)으로 초등 1학년 20만 원을 온라인 신청 후 받습니다. 2026학년도 신청은 3.24~11.30.이었습니다. 2027학년도 공고는 확인 필요.",
        "gangwon_edu": "강원: 신입생 전원 대상이 아니라 출산·입양으로 둘 이상 자녀를 양육하는 가정의 신입생에게 1인당 10만 원 바우처를 지원합니다(2026년 기준). 해당되는지 도교육청 공고를 확인하세요.",
        "gyeongnam_edu": "경남: 신입생 전원 대상이 아니라 둘 이상 자녀를 양육하는 가정의 입학준비물품 구입비를 1인당 30만 원 지원합니다. 입학하는 학교에 신청서와 증빙을 냅니다. 최신 연도 기준은 확인 필요.",
        "dongjak_gwanak": "동작·관악: 서울시교육청 사업이라 관내 모든 초1이 대상. 2027학년도 신청 시기는 2027년 2월 공고를 확인하세요.",
        "gangnam_seocho": "강남·서초: 동일하게 20만 원. 학교 제출 서류와 제로페이 가입을 2월 전에 준비.",
        "suwon": "수원: 서울시 사업은 해당되지 않습니다. 경기도교육청·수원시의 입학지원금 공고를 확인하세요.",
        "other_edu": "서울 외 지역: 시·도교육청별 입학지원금·교복지원 제도가 다릅니다.",
        "default": "서울 소재 초등학교 신입생이 대상입니다.",
        "gwangju_jeonnam_edu": "전남광주통합특별시: 초1 일회성 입학지원금은 확인되지 않았습니다. 초등학생 전체 대상 전남 지역 학생교육수당(월 바우처, 시·군별 상이)이 별도로 있으니 거주 시·군 안내를 확인하세요."
      },
      "regionOnly": "seoul"
    },
    {
      "id": "utility_relief",
      "supportType": "discount",
      "status": "always",
      "name": "공공요금·교통·세금 감면 총정리",
      "categories": [
        "감면",
        "세제"
      ],
      "stages": [
        "stage1",
        "stage2",
        "stage3",
        "stage4"
      ],
      "stageLabel": "등록장애인 가구",
      "ageMin": 0,
      "ageMax": 99,
      "regTypes": [
        "registered"
      ],
      "incomeTypes": [
        "none",
        "basic",
        "median120",
        "median180"
      ],
      "regionType": "national",
      "timing": "상시 (연말정산은 1~2월)",
      "timingType": "always",
      "summary": "전기·가스·통신·교통 감면과 연말정산 공제를 한 번에 챙기는 묶음.",
      "benefit": "전기 월 16,000원(6~8월 20,000원), 도시가스 요금 할인, 이동통신 35%·유선 50%·초고속인터넷 30%, 지하철 100%, KTX 중증 50%·경증 30%, 고속도로 50%. 연말정산 장애인 기본+추가공제 350만 원, 장애인 의료비 한도 없음.",
      "highlights": [
        "월 감면 + 세금 공제"
      ],
      "channel": "동 주민센터 · 통신사 · 한국전력 · 국세청",
      "officialUrl": "https://www.mohw.go.kr/menu.es?mid=a10710010500",
      "urlLabel": "보건복지부 공공요금 감면",
      "docs": [
        {
          "label": "복지카드(장애인등록증)",
          "type": "required"
        },
        {
          "label": "주민등록등본(실거주 확인)",
          "type": "conditional",
          "note": "전기·가스 감면"
        },
        {
          "label": "최근 전기요금 영수증",
          "type": "conditional",
          "note": "한전 신청 시"
        },
        {
          "label": "장애인증명서 또는 복지카드 사본",
          "type": "conditional",
          "note": "연말정산 회사 제출"
        },
        {
          "label": "장애인자동차표지·감면단말기 신청서",
          "type": "conditional",
          "note": "고속도로 감면"
        }
      ],
      "overlapTags": [
        "이동통신 감면은 1인 1회선(차상위 가구 4인)",
        "알뜰폰(MVNO)은 이동통신 감면 제외"
      ],
      "ageRules": [
        "등록장애인 본인 기준",
        "연말정산은 장애인 부양가족(소득 100만 원 이하)까지 적용"
      ],
      "caution": "감면은 신청해야만 적용됩니다. 특히 전기·가스·통신은 자동 적용이 아니며, 이사하면 주소 기준으로 다시 신청해야 합니다.",
      "table": {
        "title": "주요 감면·공제 한눈에 보기 (2026)",
        "head": [
          "항목",
          "내용"
        ],
        "rows": [
          [
            "전기요금",
            "월 16,000원(6~8월 20,000원) 감액"
          ],
          [
            "도시가스",
            "주택용(취사·개별난방) 요금 할인"
          ],
          [
            "이동통신",
            "기본료·통화료 35% (차상위 월 최대 10,500원)"
          ],
          [
            "유선·인터넷",
            "시내·시외 50%, 초고속인터넷 30%"
          ],
          [
            "도시철도",
            "100% (보호자 1인 동반 포함)"
          ],
          [
            "KTX·새마을",
            "중증 50%(보호자 1인), 경증 30%(주중)"
          ],
          [
            "고속도로",
            "통행료 50% (등록 차량 1대)"
          ],
          [
            "연말정산",
            "장애인 기본 150만+추가 200만 원, 의료비 한도 없음"
          ]
        ]
      },
      "verifiedQuarter": "2026 Q4",
      "localOverrides": {
        "seoul_dongjak": "동작구: 동 주민센터에서 전기·통신·TV수신료 감면을 한 번에 신청(행복e음 연계). 지하철은 복지카드로 바로 이용.",
        "seoul_gwanak": "관악구: 동 주민센터 일괄 신청. 고속도로 감면단말기 지문등록도 동 주민센터에서 가능.",
        "seoul_seocho": "서초구: 동 주민센터 접수, 한전·도시가스사 개별 신청 병행.",
        "gyeonggi_suwon": "수원시: 동 행정복지센터에서 감면 신청. 도시가스는 수원도시공사 등 공급사에 신청.",
        "default": "전국 공통: 읍·면·동에서 전기·통신·TV수신료 감면을 원스톱으로 신청할 수 있습니다."
      }
    },
    {
      "id": "public_guardianship",
      "supportType": "inkind",
      "status": "check",
      "name": "발달장애인 공공후견",
      "categories": [
        "성인전환",
        "권리보장"
      ],
      "stages": [
        "stage4"
      ],
      "stageLabel": "만 19세 이상 (18세부터 준비)",
      "ageMin": 18,
      "ageMax": 99,
      "regTypes": [
        "registered"
      ],
      "incomeTypes": [
        "none",
        "basic",
        "median120",
        "median180"
      ],
      "regionType": "welfare",
      "timing": "연중 (법원 결정까지 6개월+)",
      "timingType": "transition",
      "summary": "성인 발달장애인의 금융·계약·진료 결정을 도와줄 공공후견인을 지원.",
      "benefit": "후견심판청구 실비 연 최대 50만 원, 공공후견인 활동비 월 20만 원(한 후견인이 여러 명을 맡으면 최대 월 60만 원). 후견 유형은 특정후견이 원칙.",
      "highlights": [
        "심판비 50만 + 월 활동비"
      ],
      "channel": "동 주민센터 · 시·군·구 · 지역발달장애인지원센터",
      "officialUrl": "https://www.mohw.go.kr/menu.es?mid=a10710040100",
      "urlLabel": "보건복지부 발달장애인 공공후견",
      "docs": [
        {
          "label": "공공후견지원사업 이용신청서",
          "type": "required"
        },
        {
          "label": "개인정보 제공 동의서",
          "type": "required"
        },
        {
          "label": "후견심판청구 동의서(본인 의향 확인서)",
          "type": "required"
        },
        {
          "label": "기본증명서·가족관계증명서·제적등본",
          "type": "required"
        },
        {
          "label": "장애인증명서, 주민등록등본",
          "type": "required"
        },
        {
          "label": "이해관계인(부모·배우자·형제) 동의서 + 인감증명서",
          "type": "conditional"
        }
      ],
      "overlapTags": [
        "가족이 후견인이 되면 비용 미지원",
        "성년후견·한정후견과 제도 구분"
      ],
      "ageRules": [
        "만 19세 이상 지적·자폐성 장애인",
        "의사결정 지원이 필요한 사람"
      ],
      "caution": "신청부터 법원 결정까지 6개월 이상 걸릴 수 있습니다. 가족 간 갈등이 있거나 재산 관리가 필요한 경우엔 더 이른 상담이 좋습니다.",
      "verifiedQuarter": "2026 Q4",
      "localOverrides": {
        "seoul_other": "서울: 주소지 읍·면·동에 신청하면 발달장애인지원센터 서울지역센터 (02-2135-3635)가 후견 심판청구 절차를 돕습니다.",
        "busan": "부산: 주소지 읍·면·동에 신청하면 발달장애인지원센터 부산지역센터 (051-714-7360)가 후견 심판청구 절차를 돕습니다.",
        "daegu": "대구: 주소지 읍·면·동에 신청하면 발달장애인지원센터 대구지역센터 (053-719-0340)가 후견 심판청구 절차를 돕습니다.",
        "incheon": "인천: 주소지 읍·면·동에 신청하면 발달장애인지원센터 인천지역센터 (032-715-4363)가 후견 심판청구 절차를 돕습니다.",
        "daejeon": "대전: 주소지 읍·면·동에 신청하면 발달장애인지원센터 대전지역센터 (042-719-1085)가 후견 심판청구 절차를 돕습니다.",
        "ulsan": "울산: 주소지 읍·면·동에 신청하면 발달장애인지원센터 울산지역센터 (052-710-3154)가 후견 심판청구 절차를 돕습니다.",
        "sejong": "세종: 주소지 읍·면·동에 신청하면 발달장애인지원센터 세종지역센터 (044-414-9176)가 후견 심판청구 절차를 돕습니다.",
        "gyeonggi_other": "경기: 주소지 읍·면·동에 신청하면 발달장애인지원센터 경기지역센터 (031-548-1393)가 후견 심판청구 절차를 돕습니다.",
        "gangwon": "강원: 주소지 읍·면·동에 신청하면 발달장애인지원센터 강원지역센터 (033-817-2357)가 후견 심판청구 절차를 돕습니다.",
        "chungbuk": "충북: 주소지 읍·면·동에 신청하면 발달장애인지원센터 충북지역센터 (043-716-2160)가 후견 심판청구 절차를 돕습니다.",
        "chungnam": "충남: 주소지 읍·면·동에 신청하면 발달장애인지원센터 충남지역센터 (041-415-1215)가 후견 심판청구 절차를 돕습니다.",
        "jeonbuk": "전북: 주소지 읍·면·동에 신청하면 발달장애인지원센터 전북지역센터 (063-714-2610)가 후견 심판청구 절차를 돕습니다.",
        "gyeongbuk": "경북: 주소지 읍·면·동에 신청하면 발달장애인지원센터 경북지역센터 (054-805-7310)가 후견 심판청구 절차를 돕습니다.",
        "gyeongnam": "경남: 주소지 읍·면·동에 신청하면 발달장애인지원센터 경남지역센터 (055-716-2390)가 후견 심판청구 절차를 돕습니다.",
        "jeju": "제주: 주소지 읍·면·동에 신청하면 발달장애인지원센터 제주지역센터 (064-803-3714)가 후견 심판청구 절차를 돕습니다.",
        "seoul_dongjak": "동작구: 동 주민센터 접수 → 동작구청에서 후견 필요성 조사. 서울발달장애인지원센터가 심판 절차를 지원.",
        "seoul_gwanak": "관악구: 동 주민센터 접수, 관악구청 조사 후 서울발달장애인지원센터·공공후견법인 연계.",
        "seoul_seocho": "서초구: 동 주민센터 접수, 서초구청·서울발달장애인지원센터 협업.",
        "gyeonggi_suwon": "수원시: 동 행정복지센터 접수, 수원시청 조사 후 경기도발달장애인지원센터가 절차를 지원.",
        "default": "전국 공통: 주소지 읍·면·동에 신청하고 지역발달장애인지원센터가 심판청구를 돕습니다.",
        "gwangju_jeonnam": "전남광주통합특별시: 주소지 읍·면·동에 신청하면 발달장애인지원센터 광주지역센터(062-714-3352) 또는 전남지역센터(061-802-1062)가 후견 심판청구 절차를 돕습니다."
      }
    },
    {
      "id": "special_edu_tax",
      "supportType": "discount",
      "status": "always",
      "name": "장애인 특수교육비 세액공제",
      "categories": [
        "세제",
        "재활치료"
      ],
      "stages": [
        "stage1",
        "stage2",
        "stage3",
        "stage4"
      ],
      "stageLabel": "기본공제대상자 장애인 자녀를 둔 근로자·사업자",
      "ageMin": 0,
      "ageMax": 99,
      "regTypes": [
        "registered",
        "unregistered"
      ],
      "incomeTypes": [
        "none",
        "basic",
        "median120",
        "median180"
      ],
      "regionType": "national",
      "timing": "연말정산 (매년 1~2월)",
      "timingType": "deadline",
      "summary": "지정 기관에 낸 발달재활·언어치료비 등 특수교육비를 한도 없이 세액공제로 돌려받습니다.",
      "benefit": "장애인 특수교육비로 낸 금액의 15%를 세액공제하고, 공제 대상 금액에 한도가 없습니다. 소득 제한도 없습니다. 지원금(바우처 등)으로 낸 금액은 제외됩니다.",
      "highlights": [
        "납입액 15% 공제 · 한도 없음"
      ],
      "channel": "근로자는 연말정산(회사 제출·간소화 서비스), 그 외는 종합소득세 신고(홈택스)",
      "officialUrl": "https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?mi=40633&cntntsId=239024",
      "urlLabel": "국세청 연말정산 맞춤형 안내 · 교육비 세액공제",
      "docs": [
        {
          "label": "교육비납입증명서 (간소화 서비스 조회 또는 기관 발급)",
          "type": "required"
        },
        {
          "label": "장애인증명서 또는 발달재활서비스 이용 증명",
          "type": "conditional",
          "note": "장애인 등록이 없는 18세 미만 자녀"
        }
      ],
      "overlapTags": [
        "발달재활·언어치료비는 의료비가 아니라 교육비 공제 대상으로 안내됨",
        "국가·지자체 지원금 해당액은 공제 제외"
      ],
      "ageRules": [
        "공제 대상 기관: 사회복지시설, 복지부가 인정한 비영리법인, 지자체가 지정한 발달재활서비스 제공기관",
        "발달재활서비스 제공기관 지출은 과세기간 종료일 현재 18세 미만 기본공제대상자 기준"
      ],
      "caution": "기관이 위 범위에 들어가야 공제됩니다. 일반 학원비·사설 센터 비용은 대상이 아닐 수 있으니 납입증명서 발급 여부를 먼저 확인하세요. 종합소득세 신고자의 세부 절차는 확인 필요.",
      "verifiedQuarter": "2026 Q4",
      "localOverrides": {
        "default": "전국 공통: 연말정산 간소화 서비스에 안 잡히는 기관은 교육비납입증명서를 직접 받아 회사에 제출하세요."
      }
    },
    {
      "id": "dev_diagnosis_cost",
      "supportType": "inkind",
      "status": "always",
      "name": "장애 진단·판정 비용 지원",
      "categories": [
        "행정",
        "현금지원"
      ],
      "stages": [
        "stage1",
        "stage2",
        "stage3",
        "stage4"
      ],
      "stageLabel": "수급 가구 장애 등록·재판정",
      "ageMin": 0,
      "ageMax": 99,
      "regTypes": [
        "registered",
        "unregistered"
      ],
      "incomeTypes": [
        "basic"
      ],
      "regionType": "national",
      "timing": "진단서 발급 후 (영수증 보관)",
      "timingType": "always",
      "summary": "장애 등록·재판정에 드는 진단서 발급비와 검사비를 저소득 가구에 지원합니다.",
      "benefit": "진단서 발급비는 지적·자폐성·정신장애 4만 원, 그 밖의 장애 1만 5천 원을 기준으로 하고 실제 낸 금액이 더 적으면 그 금액만 줍니다. 검사비는 10만 원 이내 실비입니다.",
      "highlights": [
        "진단서 4만·검사비 10만 이내"
      ],
      "channel": "거주지 읍·면·동 주민센터",
      "officialUrl": "https://www.gov.kr/portal/service/serviceInfo/SPE000000030",
      "urlLabel": "정부24 · 저소득장애인 장애심사용 진단서 발급비 및 검사비 지원",
      "docs": [
        {
          "label": "장애인 등록 및 서비스 신청서",
          "type": "required"
        },
        {
          "label": "진단비·검사비 영수증",
          "type": "required"
        },
        {
          "label": "통장 사본",
          "type": "conditional",
          "note": "행복이음으로 계좌 확인이 안 될 때"
        }
      ],
      "overlapTags": [
        "장애정도 조정·이의신청은 지원 대상 아님"
      ],
      "ageRules": [
        "신규 등록은 기초생활수급자, 재판정은 수급자·차상위 대상",
        "진단서 발급일·장애정도 결정일 당시 수급자·차상위여야 하며, 심사가 끝난 뒤 선정되면 지원되지 않음"
      ],
      "caution": "실제 낸 금액만 돌려받으므로 영수증을 꼭 보관하세요. 수급자 범위와 차상위의 진단서 발급비 포함 여부는 지자체 안내를 확인하세요.",
      "verifiedQuarter": "2026 Q4",
      "localOverrides": {
        "default": "전국 공통: 읍·면·동 주민센터에 신청합니다. 의료기관이 시·군·구에 직접 청구하는 경로도 있으니 병원에 문의하세요. 문의는 보건복지상담센터 129."
      }
    },
    {
      "id": "dental_center",
      "supportType": "inkind",
      "status": "always",
      "name": "장애인구강진료센터 이용",
      "categories": [
        "의료",
        "지자체"
      ],
      "stages": [
        "stage1",
        "stage2",
        "stage3",
        "stage4"
      ],
      "stageLabel": "등록장애인 (센터별 진료 범위 확인)",
      "ageMin": 0,
      "ageMax": 99,
      "regTypes": [
        "registered"
      ],
      "incomeTypes": [
        "none",
        "basic",
        "median120",
        "median180"
      ],
      "regionType": "national",
      "timing": "상시 (사전 예약)",
      "timingType": "always",
      "summary": "일반 치과에서 진료가 어려운 장애인이 전담 센터에서 치료받고 비급여 진료비를 일부 지원받습니다.",
      "benefit": "센터 진료 시 비급여 진료비의 일부를 예산 범위에서 지원합니다. 기초생활수급자 50%, 치과영역 중증 장애인 30%, 기타 장애인 10%입니다. 뇌병변·지적·정신·자폐성 장애인은 건강보험으로 전신마취 치료를 받을 수 있습니다(비급여만 진료하는 경우 마취료 제외).",
      "highlights": [
        "비급여 진료비 10~50% 지원"
      ],
      "channel": "권역별 장애인구강진료센터 (진료 문의·예약)",
      "officialUrl": "https://www.mohw.go.kr/menu.es?mid=a10706030200",
      "urlLabel": "보건복지부 · 장애인구강진료센터",
      "docs": [
        {
          "label": "장애인 복지카드",
          "type": "required"
        },
        {
          "label": "기초생활수급자 증명서",
          "type": "conditional",
          "note": "수급자 지원 대상일 때"
        }
      ],
      "overlapTags": [
        "비급여 진료비 지원은 센터 진료 시에만 해당하는 것으로 안내됨"
      ],
      "ageRules": [
        "연령 제한은 공식 안내에 명시되지 않음",
        "치과영역 중증: 뇌병변 1~6급, 뇌전증 1~5급, 지체·정신·지적·자폐성 1~3급"
      ],
      "caution": "센터마다 예약 절차, 대기 기간, 소아 진료 범위와 전신마취 가능 여부가 다릅니다. 방문 전에 센터에 꼭 문의하세요. 전신마취 본인부담 금액의 현재 기준은 확인 필요.",
      "verifiedQuarter": "2026 Q4",
      "localOverrides": {
        "default": "전국 공통: 중앙센터(서울대치과병원)와 권역센터 목록은 보건복지부 안내 페이지에서 확인하고 센터별로 예약하세요."
      }
    },
    {
      "id": "disability_trust",
      "supportType": "loan",
      "status": "always",
      "name": "장애인 신탁 증여세 특례",
      "categories": [
        "세제",
        "권리보장"
      ],
      "stages": [
        "stage1",
        "stage2",
        "stage3",
        "stage4"
      ],
      "stageLabel": "자녀에게 재산을 증여·신탁하려는 가족",
      "ageMin": 0,
      "ageMax": 99,
      "regTypes": [
        "registered"
      ],
      "incomeTypes": [
        "none",
        "basic",
        "median120",
        "median180"
      ],
      "regionType": "national",
      "timing": "증여 전 신탁 계약, 증여세 신고 때 서류 제출",
      "timingType": "transition",
      "summary": "장애인 자녀가 증여받은 재산을 신탁하면 일정 한도까지 증여세 과세가액에 넣지 않습니다.",
      "benefit": "장애인이 생존기간 동안 증여받은 재산 합계 5억 원까지 증여세 과세가액에 넣지 않습니다. 한도를 10억 원으로 올리는 개정안이 입법예고됐지만 확정·시행일은 공식 확인이 안 됐습니다(확인 필요).",
      "highlights": [
        "현행 5억 원 한도"
      ],
      "channel": "신탁업자(은행·증권사 등) 신탁 계약 후 관할 세무서에 증여세 신고",
      "officialUrl": "https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?cntntsId=7960",
      "urlLabel": "국세청 · 증여재산가액 (과세가액 불산입 재산)",
      "docs": [
        {
          "label": "증여세 과세표준신고서",
          "type": "required"
        },
        {
          "label": "증여재산명세서·증여계약서 사본",
          "type": "required"
        },
        {
          "label": "신탁계약서",
          "type": "required"
        },
        {
          "label": "장애인 자격 증명서류",
          "type": "required"
        }
      ],
      "overlapTags": [
        "신탁 해지·수익자 변경·원본 인출 시 해당 시점에 증여세 과세"
      ],
      "ageRules": [
        "증여받은 재산 전부를 신탁하고 그 장애인이 신탁이익 전부를 받는 수익자여야 함",
        "신탁 기간은 장애인 사망 시까지",
        "대상 재산은 금전·유가증권·부동산"
      ],
      "caution": "신탁 설계에 따라 세금이 달라집니다. 계약 전 세무서 또는 세무 전문가와 상담하세요. 인출은 본인 의료비·간병비·특수교육비·월 150만 원 이하 생활비 등으로 제한됩니다.",
      "verifiedQuarter": "2026 Q4",
      "localOverrides": {
        "default": "전국 공통: 증여세 신고기한 안에 신탁 요건을 갖추고 서류를 제출해야 합니다. 신고기한 세부는 세무서에 확인하세요."
      }
    },
    {
      "id": "dev_support_center",
      "supportType": "inkind",
      "status": "always",
      "name": "발달장애인지원센터 (상담·권리구제)",
      "categories": [
        "가족지원",
        "권리보장"
      ],
      "stages": [
        "stage1",
        "stage2",
        "stage3",
        "stage4"
      ],
      "stageLabel": "발달장애인과 가족",
      "ageMin": 0,
      "ageMax": 99,
      "regTypes": [
        "registered",
        "unregistered"
      ],
      "incomeTypes": [
        "none",
        "basic",
        "median120",
        "median180"
      ],
      "regionType": "national",
      "timing": "연중",
      "timingType": "always",
      "summary": "개인별지원계획 수립, 서비스 연계, 부모교육·상담, 권리구제를 한 곳에서 안내하는 센터입니다.",
      "benefit": "개인별지원계획을 세우고 주간활동·방과후활동·긴급돌봄 등 서비스를 연계하며, 부모교육·상담과 권리구제를 지원합니다. 센터 이용료는 공식 페이지에 명시된 곳이 없어 무료라고 단정할 수 없습니다(확인 필요).",
      "highlights": [
        "계획 수립·서비스 연계·권리구제"
      ],
      "channel": "중앙센터 대표전화 1800-5921, 권리구제 상담 1522-2882(평일 09~18시), 거주 시·도 지역센터",
      "officialUrl": "https://www.broso.or.kr/contents.do?menuId=0406000000",
      "urlLabel": "중앙장애아동·발달장애인지원센터 · 지역센터 안내",
      "docs": [
        {
          "label": "개인별지원계획 수립 신청서",
          "type": "required"
        },
        {
          "label": "신분증 사본 (주민등록증·운전면허증·장애인등록증·여권 중 하나)",
          "type": "required"
        },
        {
          "label": "개인정보 수집·이용 동의서",
          "type": "required"
        },
        {
          "label": "발달장애 의심 의사소견서(진단서)",
          "type": "conditional",
          "note": "장애 미등록일 때"
        }
      ],
      "overlapTags": [
        "부모상담 바우처는 별도 사업(발달장애인 부모상담지원)"
      ],
      "ageRules": [
        "연령 제한은 공식 안내에 명시되지 않음",
        "본인 신청은 만 18세 이상, 미성년자는 보호자가 신청"
      ],
      "caution": "지역센터마다 서비스와 이용료가 다를 수 있습니다. 방문 전에 거주 시·도 센터에 문의하세요.",
      "verifiedQuarter": "2026 Q4",
      "localOverrides": {
        "seoul_dongjak": "서울: 발달장애인지원센터 서울지역센터 (02-2135-3635)에서 개인별지원계획 수립과 서비스 연계, 부모 상담을 안내합니다. 방문 전에 전화로 문의하세요.",
        "seoul_gwanak": "서울: 발달장애인지원센터 서울지역센터 (02-2135-3635)에서 개인별지원계획 수립과 서비스 연계, 부모 상담을 안내합니다. 방문 전에 전화로 문의하세요.",
        "seoul_seocho": "서울: 발달장애인지원센터 서울지역센터 (02-2135-3635)에서 개인별지원계획 수립과 서비스 연계, 부모 상담을 안내합니다. 방문 전에 전화로 문의하세요.",
        "seoul_other": "서울: 발달장애인지원센터 서울지역센터 (02-2135-3635)에서 개인별지원계획 수립과 서비스 연계, 부모 상담을 안내합니다. 방문 전에 전화로 문의하세요.",
        "busan": "부산: 발달장애인지원센터 부산지역센터 (051-714-7360)에서 개인별지원계획 수립과 서비스 연계, 부모 상담을 안내합니다. 방문 전에 전화로 문의하세요.",
        "daegu": "대구: 발달장애인지원센터 대구지역센터 (053-719-0340)에서 개인별지원계획 수립과 서비스 연계, 부모 상담을 안내합니다. 방문 전에 전화로 문의하세요.",
        "incheon": "인천: 발달장애인지원센터 인천지역센터 (032-715-4363)에서 개인별지원계획 수립과 서비스 연계, 부모 상담을 안내합니다. 방문 전에 전화로 문의하세요.",
        "daejeon": "대전: 발달장애인지원센터 대전지역센터 (042-719-1085)에서 개인별지원계획 수립과 서비스 연계, 부모 상담을 안내합니다. 방문 전에 전화로 문의하세요.",
        "ulsan": "울산: 발달장애인지원센터 울산지역센터 (052-710-3154)에서 개인별지원계획 수립과 서비스 연계, 부모 상담을 안내합니다. 방문 전에 전화로 문의하세요.",
        "sejong": "세종: 발달장애인지원센터 세종지역센터 (044-414-9176)에서 개인별지원계획 수립과 서비스 연계, 부모 상담을 안내합니다. 방문 전에 전화로 문의하세요.",
        "gyeonggi_suwon": "경기: 발달장애인지원센터 경기지역센터 (031-548-1393)에서 개인별지원계획 수립과 서비스 연계, 부모 상담을 안내합니다. 방문 전에 전화로 문의하세요.",
        "gyeonggi_other": "경기: 발달장애인지원센터 경기지역센터 (031-548-1393)에서 개인별지원계획 수립과 서비스 연계, 부모 상담을 안내합니다. 방문 전에 전화로 문의하세요.",
        "gangwon": "강원: 발달장애인지원센터 강원지역센터 (033-817-2357)에서 개인별지원계획 수립과 서비스 연계, 부모 상담을 안내합니다. 방문 전에 전화로 문의하세요.",
        "chungbuk": "충북: 발달장애인지원센터 충북지역센터 (043-716-2160)에서 개인별지원계획 수립과 서비스 연계, 부모 상담을 안내합니다. 방문 전에 전화로 문의하세요.",
        "chungnam": "충남: 발달장애인지원센터 충남지역센터 (041-415-1215)에서 개인별지원계획 수립과 서비스 연계, 부모 상담을 안내합니다. 방문 전에 전화로 문의하세요.",
        "jeonbuk": "전북: 발달장애인지원센터 전북지역센터 (063-714-2610)에서 개인별지원계획 수립과 서비스 연계, 부모 상담을 안내합니다. 방문 전에 전화로 문의하세요.",
        "gyeongbuk": "경북: 발달장애인지원센터 경북지역센터 (054-805-7310)에서 개인별지원계획 수립과 서비스 연계, 부모 상담을 안내합니다. 방문 전에 전화로 문의하세요.",
        "gyeongnam": "경남: 발달장애인지원센터 경남지역센터 (055-716-2390)에서 개인별지원계획 수립과 서비스 연계, 부모 상담을 안내합니다. 방문 전에 전화로 문의하세요.",
        "jeju": "제주: 발달장애인지원센터 제주지역센터 (064-803-3714)에서 개인별지원계획 수립과 서비스 연계, 부모 상담을 안내합니다. 방문 전에 전화로 문의하세요.",
        "default": "전국 공통: 중앙센터 지역센터 안내 페이지에서 거주 시·도 센터 번호를 확인할 수 있습니다.",
        "gwangju_jeonnam": "전남광주통합특별시: 발달장애인지원센터 광주지역센터(062-714-3352)·전남지역센터(061-802-1062)에서 개인별지원계획 수립과 서비스 연계, 부모 상담을 안내합니다. 방문 전에 전화로 문의하세요."
      }
    }
  ];

  return { POLICIES: POLICIES };
});
