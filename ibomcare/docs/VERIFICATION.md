# 아이봄케어 콘텐츠 사실 검증 보고서

- 검증일: **2026-12-15** (앱 기준 분기 2026 Q4)
- 대상: `data/meta.js`, `data/policies.js`(18개), `data/checklists.js`, `data/quarterly.js`, `docs/SOURCES.md`, `README.md`, `QUARTERLY_UPDATE_GUIDE.md`
- 조치 표기: **유지**(공식 확인값과 일치) · **수정**(공식 자료로 틀렸음을 확인해 고침) · **확인 필요**(근거를 못 찾았거나 공식 원문을 열람하지 못해 바꾸지 않음)

## 1. 검증 방법

1. 앱 데이터의 수치·기준·기한·서류·연락처를 정책별로 뽑아 공식 출처(복지로, 보건복지부, 정책브리핑, 고용노동부, 법제처 국가법령정보센터·찾기쉬운 생활법령, 성평등가족부, 서울시, 중앙육아종합지원센터, 코레일, 지자체 보건소 누리집)에서 웹으로 다시 확인했습니다.
2. 뉴스·블로그·민간 정리글은 보조 근거로만 쓰고, 그것만으로는 값을 바꾸지 않았습니다. 공식 원문이 이미지·HWP·압축 PDF라 열람하지 못한 값은 '확인 필요'로 남겼습니다.
3. 정책 18개의 `officialUrl`과 `SOURCES.md`의 링크를 열어 보았습니다(5절).
4. 내부 일관성(meta.js ↔ policies.js 표·본문 ↔ quarterly.js ↔ checklists.js ↔ README)을 눈으로 대조하고, `tests/validate-data.mjs`를 실행했습니다.
5. 2027년 값이 이미 나온 항목은 2026 데이터에 섞지 않고 4절에 모았습니다.

## 2. 항목별 확인표

