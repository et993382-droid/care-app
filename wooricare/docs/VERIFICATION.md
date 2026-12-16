# 콘텐츠 사실 검증 보고서 (2026 Q4)

- 검증일: 2026-12-15 / 기준 분기: 2026 Q4
- 대상: `data/meta.js`, `data/policies.js`, `data/checklists.js`, `data/quarterly.js`, `docs/SOURCES.md`, `README.md`, `QUARTERLY_UPDATE_GUIDE.md`
- 이 문서의 “공식 확인값”은 아래 방법으로 직접 읽은 공식 페이지의 값입니다. 읽지 못한 값은 추정하지 않고 ‘확인 필요’로 남겼습니다.

## 1. 방법

1. 앱 데이터 5개 파일과 SOURCES.md 를 읽고 정책 18개의 핵심 수치·URL·전화번호를 목록화했습니다.
2. 성평등가족부(mogef.go.kr), 양육비이행관리원, 정책브리핑(korea.kr), 정부24, 법제처 국가법령정보센터(소득세법 부칙·지방세특례제한법), 한국장학재단, 한국도로공사 고속도로 통행료 누리집(hipass.co.kr), 코레일 안내(정부24·생활법령), 한국에너지공단 에너지바우처, 법무부, 서울시 공식 누리집, 교육부 자료를 웹으로 다시 열어 대조했습니다. 뉴스·블로그·민간 해설은 단독 근거로 쓰지 않았고, 표에는 공식 출처만 적었습니다.
3. `officialUrl` 과 SOURCES.md 의 URL 30개를 HTTP 로 열어 보았습니다(결과는 5절).
4. meta.js ↔ policies.js ↔ quarterly.js ↔ checklists.js ↔ README.md 수치와 `estimate` 단위를 대조했습니다(6절).
5. 공식 자료로 틀렸다고 확인된 값만 고쳤고, 근거를 못 찾은 값은 바꾸지 않았습니다. 2027년 값은 2026 데이터에 섞지 않고 7절에 모았습니다.
6. 최근 커밋(e9ee19c·bf113c7·66c01f0·9a7c0ed)의 보정 내용도 독립적으로 다시 확인했습니다. 다누리 URL 교체, 2026년 한부모 65% 확대 명시, 고속도로·도시가스 기준 시점 보강은 모두 공식 자료와 맞았습니다(고속도로는 이번에 추가 보정).

## 2. 확인 결과 표

조치: 유지 = 공식 확인값과 같음 / 수정 = 이번에 고침 / 확인 필요 = 공식 자료로 확인하지 못해 바꾸지 않음

