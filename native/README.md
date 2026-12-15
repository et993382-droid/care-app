# 늘품 네이티브 (Neulpum Native)

늘품 시리즈(13종)의 **Expo + expo-sqlite + 원격 JSON 동기화** 모노레포입니다.
선출시 3종 **늘품보물 · 늘품아가 · 늘품건강**이 실제로 실행·빌드되는 상태이고,
나머지 10종은 데이터(`remote-data/`)와 앱 껍데기만 붙이면 됩니다.

| 늘품보물 | 늘품아가 | 늘품건강 |
| --- | --- | --- |
| ![늘품보물 홈](docs/screens/bomul-02-home-condition.png) | ![늘품아가 홈](docs/screens/aga-home.png) | ![늘품건강 홈](docs/screens/geongang-home.png) |

| 상세 시트 | 체크리스트 | 관심 | 안내 |
| --- | --- | --- | --- |
| ![상세](docs/screens/bomul-03-detail.png) | ![체크](docs/screens/bomul-05-checklist.png) | ![관심](docs/screens/bomul-06-saved.png) | ![안내](docs/screens/bomul-07-info.png) |

> 화면은 웹 빌드(`expo export --platform web`)를 390×844 뷰포트로 캡처한 것입니다.
> 같은 코드가 안드로이드/iOS Hermes 번들로도 빌드됩니다(아래 검증 결과).

---

## 1. 폴더 구조

```
neulpum-native/
├── package.json               # npm workspaces 루트 (packages/*, apps/*)
├── tsconfig.typecheck.json    # 코어 타입 검사
├── vitest.config.ts           # 단위 테스트
├── scripts/
│   ├── export-json.mjs        # 13종 data/*.js → remote-data/{app}.json + manifest.json
│   ├── lib/hash.mjs           # 정규화 JSON + 해시(런타임과 같은 규칙)
│   └── capture-web.mjs        # 웹 빌드를 브라우저로 열어 화면 캡처(개발용)
├── remote-data/               # 배포용 데이터 (13개 앱 JSON + manifest.json)
├── packages/core/             # @neulpum/core — 데이터·엔진·저장소·화면 전부
│   ├── assets/fonts/          # Pretendard 400/700/800 (TTF)
│   └── src/
│       ├── types/             # 13종 공통 스키마 (meta, profileFields, policies, checklists, guideUrl)
│       ├── engine/            # 조건 필터(incomeCeil·match·age·region), 검색, 히어로 합계, D-day
│       ├── db/                # SQLite 스키마·드라이버·저장소(+ 메모리 대체 구현)
│       ├── sync/              # manifest 확인, 해시, 검증, 캐시 해석
│       ├── data/store.ts      # 화면이 쓰는 단일 상태(useNeulpumStore)
│       └── ui/                # HomeTab·ChecklistTab·SavedTab·InfoTab·DetailSheet·ProfileSheet
├── apps/
│   ├── bomul/                 # 늘품보물 (com.neulpum.bomul)
│   ├── aga/                   # 늘품아가 (com.neulpum.aga)
│   └── geongang/              # 늘품건강 (com.neulpum.geongang)
│       ├── App.tsx            # 20줄: 번들 JSON + remoteDataUrl 만 넘김
│       ├── app.config.ts      # 이름·슬러그·패키지·번들ID·remoteDataUrl·아이콘
│       ├── assets/fallback.json   # 앱에 들어가는 기본 데이터(오프라인 첫 화면)
│       ├── assets/*.png       # 아이콘·적응형 아이콘·스플래시
│       ├── eas.json           # development / preview / production 빌드 프로필
│       ├── metro.config.js    # 모노레포 watchFolders·nodeModulesPaths
│       └── babel.config.js
├── tests/                     # 72개 단위 테스트
└── docs/screens/              # 화면 캡처
```