| 정책 id | 항목 | 앱의 기존 값 | 공식 확인값 | 조치 | 출처 URL |
|---|---|---|---|---|---|
| infertility | 시술별 1회 상한 | 신선 110만·동결 50만·인공 30만 | 동일 | 유지 | https://www.easylaw.go.kr/CSA/template/hwp/csm/735/1-1-3-20/parsed/content.view.html |
| infertility | 지원 횟수 | 출산당 25회(체외 20+인공 5) | 체외 20회·인공 5회 | 유지 | 위와 동일 |
| infertility | 본인부담 지원률 | 일부·전액 본인부담금의 90% | 90%(구리시·강남구 등 지자체 안내가 일치, 복지부 원문은 미열람) | 유지 | https://www.guri.go.kr/health/contents.do?key=7908 |
| infertility | 비급여 3종 | 배아동결 30만, **유착방지제**·유산방지제 각 20만 | 배아동결 30만, **착상보조제(착상유도제)**·유산방지제 각 20만 (지자체 5곳 일치) | **수정** | https://www.guri.go.kr/health/contents.do?key=7908 · https://health.gangnam.go.kr/web/business/moja/infertile/sub01.do |
| infertility | 지원결정통지서 유효기간 | 6개월 | 복지로 2026 정책 안내: 3개월 → 6개월(2026). 강남구 페이지는 3개월로 남아 있음 | 유지 | https://www.bokjiro.go.kr/ssis-tbu/cms/pc/news/promotion/1309081_1118.html |
| maternity_voucher | 지급액·사용기간 | 단태 100만, 다태 140만, 분만취약지 32곳 +20만, 분만예정일부터 2년 | 동일(다태 태아당 100만 원까지 추가) | 유지 | https://www.mohw.go.kr/menu.es?mid=a10705020100 |
| preg_supplement | 엽산제·철분제 | 엽산 임신 전후 3개월분, 철분 16주 이상 5개월분 | 동일 | 유지 | https://www.mohw.go.kr/menu.es?mid=a10711020100 |
| high_risk | 질환 수·지원률·한도·기한 | 19대 질환, 90%, 300만 원, 의료급여 100%, 분만일부터 6개월, 소득 무관 | 동일 | 유지 | https://www.mohw.go.kr/menu.es?mid=a10711020200 |
| high_risk | 지원 제외 항목 | 병실입원료·식대·보조기·의료소모품 | 복지부 안내는 '병실입원료, 환자특식 제외'만 확인(보조기·소모품은 확인 못 함) | 확인 필요 | 위와 동일 |
| preg_work | 임신기 단축 | 12주 이내·32주 이후 1일 2시간, 임금 삭감 금지 | 동일(법령 원문은 미열람, 2차 자료 다수 일치) | 확인 필요 | https://www.lawtimes.co.kr/news/articleView.html?idxno=226934 |
| preg_work | 난임치료휴가 | 연 6일·최초 4일 유급, 2026-11-27 | 동일(남녀고용평등법 제18조의3) | 유지 | https://www.lawtimes.co.kr/news/articleView.html?idxno=226934 |
| preg_work | 난임휴가 급여 상한 | 4일분 336,840원 | 2일분 168,420원 → 4일분 336,840원(2025-124호의 일 84,210원 × 4와 일치) | 유지 | https://biz.sbs.co.kr/amp/article/20000330221 · https://www.law.go.kr/LSW/admRulInfoR.do?admRulSeq=2100000271634 |
| seoul_preg_postpartum | 교통비·산후조리경비 금액 | 70·80·100만 / 100·120·150만 | 동일(2026-03-30 시행) | 유지 | https://mediahub.seoul.go.kr/archives/2017499 |
| seoul_preg_postpartum | 신청·사용 기한 | 교통비 출산 후 6개월, 산후조리 180일, 사용 출산 후 1년 | 동일 | 유지 | 위와 동일 |
| seoul_preg_postpartum | 서울 90일 거주·서울 내 사용 | 2026-07-01부터 | 동일(교통비는 유류비만 서울 내 사용) | 유지 | 위와 동일 |
| seoul_preg_postpartum | 쌍태아 합산액 | 220·270·300만 | 서울시 안내에서 확인 못 함 | 확인 필요 | 위와 동일 |
| first_meeting | 금액·사용기간 | 첫째 200만, 둘째 이상 300만, 2024-01-01 이후 출생 2년 | 동일 | 유지 | https://www.mohw.go.kr/menu.es?mid=a10711020100 |
| parent_benefit | 월 지급액 | 0세 100만, 1세 50만 | 동일(전년과 같음) | 유지 | https://www.bokjiro.go.kr/ssis-tbu/cms/pc/customer/notice/1309189_1141.html |
| parent_benefit | 어린이집 차액 | 0세 41.6만(보육료 58.4만), 1세 없음(51.5만) | 동일 | 유지 | 위와 동일 |
| parent_benefit | 신청·소급 | 출생일 포함 60일 이내, 매월 25일 | 60일 이내 소급 일치. 가정양육 25일, 어린이집 차액은 익월 20일 | 유지 | 위와 동일 |
| parent_benefit | 해외 90일 이상 체류 시 지급 정지 | 90일 | 복지부 부모급여 페이지에서 확인 못 함 | 확인 필요 | https://www.mohw.go.kr/menu.es?mid=a10711030600 |
| child_allowance | 지급 연령 | 2026 만 9세 미만, 2027 10세 … 2030 13세 | 동일 | 유지 | https://www.bokjiro.go.kr/ssis-tbu/cms/pc/news/news/1309692_1114.html |
| child_allowance | 월 금액·지역 추가 | 10만 / 비수도권 10.5만 / 인구감소 우대 11만·특별 12만 / 상품권 +1만 | 동일(추가분 5천 원·1만 원·2만 원) | 유지 | https://www.korea.kr/news/policyNewsView.do?newsId=148961693 |
| child_allowance | 2017년생 특례·소급 | 13세 전까지, 1~3월분 4월 소급 | 동일(2017-01~2018-03생 직권 지급) | 유지 | https://www.bokjiro.go.kr/ssis-tbu/cms/pc/news/news/1309411_1114.html |
| child_allowance | 법 개정일 | 2026-03-20 | 아동수당법 시행 2026-03-20, 법률 제21489호 | 유지 | https://www.law.go.kr/LSW/lsRvsDocInfoR.do?lsiSeq=284619 |
| postpartum_care | 신청·이용 기간 | 출산예정 40일 전~출생 60일, 이용 90일 | 동일 | 유지 | https://www.guri.go.kr/health/contents.do?key=3562 |
| postpartum_care | 첫째 통합형 표준 10일 | 정부 1,002,000 / 본인 462,000 | 동일(서비스가격 1,464,000) | 유지 | 위와 동일 |
| postpartum_care | 단축 5일·연장 15일 | 569,000/163,000 · 1,303,000/893,000 | 동일 | 유지 | 위와 동일 |
| postpartum_care | 150% 초과 예외지원(라형) | 2026-09-30 접수분까지 | 구리시 안내: 2026-10-01부터 150% 초과 가구 제외 | 유지 | 위와 동일 |
| postpartum_care | meta `postpartumGov.second` | 1,794,000 / 402,000 | 구리시 표에서 이 값은 **가형(수급·차상위)** 둘째 표준 15일. 통합형 둘째 표준 15일은 1,525,000 / 671,000. 단일 지자체 출처 | 확인 필요 | https://www.guri.go.kr/health/contents.do?key=3562 |
| premature | 체중별 한도·지원률 | 400/500/1,000/2,000만, 선천성 700만, 100만 이하 100%·초과 90%, NICU 24시간·퇴원 6개월 | 동일 | 유지 | https://www.mohw.go.kr/menu.es?mid=a10711020200 |
| diaper_formula | 금액·기간 | 기저귀 월 9만, 조제분유 월 11만, 최대 24개월 | 동일 | 유지 | https://www.mohw.go.kr/menu.es?mid=a10711020100 |
| diaper_formula | 장애·다자녀 소득 기준 | 본문은 '80%'와 '2026-07부터 100%'가 섞여 있고 stageLabel·서류 note는 80% | 2026-07부터 중위 100% 이하(복지부 2026 예산안 보도) | **수정**(stageLabel·benefit·서류 note를 100%로 통일) | https://m.korea.kr/multi/visualNewsView.do?newsId=148954117 |
| diaper_formula | 60일 이내 신청 시 24개월분 | 60일 | 인천시 등 지자체 안내가 일치(소급이 아니라 남은 개월분 지급) | 유지 | https://www.incheon.go.kr/earlychild/EC020105 |
| birth_leave | 출산전후휴가 일수·상한 | 90일 660만 / 100일 7,333,330 / 120일 880만 | 동일(월 220만 기준, 2026-01-01 시행·2026-12-31까지 유효) | 유지 | https://www.law.go.kr/LSW/admRulInfoR.do?admRulSeq=2100000271634 |
| birth_leave | 배우자 출산휴가 | 20일, 상한 1,684,210원 | 동일 | 유지 | 위와 동일 |
| birth_leave | 배우자 출산전후휴가 명칭·사용 시기 | 2026-09-18, 출산예정일 50일 전부터 | 동일(출산 후 120일 이내까지) | 유지 | https://www.moel.go.kr/news/enews/report/enewsView.do?news_seq=19964 |
| birth_leave | 배우자 휴가 3회 분할 | 3회까지 분할 | 육아휴직의 3회 분할은 확인. 배우자 휴가 분할 횟수는 공식 원문에서 확인 못 함 | 확인 필요 | https://www.lawtimes.co.kr/news/articleView.html?idxno=226934 |
| birth_leave | 급여 신청 기한 | 휴가 종료 후 12개월 | 육아휴직 급여는 12개월 확인. 출산전후휴가 급여는 확인 못 함 | 확인 필요 | https://www.work24.go.kr |
| parental_leave | 급여 구간·하한 | 250 / 200 / 160만, 하한 70만 | 동일(2025-01-01 시행, 2026 유지) | 유지 | https://www.moel.go.kr/policy/policydata/view.do?bbs_seq=20250100172 |
| parental_leave | 6+6 월별 상한 | 250·250·300·350·400·450만 | 고용24 안내와 일치(고용24 페이지 직접 열람은 실패, 검색 요약으로 확인) | 유지 | https://m.work24.go.kr/cm/c/f/1100/selecSystInfo.do?systClId=SC00000251&systId=SI00000402 |
| parental_leave | 한부모 첫 3개월 | 300만 | 동일 | 유지 | 위와 동일 |
| parental_leave | 사후지급금 폐지 | 폐지 | 2025-01-01부터 휴직 중 전액 지급 | 유지 | https://www.moel.go.kr/policy/policydata/view.do?bbs_seq=20250100172 |
| parental_leave | 1년 6개월 연장 | 부모 각 3개월 이상 | 동일(한부모·중증장애아동 부모 예외) | 유지 | https://www.easylaw.go.kr/CSA/template/hwp/csm/1380/2-1-1-11/parsed/content.view.html |
| parental_leave | 분할 사용 횟수 | **네 번**까지 | **3회**까지 | **수정** | 위와 동일 |
| parental_leave | 대상 자녀(stageLabel) | **만 12세 이하** | **만 8세 이하 또는 초2 이하**(12세·초6은 육아기 근로시간 단축 기준) | **수정** | 위와 동일 |
| parental_leave | 신청 시기 | 개시 30일 전 | 동일 | 유지 | 위와 동일 |
| parental_leave | 급여 신청 기한 | 종료 후 12개월 | 고용보험법 시행령 제95조, 대법원 2021 판결 보도로 확인(체크리스트 m08b와 일치) | 유지 | https://www.newsis.com/view/NISX20210318_0001374552 |
| parental_leave | 대체인력지원금 | 월 최대 140만 원 | 고용노동부 예산안: 월 최대 140만 원(30일 이상 130만 원 구분이 별도 표기) | 유지 | https://m.korea.kr/multi/visualNewsView.do?newsId=148954128 |
| work_reduction | 단축 급여 상한 | 최초 10시간 250만, 나머지 160만 | 동일(2026 인상) | 유지 | https://www.korea.kr/multi/visualNewsView.do?newsId=148957546 |
| work_reduction | 10시 출근제 | 사업주 월 30만 원, 최대 1년, 중소·중견 | 동일(우선지원대상기업·중견기업, 임의제도) | 유지 | https://www.bokjiro.go.kr/ssis-tbu/cms/pc/news/promotion/1309204_1118.html |
| work_reduction | 대상 자녀·기간 | 만 12세 이하·초6 이하, 최대 3년 | 12세·초6 일치, 단축 기간 36개월까지 보도 일치 | 유지 | https://www.easylaw.go.kr/CSA/template/hwp/csm/2855/2-1-2-2/parsed/content.view.html |
| work_reduction | 1회 최소 3개월, 개시 30일 전 | 3개월·30일 | 공식 원문에서 확인 못 함 | 확인 필요 | 위와 동일 |
| childcare_fee | 보육료 단가 | 0세 58.4만, 1세 51.5만, 2세 42.6만, 3~5세 28만 | 동일(2026-01-01 적용) | 유지 | https://www.easylaw.go.kr/CSA/template/hwp/csm/626/2-3-1-30/parsed/content.view.html |
| childcare_fee | 가정양육수당 | 24~86개월 미만 10만, 농어촌 15.6·12.9·10만, 장애아 20·10만 | 동일 | 유지 | https://central.childcare.go.kr/lcentral/cmmnpage/cmmnpage22.jsp |
| childcare_fee | 3~5세 '5만 원 추가지원'(meta `nuriExtra`) | 2026 3~5세 +5만 | 교육부 원문 미확인. 일부 시·도교육청이 누리과정 추가지원비 5만 원을 지급한다는 보도만 있고 어린이집 적용 여부 불명 | 확인 필요 | https://www.bokjiro.go.kr/ssis-tbu/cms/pc/news/promotion/1309264_1118.html |
| childcare_fee | 유치원 단가·방과후 7만 | 국·공립 10만, 사립 28만, 사립 방과후 7만 | 교육부 안내는 4~5세 부모부담 경감액(공립 2만·사립 11만·어린이집 7만)만 확인. 앱 값은 원문 미확인 | 확인 필요 | 위와 동일 |
| childcare_fee | 양육수당 전환 시 15일 기준 | 15일 이전 신청이면 그 달, 이후면 다음 달 1일 | 확인 못 함 | 확인 필요 | https://central.childcare.go.kr/lcentral/cmmnpage/cmmnpage22.jsp |
| multi_child | 자동차 취득세 | 2자녀 50%(70만 한도), 3자녀 면제(140만), 18세 미만, 2027-12-31 | 동일 | 유지 | https://www.easylaw.go.kr/CSA/template/hwp/csm/1126/6-1-1-9/parsed/content.view.html |
| multi_child | 전기요금 | 3자녀·5인 이상 30%, 월 1.6만 | 동일(출산가구 36개월 조건은 해당 페이지에 없음) | 유지 | https://www.easylaw.go.kr/CSA/template/hwp/csm/1008/2-1-2-15/parsed/content.view.html |
| multi_child | 도시가스 | 3자녀 동절기 최대 1.8만 | 공식 금액 못 찾음(민간 정리글은 동절기 2.4만으로 앱 값과 다름) | 확인 필요 | https://www.easylaw.go.kr/CSA/template/hwp/csm/1126/5-1-3-30/parsed/content.view.html |
| multi_child | KTX·SRT | 25세 미만 2자녀 30%, 3자녀 50% | 코레일 '다자녀 행복' 안내와 동일 | 유지 | https://www.korail.com/ticket/discountSystem/childern |
| multi_child | 고속도로 | 3자녀 20%(07-28), 2자녀 10%(08-22), 주말·공휴일, 2029-08까지 | 동일. 대상은 '미성년 자녀'이며 표의 '19세 미만'은 확인 못 함, 차량 1대·하이패스 | 확인 필요 | https://www.korea.kr/news/policyNewsView.do?newsId=148973357 |
| multi_child | K-패스 | 2자녀 30%, 3자녀 50% | 정책브리핑 일치. 표의 '18세 이하 1명 포함 2명' 조건은 카드뉴스와 일부 다름 | 확인 필요 | https://www.korea.kr/news/policyNewsView.do?newsId=148957978 |
| multi_child | 자녀세액공제 | 25·55·95만(셋째부터 +40만), 2026년 9세 이상 | 동일(2026 9세 이상, 2027 10세 이상, 2017년생 제외) | 유지 | https://www.easylaw.go.kr/CSA/template/hwp/csm/626/3-4-1-18/parsed/content.view.html |
| idolbom | 시간당 요금 | 12,790원, 종합형 16,620원 | 동일 | 유지 | https://www.mogef.go.kr/sp/fam/sp_fam_f005.do |
| idolbom | 지원율·본인부담 | 85/60/30/15%, 1,918 / 5,116 / 8,952 / 10,870원 | 동일 | 유지 | 위와 동일 |
| idolbom | 소득 구분 | 중위 75/120/150/250% | 동일 | 유지 | 위와 동일 |
| idolbom | 다자녀 본인부담 10% 추가 할인 | 12세 이하 2명 이상 | 동일(인구감소지역 5% 추가 감면은 앱에 없음) | 유지 | 위와 동일 |
| idolbom | 영아종일제 36개월, 시간제 만 12세 | 36개월·12세 | 열람한 페이지에서 확인 못 함 | 확인 필요 | 위와 동일 |
| meta | 연락처 129 | 보건복지상담센터 | 아동수당·부모급여·첫만남이용권 상담 번호로 확인 | 유지 | https://www.bokjiro.go.kr/ssis-tbu/cms/pc/customer/counseling/02/index.html |
| meta | 연락처 1566-3232 | 한국사회보장정보원(바우처 잔액) | 국민행복카드 상담(단축번호 1번) 번호로 확인 | 유지 | 위와 동일 |
| meta | 연락처 아이사랑 콜센터 | **1661-9361**, 보육료·유아학비·양육수당 | 1661-9361은 **시간제보육 예약** 번호. 보육료 결제·입소대기·카드는 **1566-3232(단축 1번)** | **수정**(아이사랑 헬프데스크 1566-3232로 교체) | https://www.childcare.go.kr/?menuno=514 |
| meta | 연락처 1577-1000, 1350, 123 | 건보공단, 고용노동부, 한전 | 이번 검증에서 열람하지 못함 | 확인 필요 | - |
| quarterly | 2026 Q1 육아휴직 급여 '150→250만 인상·사후지급금 폐지' | 2026 Q1 변경으로 기재 | **2025-01-01 시행**. 2026에는 변경 없음 | **수정**(문구·분기 제목 정정, 체크리스트 m01a 문구 조정) | https://www.moel.go.kr/policy/policydata/view.do?bbs_seq=20250100172 |
| quarterly | 2026 Q1 '6+6 첫 달 200→250만 인상' | 2026 Q1로 기재 | 인상 시점을 공식 자료로 확인 못 함(2025년 민원 답변에서 '오른다'고 안내) | 확인 필요 | https://www.moel.go.kr/minwon/fastcounsel/fastcounselView.do?inetDcssMngId=202504090420316780191 |
| quarterly | 2026 Q1 출산휴가 월 220만, 단축 250/160만, 10시 출근제 | 2026 Q1 | 동일 | 유지 | https://www.korea.kr/multi/visualNewsView.do?newsId=148957546 |
| quarterly | 2026 Q4 난임휴가 4일 유급·336,840원·배우자 휴가 50일 전 | 2026 Q4 | 동일 | 유지 | https://biz.sbs.co.kr/amp/article/20000330221 |