| # | 정책 id | 항목 | 앱의 기존 값 | 공식 확인값 | 조치 | 출처 URL |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | (meta) | 2026 기준중위소득 | 1인 2,564,238 ~ 6인 8,555,952 | 4인 6,494,738, 1인 2,564,238(2027 발표 비교 자료)과 65% 상한 역산 일치 | 유지 | https://www.bokjiro.go.kr/ssis-tbu/cms/pc/news/promotion/1308418_1118.html |
| 2 | (meta) | 65% 상한 2~6인 | 2,729,540 / 3,483,373 / 4,221,580 / 4,911,867 / 5,561,369 | 같음 | 유지 | https://www.mogef.go.kr/sp/fam/sp_fam_f006.do |
| 3 | (meta) | 72% 상한 2~6인 | 3,023,490 ~ 6,160,285 | 72% 기준은 확인(f007). 금액 자체는 공식 표를 못 보고 기준중위소득×0.72 계산이 일치하는 것만 확인 | 유지 | https://www.mogef.go.kr/sp/fam/sp_fam_f007.do |
| 4 | (meta) | 근로소득 30% 공제 `incomeDeductionWork` | 0.3 | 공식 페이지에서 확인 못함 | 확인 필요 | - |
| 5 | (meta) | 연락처 1577-1366, 1577-4206, 1588-7788, 1599-2000, 1544-9654, 1644-6621, 1577-2514 | 위 번호 | 각 기관 안내·생활법령에서 같은 번호 확인 | 유지 | https://www.mogef.go.kr/sp/fam/sp_fam_f006.do · https://www.idolbom.go.kr |
| 6 | (meta) | 보건복지상담센터 129 | 129 | 이번에 직접 조회하지 않음 | 확인 필요 | - |
| 7 | (meta) | 다누리콜센터 13개 언어 | 13개 | 정부 보도자료(과거) 13개 언어 목록. liveinkorea 현재 페이지에는 언어 수 없음 | 유지 | https://www.liveinkorea.kr/web/lay1/S1T118C120/contents.do |
| 8 | single_parent_allowance | 아동양육비 금액 | 자녀 1인당 월 23만원 | 같음(2026.1~) | 유지 | https://www.mogef.go.kr/sp/fam/sp_fam_f006.do |
| 9 | single_parent_allowance | 대상 연령 | 18세 미만, 고3 12월까지 22세 미만 | 같음 | 유지 | 위와 같음 |
| 10 | single_parent_allowance | 소득기준 | 중위 65%(63→65% 확대) | 65% 이하 | 유지 | 위와 같음 |
| 11 | single_parent_allowance | 추가아동양육비 | 월 10만원(조손·35세 이상 미혼 5세 이하, 청년 25~34세 18세 미만) | 같음 | 유지 | 위와 같음 |
| 12 | single_parent_allowance | 학용품비 | 연 10만원 | 같음 | 유지 | 위와 같음 |
| 13 | single_parent_teen | 아동양육비 | 0~1세 40만 / 2세 이상 37만 | 같음 | 유지 | https://www.mogef.go.kr/sp/fam/sp_fam_f007.do |
| 14 | single_parent_teen | 학습지원·자립촉진수당 | 연 154만 / 월 10만 | 같음(24세 이하, 증명서 72%) | 유지 | 위와 같음 |
| 15 | single_parent_teen | 지급일 | 매월 20일 | 공식 지급일 안내를 못 찾음 | 확인 필요 | - |
| 16 | child_support_advance | 월 지급액 | 자녀 1인당 월 최대 20만원 | 같음 | 유지 | https://www.childsupport.or.kr/lay1/S1T134C136/contents.do |
| 17 | child_support_advance | 소득기준 폐지 | 2026-10-29(중위 150%→없음) | 같음(법률 제21600호, 정책브리핑·성평등가족부 보도) | 유지 | https://www.korea.kr/news/policyNewsView.do?newsId=148974454 · https://www.mogef.go.kr/nw/enw/nw_enw_s001d.do?bbtSn=714268 |
| 18 | child_support_advance | 대상 연령 | 만 18세까지 | 양육비이행관리원: 만 18세까지 / 성평등가족부 보도: 미성년이 성년에 이를 때까지(표현 상이) | 확인 필요 | 위 두 곳 |
| 19 | child_support_advance | 지급일 | 매월 25일 | 성평등가족부 보도: 보통 매월 25일 | 유지 | https://www.mogef.go.kr/nw/enw/nw_enw_s001d.do?bbtSn=714268 |
| 20 | child_support_advance | 요건(집행권원·직전 3개월 평균 미만·이행확보 노력) | 동일 | 같음 | 유지 | https://www.childsupport.or.kr/lay1/S1T134C136/contents.do |
| 21 | child_support_advance | 우편 접수 주소 | 서울 중구 퇴계로 173, 24층 | 이번에 확인 못함 | 확인 필요 | - |
| 22 | single_parent_housing | 주거급여 선정기준 | 중위 48% | 48%(2026 4인 3,117,474원) | 유지 | https://www.molit.go.kr/USR/I0204/m_45/dtl.jsp?idx=18653 |
| 23 | single_parent_housing | 보호대상 한부모 매입·전세임대 1순위 | 1순위 | 같음 | 유지 | https://www.mogef.go.kr/cs/opf/cs_opf_f042.do |
| 24 | single_parent_housing | 버팀목 한부모 우대 1.0%p·연소득 5천만원·수도권 한도 1.2억 | 동일 | 공식 자료로 확인 못함 | 확인 필요 | https://enhuf.molit.go.kr |
| 25 | single_parent_housing | 디딤돌 한부모 0.5%p·연소득 6천만원 | 동일 | 공식 자료로 확인 못함 | 확인 필요 | 위와 같음 |
| 26 | single_parent_housing | 매입임대 보증금 지원 최대 1,200만원 | 동일 | 블로그에서만 확인(공식 공고 미확인) | 확인 필요 | https://apply.lh.or.kr |
| 27 | single_parent_housing | 2026.1부터 전세임대 법인 소유 주택 계약 불가 | 동일 | 이번에 확인 못함 | 확인 필요 | - |
| 28 | single_parent_facility | 생활보조금 | 가구당 월 10만원(65% 이하) | 같음 | 유지 | https://www.mogef.go.kr/sp/fam/sp_fam_f006.do |
| 29 | single_parent_facility | 입소 소득기준 | 중위 100% 이하(`incomeMax: 100`) | 공식 안내는 ‘무주택 저소득 한부모가족’이라고만 하고 100%는 없음 | 확인 필요 | https://www.mogef.go.kr/sp/fam/sp_fam_f008.do |
| 30 | multicultural_visit_edu | 한국어 1~4단계, 부모교육 3회(18개월), 자녀생활 만 3~12세(초등 재학 시 12세 초과 가능) | 동일 | 같음 | 유지 | https://www.gov.kr/portal/service/serviceInfo/PTR000050660 |
| 31 | multicultural_visit_edu | 소득구간별 본인부담 시작 시점 | policies.js 2014.10 / SOURCES.md 2024.10(서로 다름) | 정부24 원문 표기 ‘14. 10월부터’ | SOURCES.md 수정(2014 표기로 정리, 연도 확인 필요 병기) | 위와 같음 |
| 32 | multicultural_language | 대상·기간·비용 | 만 12세 이하, 1회 6개월, 무료 | 같음 | 유지 | https://www.liveinkorea.kr/web/lay1/S1T118C120/contents.do |
| 33 | multicultural_translate | 통번역 무료, 센터별 1~4개 언어, 이중언어 코칭 | 동일 | 같음(언어 이름은 ‘타갈로그어’로 표기, 앱은 ‘필리핀어’) | 유지 | 위와 같음 |
| 34 | multicultural_child_edu | 서울 교육활동비 | 초 40·중 50·고 60만원, 중위 100% 이하, 교육급여 미수급, 7~18세 | 같음 | 유지 | https://news.seoul.go.kr/welfare/archives/561680 |
| 35 | multicultural_child_edu | 방문학습 | 만 3~15세 | 같음 | 유지 | 위와 같음 |
| 36 | multicultural_nationality | 영주 70시간·국적 100시간 | 동일 | 같음(한국사회 이해 과정) | 유지 | https://www.immigration.go.kr/moj/369/subview.do |
| 37 | multicultural_nationality | 사전평가 응시료 | 38,000원 | 같음 | 유지 | 위와 같음 |
| 38 | multicultural_nationality | 교육비 | ‘무료’(요약·하이라이트·예상지원 메모) | 법무부: 2025-01-01부터 교육비 일부 유료화(단계별 금액·면제 대상은 공식 원문 미확인) | 수정(‘무료’ 표현 삭제, 일부 유료 명시) | https://www.moj.go.kr/bbs/moj/182/588041/artclView.do |
| 39 | multicultural_nationality | 가족센터 결혼이민자 역량강화 한국어 7개 과정 | 동일 | 이번에 확인 못함 | 확인 필요 | - |
| 40 | multi_car_tax | 2자녀 | 취득세 50%, 70만원 한도 | 같음(제22조의2 제2항) | 유지 | https://www.law.go.kr/LSW/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1032180475 |
| 41 | multi_car_tax | 3자녀 이상 | 140만원 한도 면제, 7~10인승·15인승 이하 승합·1톤 이하 화물 전액, 200만원 초과 시 15% 최소납부 | 같음(200만원 초과 시 감면율 85%) | 유지 | https://www.easylaw.go.kr/CSA/template/hwp/csm/1126/6-1-1-9/parsed/content.view.html |
| 42 | multi_car_tax | 기한 | 2027-12-31 | 같음 | 유지 | 위와 같음 |
| 43 | multi_utility | 전기 | 3자녀 이상 30%, 월 16,000원 한도 | 같음 | 유지 | https://news.seoul.go.kr/welfare/archives/147531 |
| 44 | multi_utility | 도시가스 | 동절기 18,000 / 기타 2,470 | 같음(서울시 2026-04 갱신 안내) | 유지 | 위와 같음 |
| 45 | multi_utility | 취사전용 도시가스 | 월 420원 | 공식 자료에서 확인 못함 | 확인 필요 | - |
| 46 | multi_utility | 지역난방 | 월 4,000원 | 같음(서울시 안내상 연 1회 8월 일괄 지원) | 유지 | https://news.seoul.go.kr/welfare/archives/147531 |
| 47 | multi_utility | 서울 하수도 | 2자녀 이상 30%, 2026-03 납기분부터 | 같음(18세 이하 자녀 2명 이상) | 유지 | https://mediahub.seoul.go.kr/archives/2016758 |
| 48 | multi_transit | KTX 다자녀 행복 | 25세 미만 자녀 2명·2자녀 30%·3자녀 50%·3명 이상 동승·1일 2회·월 8회·명절 제외 | 같음 | 유지 | https://www.gov.kr/portal/service/serviceInfo/B55145700033 |
| 49 | multi_transit | K-패스 | 월 15회 이상, 2자녀 30%·3자녀 50% | 같음(기본 환급률) | 유지 | https://www.korea.kr/news/policyNewsView.do?newsId=148970488 |
| 50 | multi_transit | KTX·SRT 통합 시점 | 2026-09 | 2026-09-01 통합 운행, 코레일+ 앱 | 유지 | https://www.korea.kr/news/policyNewsView.do?newsId=148970171 |
| 51 | multi_transit | SRT 구간에도 다자녀 행복 기준 적용(quarterly Q3 문구) | ‘함께 적용합니다’ | 통합 발표·생활법령 어디에도 SRT 구간 다자녀 적용 언급 없음 | 확인 필요 | https://www.korea.kr/news/policyNewsView.do?newsId=148970171 |
| 52 | multi_transit | 고속도로 통행료 감면 | 3자녀 이상 20%, ‘2026년 하반기부터’ | 만 19세 미만 자녀 2명 이상, 주말·공휴일, 한국도로공사 고속도로(민자 제외), 2자녀 10%·3자녀 이상 20%, 3자녀 2026-07-28·2자녀 2026-08-22 시행, 2029-08-21까지 | 수정(2자녀 10%·시행일·기한·대상 도로 반영, 체크리스트 m7-1 동기) | https://www.hipass.co.kr/mchldRdct/noticeForTwo.do · https://www.korea.kr/news/policyNewsView.do?newsId=148973357 |
| 53 | multi_housing | 다자녀 특별공급 | 미성년 자녀 2명 이상(태아 포함), 공공분양 85㎡ 이하 소득 120% 이하 | 같음 | 유지 | https://www.easylaw.go.kr/CSA/template/hwp/csm/1126/3-1-1-12/parsed/content.view.html |
| 54 | multi_housing | 버팀목 0.7%p·한도 2.5억·연소득 6천만원, 디딤돌 한도 3.2억·연소득 7천만원·주택 6억원 | 동일 | 공식 자료로 확인 못함 | 확인 필요 | https://enhuf.molit.go.kr |
| 55 | multi_scholarship_tax | 다자녀 국가장학금 구간·금액 | 셋째 이상 1~8구간 전액, 첫째·둘째 610/505/465만, 9구간 135만(셋째 9구간 200만) | 같음(한국장학재단 안내, 2027 예산안 기준 표기) | 유지 | https://www.kosaf.go.kr/ko/scholar.do?pg=scholarship05_12_10&ttab1=1 |
| 56 | multi_scholarship_tax | 2027학년도 1학기 신청 | 2026-11-24 ~ 2027-01-07 | 같음(서류·가구원 동의는 2027-01-14 18시까지) | 유지 | 위와 같음 |
| 57 | multi_scholarship_tax | 자녀세액공제 연령 | 2026 귀속 9세 이상, 2017년생 제외 | 소득세법 부칙(법률 제21548호) 제2조: 2026 귀속 9세 이상, 2017년 출생 자녀는 단계 기준 적용 제외 | 유지 | https://www.law.go.kr/LSW/lsRvsDocInfoR.do?lsiSeq=285523 |
| 58 | multi_scholarship_tax | 자녀세액공제 금액 | 1명 25만·2명 55만·3명 95만, 3명 초과 1명당 40만 | 연령은 법령 확인, 금액은 법령 조문을 직접 못 읽음(보도·해설 자료와는 일치) | 확인 필요 | - |
| 59 | multi_scholarship_tax | 출산세액공제 | 첫째 30만·둘째 50만·셋째 이상 70만 | 법령 조문 직접 미확인(2026 세제개편안은 재정지원 전환안 포함, 7절) | 확인 필요 | - |
| 60 | multi_scholarship_tax | caution 문구 ‘8세 미만 자녀는 출산세액공제·의료비 공제’ | 8세 미만 | 9세 이상 기준이므로 9세 미만·2017년생이 대상 밖 | 수정(‘9세 미만 자녀와 2017년생’) | https://www.law.go.kr/LSW/lsRvsDocInfoR.do?lsiSeq=285523 |
| 61 | (meta) | ‘만 9세’ 전환 배너 제목 ‘자녀세액공제 대상이 되는 나이예요’ | 만 9세면 대상이라는 뜻 | 2017년생(2026 귀속 9세)은 제외라 제목이 같은 문구의 괄호와 충돌 | 수정(제목을 ‘9세 이상(2017년생 제외)부터 받아요’로) | 위와 같음 |
| 62 | multi_scholarship_tax | 6세 이하 의료비 한도 없음, 12학점·80점 성적 기준 | 동일 | 이번에 확인 못함 | 확인 필요 | - |
| 63 | idolbom | 2026 요금 | 기본형 12,790 / 종합형 16,620원 | 같음 | 유지 | https://www.mogef.go.kr/sp/fam/sp_fam_f005.do |
| 64 | idolbom | 정부지원 비율 | ‘15~85%’ | 기본형 취학 전 15~85%, 취학 후 10~80% → 전체 10~85% | 수정 | https://www.mogef.go.kr/cs/opf/cs_opf_f931.do |
| 65 | idolbom | 가형 75%·나 120%·다 150%·라 250% | 동일 | 같음 | 유지 | https://www.mogef.go.kr/sp/fam/sp_fam_f005.do |
| 66 | idolbom | 연 이용시간 | 한부모·조손 1,080 / 일반 960 | 같음 | 유지 | 위와 같음 |
| 67 | idolbom | 추가지원 | 다자녀(12세 이하 2명 이상) 본인부담 10%, 인구감소지역 5%, 한부모·조손 가형 이용요금 5% | 같음 | 유지 | https://www.mogef.go.kr/cs/opf/cs_opf_f931.do |
| 68 | idolbom | 다문화가구 12세 이하 2명 이상 양육공백 인정, 한부모·조손·다문화 우선 제공 | 동일 | 우선제공은 다자녀만 확인, 나머지는 확인 못함 | 확인 필요 | https://www.easylaw.go.kr/CSA/template/hwp/csm/1126/4-1-2-20/parsed/content.view.html |
| 69 | education_cost | 교육활동지원비 | 초 502,000 / 중 699,000 / 고 860,000원 | 같음 | 유지 | https://www.moe.go.kr/boardCnts/viewRenew.do?boardID=294&boardSeq=105459&lev=0&m=020 |
| 70 | education_cost | 교육급여 기준 | 중위 50% | 같음(4인 월 3,247,369원) | 유지 | 위와 같음 |
| 71 | education_cost | 방과후 자유수강권 | 서울 연 80만 / 그 외 60만원(`afterSchoolSeoul/Other`) | 공식 자료에서 확인 못함 | 확인 필요 | - |
| 72 | education_cost | 인터넷 통신비 | 월 19,250원 | 공식 자료에서 확인 못함(지역별 상이) | 확인 필요 | - |
| 73 | education_cost | 초1 입학준비금 | 20만원(교육청별) | 서울시 초 20만원 확인 | 유지 | https://mediahub.seoul.go.kr/archives/2003582 |
| 74 | education_cost | 집중신청기간 | ‘3월 초~중순’ | 2026년 3월 3일~3월 20일 | 유지 | https://www.bokjiro.go.kr/ssis-tbu/cms/pc/customer/notice/1309394_1141.html |
| 75 | culture_energy | 문화누리카드 | 연 15만원(청소년·준고령 16만), 신청 2/2~11/30, 사용 12/31 | 같음 | 유지 | https://www.mcst.go.kr/kor/s_policy/subPolicy/cultureart/cultureart06.jsp |
| 76 | culture_energy | 에너지바우처 금액 | 1인 295,200 ~ 4인 701,300원 | 같음 | 유지 | https://news.seoul.go.kr/env/archives/570227 |
| 77 | culture_energy | 신청기간 | 2026-06-15 ~ 12-31 | 같음 | 유지 | https://www.korea.kr/news/policyNewsView.do?newsId=148966678 |
| 78 | culture_energy | 금액 의미·사용기간 | ‘동절기 총액, 하절기만 선택하면 괄호 금액’ | 연간 총액(월별 아님), 사용 2026-07-01 ~ 2027-05-31, 하절기·동절기 구분 없이 사용. 괄호 금액은 연탄쿠폰 등 타 연료 지원 시 | 수정 | https://news.seoul.go.kr/env/archives/570227 |
| 79 | culture_energy | 에너지바우처 대상 | summary ‘기초생활수급·차상위 가구는 …에너지바우처’, Q2 알림 대상 ‘기초수급·차상위’ | 생계·의료·주거·교육급여 수급자(+세대원 특성). 차상위는 문화누리 대상 | 수정(summary·Q2 알림 대상·제목 정리) | 위와 같음 |
| 80 | (quarterly) | Q2 2학기 국가장학금 1차 신청 | 5/22~6/22 | 같음(2차는 8/12~9/9, 체크리스트 m8-3과 일치) | 유지 | https://www.bokjiro.go.kr/ssis-tbu/cms/pc/news/promotion/1310204_1118.html |
| 81 | (quarterly) | Q3 아이돌봄 여름방학 단기·다문화 언어발달 하반기 모집 | 진행됨 | 일정 공고를 확인하지 못함 | 확인 필요 | - |
| 82 | (meta) | 다자녀 취득세 감면 종료일 `endDate` | 2027-12-31 | 같음 | 유지 | 위 40~42와 같음 |