**앱은 thin wrapper입니다.** `apps/*/App.tsx` 는 번들 JSON 과 원격 주소만 `NeulpumApp` 에 넘기고,
화면·필터·저장은 모두 `@neulpum/core` 가 담당합니다. 새 앱은 폴더 하나를 복사해
`app.config.ts`(이름·slug·패키지)와 `assets/fallback.json` 만 바꾸면 됩니다.

---

## 2. 로컬 실행

```bash
# Node 22+, npm 10+
npm install

# 늘품보물 (Expo Go 로 폰에서 확인)
npm run start -w apps/bomul
# 또는 npx expo start --android / --ios

# 타입 검사 · 테스트 · 번들 확인
npm run type-check
npm test
npm run bundle:all      # android Hermes 번들 export (앱별 dist/)
```

- Expo Go(SDK 58)에 `expo-sqlite` 가 포함되어 있어 **개발 클라이언트 없이도** SQLite 저장이 동작합니다.
- 스토어 빌드는 `eas build` 를 씁니다(아래 6절).

### 웹으로 빠르게 보기

```bash
cd apps/bomul
npx expo export --platform web --output-dir dist-web
npx serve dist-web          # 또는 python3 -m http.server -d dist-web 8080
```

웹은 미리보기 용도입니다. `expo-sqlite` 의 wasm 을 번들에 넣지 않도록
`packages/core/src/db/driver.web.ts` 가 네이티브 드라이버를 대신 잡고,
저장소는 자동으로 **메모리 구현**으로 떨어집니다(앱을 닫으면 초기화).

---

## 3. 데이터와 원격 JSON 동기화

### 3.1 데이터 원본

원본은 웹 버전 `work/care-app-neulpum/{app}/data/*.js` (13종 249개 정책 · 636개 체크 항목)입니다.
`scripts/export-json.mjs` 가 이를 앱 하나가 통째로 받는 JSON 으로 묶습니다.

```bash
npm run export:json
# bomul        20개 정책 ·  40개 체크 · 늘품보물
# ...
# 총 13개 앱 · 249개 정책 · 636개 체크리스트 항목
```

생성물:

```
remote-data/
├── manifest.json      # 앱별 version·hash·file·검수일·건수
├── bomul.json         # schemaVersion, meta, profileFields, policies, checklists, quarters …
├── aga.json  geongang.json  baeum.json … (13개)
```

스크립트는 앱마다 조금씩 다른 옛 데이터 모양도 공통 스키마로 맞춥니다.

- `stages` 가 없는 앱(늘품일터·늘품새길)은 `situations`·`track` 을 시기 id 로 변환
- `stageLabel` 이 없으면 시기 라벨·`targetLine` 으로 채움
- `incomeLevels` 가 없으면 정책의 `incomeTypes` 합집합으로 소득 선택지 생성
- 체크 항목에 `policyIds` 가 없으면 빈 배열로 보정
- `guideUrl` 은 선택 필드 — 원본 정책에 있으면 그대로, 없으면 생략

### 3.2 동기화 방식

1. 앱 시작 → **SQLite 캐시**(`policy_cache`) → 없으면 **번들 JSON**(`assets/fallback.json`)으로 즉시 렌더
2. 백그라운드에서 `<remoteDataUrl>/manifest.json` 확인
3. manifest 의 `version`·`hash` 가 지금 데이터와 다를 때만 `<remoteDataUrl>/<file>` 내려받기
4. 스키마 검증 + **콘텐츠 해시 재계산**이 manifest 와 일치할 때만 캐시에 저장하고 화면 교체
5. 실패(오프라인·해시 불일치·형식 오류)하면 지금 데이터를 그대로 유지 — 앱은 멈추지 않습니다

해시는 `JSON.stringify` 대신 **키 정렬 정규화 문자열**의 FNV-1a 32bit×2 입니다.
런타임(`packages/core/src/sync/hash.ts`)과 스크립트(`scripts/lib/hash.mjs`)가 같은 규칙이고,
`tests/hash-parity.test.ts` 가 13개 앱 JSON 전부에 대해 두 구현의 일치를 확인합니다.

