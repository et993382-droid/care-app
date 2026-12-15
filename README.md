# 케어 시리즈 (Care Series)

돌봄을 맡은 보호자와, 자립·은퇴라는 전환점에 선 사람이 **"지금 무엇을 신청하고 무엇을 준비해야 하는지"**를 한 화면에서 확인하는 정적 웹앱 모음입니다. 빌드 도구도, 외부 CDN도, 서버도 쓰지 않습니다. `index.html`을 열면 바로 동작하고, GitHub Pages에 올리면 그대로 URL이 됩니다.

| 앱 | 누구를 위한 앱 | 담긴 내용 | 경로 |
|---|---|---|---|
| 💗 **아이봄케어** | 임신·출산·영유아 자녀를 키우는 부모 | 정책 18개 · 월별 체크리스트 48항목 · D-Day 12개 규칙 | [`./ibomcare/`](./ibomcare/) |
| 💚 **든든케어** | 발달장애 아이를 키우는 부모 | 정책 20개 · 월별 체크리스트 12개월 · 분기 갱신 기록 | [`./dundeuncare/`](./dundeuncare/) |
| 💜 **효도케어** | 치매·장기요양 어르신을 돌보는 가족 | 정책 19개 · 월별 체크리스트 48항목 · 분기 갱신 기록 | [`./hyodocare/`](./hyodocare/) |
| 💙 **희망메디케어** | 희귀·난치·암환자를 돌보는 가족 | 정책 18개 · 월별 체크리스트 12개월 · 분기 갱신 기록 | [`./hopemedicare/`](./hopemedicare/) |
| 🧡 **우리가족케어** | 한부모·조손·다문화·다자녀 가구 | 정책 18개 · 월별 체크리스트 36항목 · 가구 유형 다중 선택 | [`./wooricare/`](./wooricare/) |
| 🌱 **새출발케어** | 자립준비청년(보호종료 5년 이내)·은퇴전환 5060 | 정책 18개 · 체크리스트 60항목 · 골든타임 D-day 계산 · 분기 갱신 기록 | [`./saechulbalcare/`](./saechulbalcare/) |
| 🩵 **주거안심케어** | 전세 계약·거주·피해 회복·1인가구 | 정책 18개 · 체크리스트 48항목 · 4단계 골든타임 D-day · 최우선변제 계산 | [`./jugeocare/`](./jugeocare/) |
| 🎖️ **나라사랑케어** | 입영예정·현역·전역 제대군인·국가보훈 대상과 가족 | 정책 18개 · 체크리스트 94항목 · 4구분 기한 D-day · **공개 저장소 개인정보 미포함** 검사 | [`./narasarangcare/`](./narasarangcare/) |
| 💜 **근로안심케어** | 실직·산재·임금체불·생계위기 근로자와 가족 | 정책 18개 · 체크리스트 38항목 · 4상황 골든타임 D-day 11개 · **공개 저장소 개인정보 미포함** 검사 | [`./geunrocare/`](./geunrocare/) |
| 💼 **사장님케어** | 예비창업·영업중·경영위기·폐업재기 소상공인 | 정책 18개 · 체크리스트 60항목 · 단계 자동 매칭 · 신청 창 D-day · 세무 캘린더 | [`./sajangnimcare/`](./sajangnimcare/) |

- 기준 분기: **2026 Q4** (검수 2026-12-15, 다음 검수 2027-03-15)
- 모든 수치는 2026년 고시·사업안내에서 확인했고, 정책별 출처는 각 앱의 `docs/SOURCES.md`에 있습니다.
- 저장 데이터(관심정책·체크·제보)는 브라우저 `localStorage`에만 남습니다. 서버·로그인·전송 없음.

## 바로 열기

이 저장소의 루트 `index.html`이 열 앱으로 들어가는 포털입니다.

```bash
# 저장소 루트에서
python3 -m http.server 8080
# → http://localhost:8080          (포털)
# → http://localhost:8080/ibomcare/
# → http://localhost:8080/dundeuncare/
# → http://localhost:8080/hyodocare/
# → http://localhost:8080/hopemedicare/
# → http://localhost:8080/wooricare/
# → http://localhost:8080/saechulbalcare/
# → http://localhost:8080/jugeocare/
# → http://localhost:8080/narasarangcare/
# → http://localhost:8080/geunrocare/
# → http://localhost:8080/sajangnimcare/
```