집계: 확인한 항목 82개(표의 번호 기준). 유지 53개, 수정 8개(데이터 7개 + SOURCES.md 1개; 3절에는 체크리스트·분기 알림·SOURCES 출처 URL 교체 등 연동 수정이 더 있음), 확인 필요 21개(4절에 17개 묶음으로 정리). 일부 사안은 한 행으로 묶어 확인했습니다.

## 3. 수정 사유 (적용한 변경)

| 파일 | 변경 | 사유 |
| --- | --- | --- |
| `data/policies.js` multi_transit | 고속도로 통행료: 3자녀 20%만 있던 문구를 ‘만 19세 미만 자녀 2명 이상, 2자녀 10%·3자녀 이상 20%, 3자녀 2026-07-28·2자녀 2026-08-22 시행, 2029-08-21까지, 한국도로공사 고속도로(민자 제외)’로 교체. summary·highlights 동기 | 한국도로공사 통행료 누리집과 정책브리핑이 2자녀 10%·시행일·기한을 명시. 기존 문구는 2자녀 가구를 안내에서 빠뜨림 |
| `data/checklists.js` m7-1 | ‘3자녀 … 20%’ → ‘2자녀 10%·3자녀 이상 20%’ | 위와 동일 |
| `data/policies.js` idolbom | 정부지원 ‘15~85%’ → ‘10~85%(취학 전 15~85%·취학 후 10~80%)’ | 성평등가족부 2026 요금표에서 취학 후 라형 정부지원이 10% |
| `data/policies.js` culture_energy | 에너지바우처 괄호 설명 교체, 사용기간 추가, summary 대상 정리 | 에너지바우처는 연간 총액이고 계절 선택 개념이 없음. 괄호 금액은 연탄 등 타 연료 지원 금액. 대상은 기초생활 4개 급여 수급자 |
| `data/quarterly.js` Q2 push | 대상 ‘기초수급·차상위’ → ‘기초생활수급’, 제목 ‘여름·겨울 …’ → ‘에너지바우처 신청하세요’ | 같은 사유. 연 1회 신청이며 차상위는 에너지바우처 대상이 아님 |
| `data/policies.js` multicultural_nationality | ‘무료’ 표현을 summary·highlights·estimate 메모에서 삭제하고 ‘2025-01-01부터 일부 유료’ 추가 | 법무부 보도자료가 2025-01-01 일부 유료화를 공지(금액·면제 대상은 확인 못해 숫자는 적지 않음) |
| `data/policies.js` multi_scholarship_tax caution | ‘8세 미만’ → ‘9세 미만 자녀와 2017년생’ | 소득세법 부칙: 2026 귀속 9세 이상, 2017년생 제외. 기존 ‘8세 미만’은 8세 자녀를 빠뜨림 |
| `data/meta.js` transitionPoints age9 | 제목 변경 | 제목이 같은 배너의 ‘2017년생 제외’ 안내와 충돌 |
| `docs/SOURCES.md` | 방문교육 본인부담 시작 연도 정리, 시설 행의 출처 URL 교체(cs_opf_f042 는 공공주택 안내 페이지), 고속도로·에너지바우처·사회통합 행 보강, 머리말에 VERIFICATION.md 안내 | 내부 불일치(2014 vs 2024)와 출처-내용 불일치 해소 |