`remoteDataUrl` 은 `app.config.ts` 의 `extra.remoteDataUrl` 이며 빌드 시 바꿀 수 있습니다.
기본값은 `https://et993382-droid.github.io/care-app/remote-data` (GitHub Pages) 입니다.

```bash
NEULPUM_REMOTE_DATA_URL=https://et993382-droid.github.io/care-app/remote-data npx expo export --platform android
```

13개 앱이 같은 방식으로 `manifest.json` 하나를 공유합니다(앱별 JSON 만 다름).

#### 원격 JSON 배포 위치 (GitHub Pages)

| 무엇 | 주소 |
| --- | --- |
| 웹(13종 포털) | https://et993382-droid.github.io/care-app/ |
| 원격 JSON | https://et993382-droid.github.io/care-app/remote-data/ |
| manifest | https://et993382-droid.github.io/care-app/remote-data/manifest.json |

저장소는 **`et993382-droid/care-app`** 하나입니다. 안에 웹 버전(각 앱 폴더 + `index.html`)과
`remote-data/`, 그리고 이 네이티브 모노레포가 `native/` 로 함께 들어갑니다.
`remote-data/` 를 저장소 루트로 복사해 `main` 에 push 하면 Pages 빌드 후 위 주소에 그대로 반영됩니다.

> 저장소에는 `remote-data/` 가 두 곳 있습니다. 루트 `remote-data/` 는 **Pages 가 서빙하는 배포본**,
> `native/remote-data/` 는 export·테스트가 읽는 **작업 사본**입니다. 갱신할 때 둥은 내용으로 유지하세요
> (`cp native/remote-data/*.json remote-data/`).

### 3.3 분기 갱신 절차 (3개월마다)

1. `work/care-app-neulpum/{app}/data/*.js` 의 금액·일정·검수일을 고친다 (care-app 저장소에서는 `native/../{app}/data/*.js`)
2. `npm run export:json` — `remote-data/` 13개 JSON + manifest 재생성
   - 저장소 안(`native/`)에서 돌리면 `--source` 는 자동으로 저장소 루트의 `{app}/data` 를 읽습니다
3. 앱 기본본도 갱신: `cp remote-data/bomul.json apps/bomul/assets/fallback.json` (aga·geongang 동일)
4. `remote-data/` 를 `et993382-droid/care-app` 저장소 루트의 `remote-data/` 로 복사하고 `main` 에 push
   → https://et993382-droid.github.io/care-app/remote-data/ 가 갱신된다
5. `npm test` — 13개 JSON 무결성·해시·정책 수(249)·체크 수(636) 검사
6. 앱은 다음 실행 때 새 버전을 자동으로 받는다(스토어 재심사 불필요)
   - 문구·구조가 바뀌어 스키마를 올릴 때만 앱 업데이트가 필요하다

---

## 4. 저장소(SQLite) 설계

데이터 자체(249건·636항목)는 SQLite 에 넣지 않고 JSON 한 덩어리로 다룹니다.
분기마다 통째로 바뀌는 데이터라 행 단위 마이그레이션보다 "버전+해시가 같은 JSON" 이 단순하고 안전합니다.
SQLite 에는 **사용자만 만드는 것**을 넣습니다.

| 테이블 | 내용 |
| --- | --- |
| `profile` | 사용자 조건 1행(JSON) — 나이·소득·지역·질환 등 |
| `saved_policies` | 담기 · 신청 상태(`준비 중`/`신청함`/`완료`) · 메모 · 담은 시각 |
| `doc_checks` | 정책별 준비 서류 체크(정책 id + 서류 index) |
| `monthly_checks` | 1~12월 체크리스트 항목 체크 |
| `policy_cache` | 앱별 원격 JSON 캐시(version·hash·payload) |
| `app_meta` | 마지막으로 보던 달, 마지막 동기화 시각 등 |
| `schema_migrations` | 스키마 버전 기록 |