파일로 바로 열어도 됩니다: `ibomcare/index.html`, `dundeuncare/index.html`, `hyodocare/index.html`, `hopemedicare/index.html`, `wooricare/index.html`, `saechulbalcare/index.html`, `jugeocare/index.html`, `narasarangcare/index.html`, `geunrocare/index.html`, `sajangnimcare/index.html`.

### GitHub Pages

Settings → Pages → Source: **Deploy from a branch** → Branch: `main` / `/ (root)` → Save.
잠시 뒤 `https://<계정>.github.io/care-app/` 에서 포털이 열리고, 각 앱은 `/care-app/ibomcare/`, `/care-app/dundeuncare/`, `/care-app/hyodocare/`, `/care-app/hopemedicare/`, `/care-app/wooricare/`, `/care-app/saechulbalcare/`, `/care-app/jugeocare/`, `/care-app/narasarangcare/`, `/care-app/geunrocare/`, `/care-app/sajangnimcare/` 로 접속됩니다.

## 폴더 구조

```
care-app/
├── index.html                     # 케어 시리즈 포털 (앱 링크)
├── README.md
├── ibomcare/
│   ├── index.html · src/{app.js,styles.css}
│   ├── data/{meta,policies,checklists,quarterly}.js
│   ├── tests/validate-data.mjs
│   ├── docs/SOURCES.md
│   ├── README.md · QUARTERLY_UPDATE_GUIDE.md
│   └── package.json
├── dundeuncare/
│   ├── index.html · src/{app.js,styles.css}
│   ├── data/{meta,policies,checklists,quarterly}.js
│   ├── tests/validate-data.mjs
│   ├── docs/SOURCES.md · docs/screenshots/
│   ├── README.md · QUARTERLY_UPDATE_GUIDE.md
│   └── package.json
├── hyodocare/
│   ├── index.html · src/{app.js,styles.css}
│   ├── data/{meta,policies,checklists,quarterly}.js
│   ├── tests/validate-data.mjs
│   ├── docs/SOURCES.md · assets/favicon.svg
│   ├── README.md · QUARTERLY_UPDATE_GUIDE.md
│   └── package.json
├── hopemedicare/
│   ├── index.html · src/{app.js,styles.css}
│   ├── data/{meta,policies,checklists,quarterly}.js
│   ├── tests/validate-data.mjs
│   ├── docs/SOURCES.md · docs/screenshots/
│   ├── README.md · QUARTERLY_UPDATE_GUIDE.md
│   └── package.json
├── wooricare/
│   ├── index.html · src/{app.js,styles.css}
│   ├── data/{meta,policies,checklists,quarterly}.js
│   ├── tests/validate-data.mjs
│   ├── docs/SOURCES.md · assets/favicon.svg
│   ├── README.md · QUARTERLY_UPDATE_GUIDE.md
│   └── package.json
├── saechulbalcare/
│   ├── index.html · src/{app.js,styles.css}
│   ├── data/{meta,policies,checklists,quarterly}.js
│   ├── tests/validate-data.mjs
│   ├── docs/SOURCES.md · docs/screenshots/
│   ├── README.md · QUARTERLY_UPDATE_GUIDE.md
│   └── package.json
├── jugeocare/
│   ├── index.html · src/{app.js,styles.css}
│   ├── data/{meta,policies,checklists,quarterly}.js
│   ├── tests/validate-data.mjs
│   ├── docs/SOURCES.md · docs/screenshots/
│   ├── README.md · QUARTERLY_UPDATE_GUIDE.md
│   └── package.json
├── narasarangcare/
│   ├── index.html · src/{app.js,styles.css}
│   ├── data/{meta,policies,checklists,quarterly}.js
│   ├── tests/validate-data.mjs
│   ├── docs/SOURCES.md · docs/screenshots/
│   ├── README.md · QUARTERLY_UPDATE_GUIDE.md
│   └── package.json
└── geunrocare/
    ├── index.html · src/{app.js,styles.css}
    ├── data/{meta,policies,checklists,quarterly}.js
    ├── tests/validate-data.mjs
    ├── docs/SOURCES.md · docs/screenshots/
    ├── README.md · QUARTERLY_UPDATE_GUIDE.md
    └── package.json
```

열 앱은 같은 구조를 씁니다. **데이터(`data/*.js`)와 화면(`src/*`)이 분리**되어 있어, 3개월마다 데이터 파일만 갱신하면 앱 전체가 새 기준으로 바뀝니다.

## 데이터 검증