`data/meta.js` 의 수치 필드와 `README.md`·`QUARTERLY_UPDATE_GUIDE.md` 는 인용 수치가 모두 공식값과 맞아 바꾸지 않았습니다. 데이터 스키마와 정책 수는 그대로입니다.

## 4. ‘확인 필요’ 목록 (바꾸지 않음)

1. 근로소득 30% 공제(`singleParent2026.incomeDeductionWork`)
2. 청소년한부모 ‘매월 20일’ 지급일
3. 양육비 선지급 대상 연령 표기(관리원 ‘만 18세까지’ vs 성평등가족부 보도 ‘성년까지’)와 우편 접수 주소
4. 한부모 주거: 버팀목·디딤돌 우대금리·소득·한도, 매입임대 보증금 1,200만원, 전세임대 법인주택 제한
5. 한부모가족복지시설 입소 소득기준 100% (`single_parent_facility.incomeMax`) — 필터 값에 쓰이므로 우선 확인 권장
6. 사회통합프로그램 단계별 교육비 금액·면제 대상, 가족센터 역량강화 한국어 7개 과정
7. 취사전용 도시가스 월 420원
8. SRT 구간 다자녀 행복 적용 여부(quarterly Q3 문구 ‘함께 적용합니다’의 근거)
9. 다자녀 주거: 버팀목 0.7%p·2.5억, 디딤돌 3.2억·소득·주택가액
10. 자녀세액공제 금액(25/55/95만, 초과 1명당 40만)·출산세액공제 금액·6세 이하 의료비 한도 없음
11. 국가장학금 성적 기준(12학점·80점)
12. 아이돌봄: 다문화가구 양육공백 인정, 한부모·조손·다문화 우선제공
13. 교육비: 방과후 자유수강권 서울 80만·그 외 60만원, 인터넷 통신비 월 19,250원
14. 보건복지상담센터 129(이번에 조회하지 않음)
15. Q3 알림: 여름방학 아이돌봄 단기·언어발달 하반기 모집 진행 일정
16. 방문교육 자녀생활 본인부담 시작 연도(정부24 표기 ‘14. 10월’을 2014년으로 읽었음)
17. 한국 정부·지자체 사이트가 봇 접근을 막은 URL: `https://www.busan.go.kr/car/crreduceraise`(SOURCES.md 보조 출처, HTTP 401). 브라우저에서 열리는지 확인 필요