내부 일관성 점검 결과는 다음과 같습니다.

- meta.js `caps` ↔ policies.js 표·본문: 부모급여, 보육료, 아동수당, 첫만남, 바우처, 육아휴직·6+6, 출산휴가, 단축, 아이돌봄, 기저귀·분유, 다자녀 금액은 서로 일치합니다. 예외는 `postpartumGov.second`(위 표)입니다.
- policies.js 내부 불일치 1건: 기저귀·조제분유가 stageLabel·서류 note에서는 중위 80%, benefit에서는 100%로 적혀 있었습니다(수정).
- checklists.js: m01a의 '새해 인상된 … 육아휴직 250만'이 2025년 인상을 2026년 인상처럼 읽혀서 문구를 고쳤습니다. 나머지 항목은 policies와 충돌 없음.
- README.md·QUARTERLY_UPDATE_GUIDE.md: 인용된 수치(아동수당 연령, 난임휴가, 부모급여 차액, 다자녀 기준)는 policies와 일치해 고치지 않았습니다.
- 테스트 기대값(`tests/validate-data.mjs`)은 바꿀 필요가 없었습니다.

## 3. 수정 사유 (6건)

1. **육아휴직 대상 연령 12세 → 만 8세 이하·초2 이하** (`parental_leave.stageLabel`): 육아휴직 대상은 만 8세 이하(초2 이하)이고, 만 12세 이하(초6 이하)는 육아기 근로시간 단축 기준입니다. 찾기쉬운 생활법령 「육아휴직 대상 및 기간」으로 확인.
2. **육아휴직 분할 네 번 → 세 번** (`parental_leave.benefit`): 2025-02-23부터 3회 분할이며 '네 번'은 민간 위키에만 있던 표현입니다.
3. **난임 비급여 '유착방지제' → '착상보조제'** (`infertility.benefit`): 구리·강남·대구·광주·수원 보건소 안내가 모두 '배아동결비 30만, 착상보조제·유산방지제 각 20만'으로 적었습니다.
4. **기저귀·조제분유 소득 기준 표기 통일** (`diaper_formula` stageLabel·benefit·서류 note): 2026-07부터 장애인·다자녀 가구는 중위 100% 이하(복지부 2026 예산안 보도). 같은 정책 안에 80%와 100%가 섞여 있어 100%로 통일하고 80%→100% 완화 사실은 benefit에 남겼습니다.
5. **연락처: 아이사랑 콜센터 1661-9361 → 아이사랑 헬프데스크 1566-3232** (`meta.contacts`): 1661-9361은 시간제보육 예약용입니다(아이사랑 포털 전화번호 안내). 보육료 결제·입소대기·카드 문의는 1566-3232(단축 1번)입니다. 필드 구조는 그대로 두고 값만 바꿨으며, 이 번호는 한국사회보장정보원 항목과 같아 두 항목의 note로 구분했습니다.
6. **2026 Q1 갱신 내역 정정** (`quarterly.js` Q1 제목·update 1, `checklists.js` m01a): 육아휴직 250/200/160만과 사후지급금 폐지는 2025-01-01 시행(고용노동부 「2025년 1월 1일부터 달라지는 육아지원제도」)이라 2026년 변경처럼 적은 문구를 바로잡았습니다.