```bash
node ibomcare/tests/validate-data.mjs
node dundeuncare/tests/validate-data.mjs
node hyodocare/tests/validate-data.mjs
node hopemedicare/tests/validate-data.mjs
node wooricare/tests/validate-data.mjs
node saechulbalcare/tests/validate-data.mjs
node jugeocare/tests/validate-data.mjs
node narasarangcare/tests/validate-data.mjs
node geunrocare/tests/validate-data.mjs
node sajangnimcare/tests/validate-data.mjs
```

- 아이봄케어: 정책 18개 · 체크리스트 48항목 · 분기 5개 · D-Day 규칙 12개 검증
- 든든케어: 정책 20개 · 체크 항목 40개 · 분기 5개 검증
- 효도케어: 정책 19개 · 체크리스트 48항목 · 분기 5개 · 전환 포인트 5개 검증
- 희망메디케어: 정책 18개 · 체크리스트 12개월 · 분기 5개 검증
- 우리가족케어: 정책 18개 · 체크리스트 36항목 · 분기 4개 · 전환 포인트 6개 검증
- 새출발케어: 정책 18개(자립준비청년 7·은퇴전환 9·공통 2) · 체크리스트 60항목 · 분기 5개 · 골든타임 9개 · **공개 저장소 개인정보 미포함** 검사
- 주거안심케어: 정책 18개(계약 전 7·거주 13·피해 8·1인가구 7) · 체크리스트 48항목 · 분기 5개 · 골든타임 12개 · 소액임차인·기준임대료·중위소득 값 검사 · **공개 저장소 개인정보 미포함** 검사
- 나라사랑케어: 정책 18개(입영예정 4·현역 8·전역 6·보훈 5) · 체크리스트 94항목 · 분기 5개 · 기한 11개 · 복무 형태 필터(5년·10년·군인연금 제외) 검사 · **공개 저장소 개인정보 미포함** 검사
- 근로안심케어: 정책 18개(실직 6·산재 5·체불 4·위기 3, 중복 연결 포함) · 체크리스트 38항목 · 분기 4개 · 골든타임 11개 · 실업급여 상·하한 계산 일치·기준중위소득 75%·대지급금 한도 검사 · **공개 저장소 개인정보 미포함** 검사
- 사장님케어: 정책 18개(예비창업 2·영업중 11·경영위기 10·폐업재기 6) · 체크리스트 60항목 · 분기 5개 · 신청 창 9개·세무 일정 10개 · 바우처 25만 원·철거비 600만 원·대환 4.5% 값 검사 · **공개 저장소 개인정보 미포함** 검사

검사 항목: 필수 필드, ID 중복, 단계·등급·소득·지역 키 정합성, 공식 URL 형식, 표 열 수, 서류 유형, 정책별 체크리스트 연결, 분기 status(`current` 1개)·정렬, 전환 포인트·D-Day 규칙 정합성, 메타 수치와 정책 표 금액 일치. 새출발케어·주거안심케어·나라사랑케어·사장님케어는 여기에 이름·전화·메일 패턴 검사(공개 저장소 안전성)와 CDN·인라인 핸들러 금지 검사를 더합니다.

> CI를 붙이려면 저장소에 `.github/workflows/validate.yml`을 추가하고 각 앱에서 `node tests/validate-data.mjs`를 실행하도록 설정하세요(예시는 `dundeuncare/.github`에 있던 파일과 동일).

## 3개월 갱신

각 앱의 `QUARTERLY_UPDATE_GUIDE.md`를 따릅니다. 공통 순서는 같습니다.

1. `data/meta.js`의 기준 분기·검수일·다음 검수일·데이터 버전 수정
2. `docs/SOURCES.md`의 링크를 다시 열어 수치 비교
3. `data/policies.js` → `data/checklists.js` → `data/quarterly.js` 순서로 반영
4. `node <앱>/tests/validate-data.mjs` 통과
5. 브라우저에서 탭·필터·상세·체크·저장 동작 확인 후 커밋

## 주의

- 이 앱들은 **정보 제공용 길잡이**입니다. 개별 수급 자격과 금액은 관할 기관(국민건강보험공단 1577-1000, 국민연금공단 1355, 고용센터 1350, 치매안심센터 1899-9988, HUG 1566-9009, 전세피해지원센터 1533-8119, LH 1600-1004, 주민센터, 교육청 등)에서 확인하세요.
- 지자체 자체 사업은 예산에 따라 자주 바뀌므로, 앱의 지역 안내는 "어디에 물어보고 무엇을 확인할지" 수준으로 유지합니다.