## 5. URL 점검 (2026-12-15, curl)

SOURCES.md 와 policies.js 의 URL 30개 중 29개가 HTTP 200(리다이렉트 포함)입니다. 404·이전 페이지는 없었습니다.

- 최종 URL 이 바뀐 것: `apply.lh.or.kr`→`/`, `enhuf.molit.go.kr`→`/landing.html`, `www.gov.kr/portal/rcvfvrSvc/main`→`plus.gov.kr/portal/benefitV2/`, `liveinkorea.kr`→`/intro.do`, `idolbom.go.kr`→`/front/`. 모두 정상 열림.
- 열림은 확인했으나 내용이 출처 설명과 달랐던 것: `mogef.go.kr/cs/opf/cs_opf_f042.do` 는 한부모 공공주택 지원 안내 페이지입니다(시설 입소 아님). SOURCES.md 에서 시설 행 출처를 교체했습니다.
- 응답 이상: `busan.go.kr/car/crreduceraise` HTTP 401(자동 접근 차단으로 보이나 확인 필요).
- 일부 페이지(국가장학금 소개, 에너지바우처 voucher.go.kr)는 본문을 가져오지 못했고, 같은 내용을 한국장학재단·서울시·한국에너지공단 검색 결과로 대신 확인했습니다.

## 6. 내부 일관성