`SOURCES.md`도 고쳤습니다: 난임 통지서 출처를 복지로 2026 안내로 교체(강남구 페이지는 3개월로 표기), 확인되지 않은 고시 번호 제2026-78호·제2025-12호를 삭제하고 확인된 고시(제2025-124호, 제2026-67호)와 링크로 대체, 육아휴직·기저귀·아이돌봄 출처 링크 추가, 이 보고서 링크 추가.

## 4. 확인 필요 목록 (바꾸지 않음)

| # | 위치 | 내용 | 필요한 확인 |
|---|---|---|---|
| 1 | meta.js `caps.nuriExtra`, childcare_fee | 3~5세 '5만 원 추가지원' | 교육부 「2026학년도 유아학비 지원계획」 원문(국가 지급인지 시·도교육청 재원인지, 어린이집 적용 여부) |
| 2 | childcare_fee | 국·공립 10만/사립 28만, 사립 방과후 7만 | 같은 계획서. 교육부 안내에 보이는 4~5세 부모부담 경감(공립 2만·사립 11만·어린이집 7만)과 관계 정리 |
| 3 | childcare_fee | 양육수당 전환 시 15일 기준 | 2026년 보육사업안내 |
| 4 | meta.js `caps.postpartumGov.second` | 1,794,000/402,000은 가형 값으로 보임(통합형 1,525,000/671,000) | 복지부 「2026년 산모신생아 건강관리 지원사업 안내」 표 원문(HWP·이미지라 열람 실패) |
| 5 | multi_child | 도시가스 동절기 1.8만 | 산업통상자원부 「도시가스요금 경감지원금액 한도」 지침(민간 글은 2.4만) |
| 6 | multi_child | 고속도로 '19세 미만', K-패스 '18세 이하 1명 포함 2명' | 한국도로공사·K-패스 공식 안내 |
| 7 | seoul_preg_postpartum | 쌍태아 220/270/300만 | 몽땅정보통 쌍태아 지급 기준 |
| 8 | parent_benefit | 해외 90일 이상 체류 시 정지 | 부모급여 사업안내 |
| 9 | birth_leave | 배우자 휴가 3회 분할, 출산전후휴가 급여 신청 12개월 | 남녀고용평등법 제18조의2·고용보험법 시행령 원문 |
| 10 | work_reduction | 1회 최소 3개월, 개시 30일 전 | 남녀고용평등법 제19조의2·시행령 |
| 11 | preg_work, high_risk | 임신기 단축 요건 원문, 고위험 지원 제외 항목 | 근로기준법 제74조, 복지부 모자보건 사업안내 |
| 12 | idolbom | 영아종일제 36개월·시간제 12세 | 성평등가족부 사업안내 |
| 13 | quarterly Q1 | 6+6 첫 달 200→250만 인상 시점 | 고용보험법 시행령 개정 이력 |
| 14 | meta.contacts | 1577-1000, 1350, 123 | 각 기관 누리집 |
| 15 | SOURCES.md | 보건복지상담센터 FAQ(2026-10-15), 성평등가족부 고시 번호, 사설 링크 `gyesanhub.com`(공식 출처 아님) | 공식 출처로 교체 |
| 16 | 개정 고시 | 「출산전후휴가 급여등 상한액 고시」 제2026-67호(2026-09-17) 본문 수치 | 고시 HWPX 원문 (2026 적용값은 제2025-124호로 확인함) |