- `expo-sqlite` 를 감싼 `SqlDriver` 인터페이스(`execAsync`·`runAsync`·`getFirstAsync`·`getAllAsync`)를 두고,
  화면은 `Storage` 인터페이스만 압니다. 테스트는 같은 인터페이스를 **node:sqlite** 로 구현해
  실제 SQL(제약·업서트·인덱스)을 검증합니다(`tests/db.test.ts`).
- SQLite 를 못 여는 환경(웹 등)은 `MemoryStorage` 로 자동 대체되어 화면이 멈추지 않습니다.

---

## 5. 화면과 디자인 시스템

`care-app-neulpum/DESIGN-SYSTEM.md` v0.4 를 그대로 구현했습니다.

- **카드 박스 없음**: 헤어라인(`#F0F2F5`) 리스트 행 + 8px 구분띠(`#F2F4F6`)
- **버터옐로우 `#FFD447`** 은 CTA·선택 칩·진행률·체크에만, 그 위 글자는 딥차콜 `#191F28`
- 금액·강조는 리치 앰버(`#B77900`), 작은 라벨은 딥 앰버(`#8A5A00`)
- 듀오톤 면 아이콘 23종(24 그리드, 보조 면은 같은 색 `fill-opacity:.42`)을 `react-native-svg` 로,
  조작 글리프(쉐브론·닫기·시계·북마크·체크)만 선 아이콘 유지
- Pretendard: 웹의 `PretendardVariable.woff2` 는 RN 이 읽지 못하므로 400·700·800 정적 인스턴스를
  TTF 로 뽑아 `packages/core/assets/fonts/` 에 넣고 `expo-font` 로 로드(실패하면 시스템 폰트로 계속)
- 숫자는 tabular-nums, 한국어는 `textBreakStrategy="balanced"`, 행 높이·여백은 14/20px 기준

### 히어로 합계

| 앱 | 합계 성격 | 표시 |
| --- | --- | --- |
| 늘품보물 · 늘품아가 | `monthly` — 매달 들어오는 금액 합 | `월 최대 64만 원` |
| 늘품건강 | `limit` — 제도별 최대 한도 합(참고값) | `최대 5,000만 원` + 각주 |

조건이 비어 있으면 금액 대신 안내 문구를 보여 주고, 목록은 "전체 혜택 20건" 으로 시작합니다.

### 조건 필터

정책 데이터의 조건 축을 모두 처리합니다.

- `stages` — 시기(홈 상단 칩)
- `ageMin`·`ageMax` — 만 나이(늘품보물)
- `regTypes` — 장애 등록 여부
- `incomeTypes` — 소득 구간 목록(늘품보물) / `incomeCeil` — 기준중위소득 % 상한(늘품아가·늘품건강)
- `match` — 임의 축(늘품건강 `disease`, 늘품아이 `family` 등). 값이 배열이면 OR
- `localOverrides` — 선택 지역 → `default` 순서로 지역 문구 표시

---

## 6. EAS 빌드 · 스토어 제출

각 앱에 `eas.json`(development·preview·production, Android apk/app-bundle)이 있습니다.

```bash
npm install -g eas-cli
eas login

cd apps/bomul

# 1) 프로젝트 연결 (최초 1회) — app.config.ts 의 slug 사용
eas init

# 2) 내부 테스트용 APK
eas build --profile preview --platform android

# 3) 스토어용
eas build --profile production --platform android
eas build --profile production --platform ios

# 4) 제출
eas submit --platform android --profile production   # Google Play (내부 테스트 트랙부터)
eas submit --platform ios --profile production       # App Store Connect
```

빌드 전 확인:

| 항목 | 값 |
| --- | --- |
| 늘품보물 | slug `neulpum-bomul` · Android `com.neulpum.bomul` · iOS `com.neulpum.bomul` |
| 늘품아가 | slug `neulpum-aga` · Android `com.neulpum.aga` · iOS `com.neulpum.aga` |
| 늘품건강 | slug `neulpum-geongang` · Android `com.neulpum.geongang` · iOS `com.neulpum.geongang` |

- 스토어 등록정보(설명·스크린샷·개인정보처리방침)는 앱별로 필요합니다.
  앱은 정부·지자체 공식 앱이 아니며, 개인정보를 서버로 보내지 않습니다(조건·체크는 기기 SQLite).
- iOS 는 `ITSAppUsesNonExemptEncryption: false` 설정됨(별도 암호화 미사용).
- 빌드 프로필 `production` 은 `autoIncrement` 로 빌드 번호를 올립니다. 앱 버전(`version`)은
  `app.config.ts` 에서 관리합니다.

---

## 7. 검증 결과

| 검증 | 명령 | 결과 |
| --- | --- | --- |
| 타입 검사(코어) | `npx tsc -p packages/core/tsconfig.json --noEmit` | 에러 0 |
| 타입 검사(앱 3종) | `npx tsc -p apps/{app}/tsconfig.json --noEmit` | 에러 0 |
| 단위 테스트 | `npm test` | **72 passed** (엔진 23 · SQLite 14 · JSON 무결성 15 · 동기화 15 · 해시 5) |
| Android 번들 | `cd apps/{app} && npx expo export --platform android` | 3종 모두 성공 (Hermes 2MB + Pretendard 3종) |
| 웹 번들·실행 | `npx expo export --platform web` + 헤드리스 Chrome | 3종 렌더 확인, 콘솔 오류 0(원격 도메인 DNS 실패 제외) |
| 원격 동기화 E2E | 로컬 정적 서버에 v2026.5.0 manifest 배포 | 앱이 새 버전을 받아 화면 교체(`docs/screens/sync-remote-updated.png`) |

테스트가 전수 검사하는 것:

- 13개 JSON 스키마 검증(정책 필수 필드·URL·문서 타입·표 모양·id 중복·체크리스트 참조)
- 정책 **249건** · 체크리스트 **636항목** · manifest 해시/건수 일치
- 조건 필터(나이 경계·소득 상한·match·시기), 검색, 히어로 합계(monthly/limit), D-day 계산
- SQLite 스키마 생성·재실행 안전성, 조건/담기/상태/메모/서류/월별 체크 CRUD, 캐시 업서트
- 캐시 해석 순서(캐시 → 번들, 깨진 캐시·다른 앱·오래된 버전은 번들)
- 원격 동기화 성공/최신/실패(네트워크·manifest 누락·해시 불일치·스키마 위반) 경로

---

## 8. 알려진 한계 · 다음 할 일

- `guideUrl`(티스토리 상세 가이드)은 **스키마와 화면(상세 시트 "더 자세히")에만** 준비되어 있고,
  현재 13종 데이터에는 값이 없습니다. 원본 정책에 `guideUrl` 을 넣고 `npm run export:json` 을
  다시 돌리면 그대로 노출됩니다.
- 웹 빌드는 메모리 저장(미리보기용)입니다. 실제 저장은 네이티브 SQLite 에서만 유지됩니다.
- 늘품건강의 히어로 합계는 **제도별 한도를 더한 참고값**입니다(실제로는 일부만 겹쳐 받음) — 화면에 각주로 표시.
- 나머지 10종(배움·청춘·효·일터·나라·새길·사장님·우리집·아이·동행)은 `remote-data/` 에 데이터가
  준비되어 있고, `apps/` 폴더만 복사해 만들면 됩니다.
- 푸시 알림(분기 업데이트·마감 알림)은 `push` 데이터(`quarters[].pushes`)만 있고 발송은 아직 없습니다.