- meta.js 수치(65%·72% 상한, 23만·10만·40/37만·154만, 선지급 20만, 취득세 70만/140만, 전기 16,000·가스 18,000/2,470/420·난방 4,000, KTX 30/50%·일 2회·월 8회, 아이돌봄 12,790/16,620·1,080/960·10/5/5%, 에너지바우처, 교육활동지원비, 장학금 구간, 세액공제) ↔ policies.js 표·본문 ↔ quarterly.js ↔ checklists.js ↔ README.md(정책 18개·체크리스트 36항목·분기 4개·검수일 2026-12-15/2027-03-15): 서로 일치합니다. 이번 수정으로 생긴 불일치 없음.
- meta.js 에는 고속도로 수치 필드가 없고 `README.md` 도 고속도로를 인용하지 않아 추가 동기화가 필요 없습니다.
- 검증 스크립트가 보는 65%·72% 상한 계산과 정책 18개는 변경 후에도 통과합니다.
- `estimate` 단위: 아동양육비·선지급·교육활동비·교육급여는 `perChildMonthly/perChildAnnual`, 시설 생활보조금·전기 한도는 `fixedMonthly`, 취득세는 `once` 로 설명과 맞습니다. 예외 한 건: `culture_energy.estimate` 는 `fixedAnnual` 15만원인데 메모는 ‘문화누리 1인’입니다. 문화누리카드는 1인당 지급이라 가구원 수만큼 받을 수 있어 단위와 설명이 어긋납니다(단위 체계에 맞는 값이 없어 그대로 둠, 합산 시 과소 추정).
- 선지급 `incomeMax: null` 은 2026-10-29 소득기준 폐지와 일치합니다.