## 5. 공식 URL 열림 확인

18개 `officialUrl`은 모두 도메인이 열립니다(2026-12-15). 접속 시험에서 이상이 있었던 것은 아래와 같습니다.

- `https://www.work24.go.kr`: HEAD 요청이 실패했으나 GET으로 제목 '고용24'를 읽음(열림).
- `https://www.idolbom.go.kr`: 첫 요청은 429(요청 제한), 재요청에서 `/front/`로 이동해 열림.
- `https://umppa.seoul.go.kr`: HEAD는 404였으나 GET은 200, 제목 '탄생육아 몽땅정보통'(열림).
- 404·이전 안내는 발견하지 못했습니다.

`SOURCES.md` 링크 중 **확인 필요**: `https://www.voucher.go.kr/...`는 이 환경에서 TLS 핸드셰이크가 실패해 열어보지 못했습니다(인증서 검증을 끄고 시험하는 것은 하지 않았습니다). `https://www.incheon.go.kr/earlychild/EC040301`는 봇 차단(403)으로 열람하지 못했습니다. `https://gyesanhub.com/...`는 열리지만 공식 출처가 아닙니다.

## 6. 다음 분기(2027 Q1) 반영 후보

2026 데이터에 섞지 않았습니다.

| 항목 | 이미 알려진 값 | 상태·확인할 것 | 출처 |
|---|---|---|---|
| 2027 기준 중위소득 | 4인 가구 6,929,885원(+6.7%), 1인 2,736,042원 | 2026-07-28 중앙생활보장위 의결. 아이돌봄 소득유형(75/120/150/250%), 산모신생아 150%, 기저귀 100% 금액 환산 필요 | https://www.newsis.com/view/NISX20260728_0003726285 |
| 2027 최저임금 | 시간급 10,700원(2026 10,320원), 2027-01-01 적용 | 고시 2026-08-05. 출산휴가·육아휴직 상·하한 역전 여부 확인 | https://www.news1.kr/amp/economy/employment-labor/6249119 |
| 출산전후휴가 급여등 상한액 2027 | 개정안 행정예고 2026-11-02(공고 제2026-491호) | 수치 미열람. 배우자 휴가·난임휴가 상한 포함 | https://www.moel.go.kr/info/lawinfo/lawmaking/view.do?bbs_seq=20261100031 |
| 아동수당 | 2027 만 10세 미만 | 연령은 확정. 지역 추가지급 금액 유지 여부 | https://www.korea.kr/news/policyNewsView.do?newsId=148961693 |
| 아이맞이지원금(첫만남이용권 대체)·아동기본수당 | 정부안: 2027-07-01 이후 출생아, 첫째 1,000만·둘째 1,200만·셋째 이상 1,500만(우대지역 +500만), 출생 후 1년간 분기별 현금 | 법 개정 전 정부 발표 단계. 국회 심의에서 시작 시점이 2027-01-01로 바뀌었다는 보도도 있어 시행일·금액·부모급여 통합 여부 확인 | https://www.bokjiro.go.kr/ssis-tbu/cms/pc/news/news/1310283_1114.html |
| 유아 무상교육·보육 | 2026 4~5세, 2027 3~5세로 확대 | 2026년 4~5세 확대가 앱에 없음(childcare_fee 보강 후보). 2027 단가 확인 | https://www.korea.kr/news/policyNewsView.do?newsId=148972376 |
| 아이돌봄 2027 | 취학·미취학 차등 폐지 보도 | 성평등가족부 고시 확인 후 요금·지원율 갱신 | https://www.mogef.go.kr/sp/fam/sp_fam_f005.do |
| 보육료 단가 2027 | 확인 못 함 | 1월 고시 | https://www.easylaw.go.kr/CSA/template/hwp/csm/626/2-3-1-30/parsed/content.view.html |
| 자녀세액공제 | 2027 10세 이상 | 2026 세제개편안(자녀 공제 확대, 출산·입양 공제 개편)은 확정 여부 확인 필요 | https://www.easylaw.go.kr/CSA/template/hwp/csm/626/3-4-1-18/parsed/content.view.html |
| 자동차 취득세 감면 | 2027-12-31 등록분까지 | 일몰 연장 여부(2028 Q1 이후) | https://www.easylaw.go.kr/CSA/template/hwp/csm/1126/6-1-1-9/parsed/content.view.html |