## 7. 다음 분기(2027 Q1) 반영 후보 (2026 데이터에 섞지 않음)

| 항목 | 현재 확인된 내용 | 비고 |
| --- | --- | --- |
| 2027년 기준중위소득 | 2026-07-28 중앙생활보장위원회 의결: 4인 6,929,885원(+6.70%), 1인 2,736,042원. 급여 비율 생계 32%·의료 40%·주거 48%·교육 50% 유지, 산정방식 개편 | https://www.korea.kr/news/customizedNewsView.do?newsId=148969545 (보도 요약). 고시 원문·2~6인 값은 2027-01 확인 필요. `medianIncome2026`→`2027` 이름 변경과 65%·72% 상한 재계산 필요 |
| 한부모 소득기준 | 2027 예산안에 중위 66% 이하 완화가 포함됐다는 보도 | 국회 확정 전 |
| 자녀세액공제 | 2027 귀속 10세 이상(소득세법 부칙, 2029년 12세, 2030년 13세) | 2017년생 제외 규정 계속. 출산·입양 세액공제를 재정지원으로 전환하는 2026 세제개편안 포함 여부 확정 확인 |
| 다자녀 국가장학금·국가장학금 | 2027-1학기부터 학자금 지원구간이 10구간→5구간(가~마) 체계로 개편(1~3→가, 4~6→나, 7~8→다, 9→라). 금액은 2027 정부예산안 기준 | 앱의 ‘1~8구간/9구간’ 표기를 ‘가~다/라 구간’으로 바꿀지 판단 |
| 다자녀 취득세 감면 | 일몰 2027-12-31. 2029-12-31까지 연장하는 개정안이 국회 기록에 있음 | 통과 여부 미확인 |
| 한부모 주거 | LH 전세임대·매입임대 2026년 공고 변동 | 4절 4번과 함께 확인 |
| 다자녀 특별공급 | 2자녀 확대·소득·자산 요건 완화 시행 시점이 자료마다 다름(국토교통부 운용지침 개정) | 운용지침 최종 고시 확인 |
| 고속도로 통행료 | 시행 중(2029-08-21까지). 신청 방법·유효기간 규정 변동 가능 | |
| K-패스 | 2026년 한시 인상(4~9월) 종료 여부와 2027 환급률 | 공식 누리집 확인 |
| 아이돌봄·교육급여·문화누리·에너지바우처 | 2027 요금·금액 고시 | 교육급여 활동지원비 인상 보도 있음(금액 미확인) |
| 양육비 선지급 | 시행령 개정안(2026-06-24~08-03 입법예고) 최종 시행 여부 | 대상 연령 표기 정리 포함 |

## 8. src/·index.html 쪽에 남은 문제

수정하지 않았고 위치만 적습니다.

- `src/app.js`, `index.html` 에서 금액·나이·정책 수치를 하드코딩한 곳을 검색했을 때 사실 오류는 찾지 못했습니다(`index.html:7` 메타 설명은 수치 없음, `index.html:216` 청소년한부모 ‘만 24세 이하’는 공식값과 일치). 앱 로직 전체를 코드 리뷰한 것은 아닙니다.
- 전환 포인트 `age9`(`data/meta.js`)는 `bandIds: ['elementary']`, `maxChildAge: 9` 로 만 9세 이하 가장 어린 자녀에게 뜹니다. 2026 귀속 자녀세액공제는 9세 이상이지만 2017년생이 제외되어, 같은 배너가 ‘대상’처럼 읽히지 않도록 `src` 쪽 표시 문구를 확인하세요(데이터 제목은 이번에 정리함).
- `README.md:68`(전환 포인트 목록 ‘만 9세(자녀세액공제 대상)’)도 같은 표현입니다. 수치 인용이라 수정 범위이지만 의미 판단이 필요해 그대로 두었습니다.
- `culture_energy.estimate` 단위 불일치(6절)는 `src/app.js` 의 요약 계산 로직에서 ‘1인당 연’ 단위가 필요하면 반영해야 합니다.