2026년에 이미 시행됐지만 앱에 없는 제도(보강 후보): 단기 육아휴직(2026-08-20, 연 1회 1~2주), 배우자 유산·사산휴가(2026-09-18, 5일 이내·최초 3일 유급), 배우자 임신 중 육아휴직 허용(2026-09-18), 육아기 근로시간 단축 거부 사유 중 '대체인력 채용 불가' 삭제(2026-09-18). 출처: https://www.lawtimes.co.kr/news/articleView.html?idxno=226934

## 7. `src/`·`index.html` 쪽에 남은 문제 (수정하지 않음)

1. `src/app.js:335` — 3~5세 어린이집 예상 지원액에 `caps.nuriExtra`(5만 원)를 더합니다. 이 값이 확인 필요(4절 1번)라 예상 금액 33만 원이 맞는지 불확실합니다.
2. `src/app.js:334` — `months < 87`이라 가정양육수당이 86개월에도 표시됩니다. 공식은 '86개월 미만'이므로 `months < 86`이 맞습니다.
3. `src/app.js:308-309` — 인구감소지역은 우대 1만 원만 더합니다. 특별지역(2만 원)과 상품권 수령(+1만 원)은 반영하지 않아 예상 아동수당이 11만 원으로 고정됩니다.
4. `src/app.js`는 `META.contacts`를 참조하지 않아(검색 결과 0건) 연락처 수정이 화면에 나타나지 않을 수 있습니다. 화면에서 쓰는 곳이 있는지 확인이 필요합니다.
5. `index.html:66` — '2026 Q4 검수 · 다음 검수 2027-03-15'가 하드코딩입니다. 분기 갱신 때 meta.js와 같이 손봐야 합니다.
6. 그 밖에 `src/`·`index.html`에서 틀린 수치·문구는 찾지 못했습니다(확인 범위: 숫자·기간·금액 문구 검색).
