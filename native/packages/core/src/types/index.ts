/**
 * 늘품 시리즈 공통 데이터 스키마 (13종 공통)
 *
 * 원본은 웹 버전(`work/care-app-neulpum/{app}/data/*.js`)이고,
 * `scripts/export-json.mjs` 가 앱 하나가 통째로 받는 JSON(`remote-data/{app}.json`)으로 묶습니다.
 * 필드 이름은 원본 데이터와 같게 두어, 웹 버전과 네이티브가 같은 문구·수치를 씁니다.
 */

export const SCHEMA_VERSION = 1;

/** 분기 · 시기 */
export interface Stage {
  id: string;
  label: string;
  sub?: string;
  min?: number;
  max?: number;
}

/** 지역(시·군·구 또는 교육청) */
export interface Region {
  id: string;
  label: string;
  short?: string;
}

/** 소득 구간. pct 는 기준중위소득 % (999 = 소득 기준 없음, null = 전체) */
export interface IncomeLevel {
  id: string;
  label: string;
  pct?: number | null;
}

export interface Deadline {
  /** 'MM-DD' */
  monthDay: string;
  label: string;
  policyId?: string;
}

export interface Contact {
  name: string;
  phone: string;
  note?: string;
}

/** 조건 설정 시트에서 쓰는 필드 서술자 */
export type ProfileFieldKind = 'number' | 'segment' | 'select' | 'multi';

export interface ProfileOption {
  id: string;
  label: string;
  sub?: string;
  short?: string;
  pct?: number | null;
}

export interface ProfileField {
  key: string;
  kind: ProfileFieldKind;
  label: string;
  hint?: string;
  unit?: string;
  min?: number;
  max?: number;
  defaultValue?: string | number | null;
  /** 히어로 조건 한 줄에 넣을지 */
  inCondition?: boolean;
  /** 안내 탭 '내 조건' 요약에 넣을지 */
  inSummary?: boolean;
  options?: ProfileOption[];
}

export type PolicyDocType = 'required' | 'conditional' | 'check';

export interface PolicyDoc {
  label: string;
  type: PolicyDocType;
  note?: string;
}

export interface PolicyTable {
  title?: string;
  head: string[];
  rows: string[][];
}

export interface PolicyLink {
  label: string;
  url: string;
}

/** 정책 한 건 (249건 전체가 이 모양) */
export interface Policy {
  id: string;
  name: string;
  /** 카테고리 첫 항목으로 아이콘·틴트를 고릅니다. */
  categories: string[];
  /** 아이콘 이름(선택). 없으면 categories 로 추론합니다. */
  icon?: string;
  /** 듀오톤 틴트(선택): butter · peach · mint · sky · lavender */
  tone?: string;
  stages: string[];
  stageLabel: string;
  /** 행 두 번째 줄에 쓰는 대상 설명(앱마다 있음) */
  targetLine?: string;
  /** 행 금액 줄(있으면 highlights[0] 보다 우선) */
  amount?: string;
  /** 상세 대표 문구 */
  lead?: string;
  summary: string;
  benefit: string;
  highlights?: string[];
  channel: string;
  timing?: string;
  timingType?: string;
  phone?: string;
  officialUrl: string;
  urlLabel?: string;
  links?: PolicyLink[];
  docs?: PolicyDoc[];
  overlapTags?: string[];
  caution?: string;
  ageRules?: string[];
  table?: PolicyTable;
  table2?: PolicyTable;
  verifiedQuarter?: string;
  /** 지역별 보충 설명. 키는 지역 id 또는 'default' */
  localOverrides?: Record<string, string>;
  /** 나이 필터(만 나이). 없으면 제한 없음 */
  ageMin?: number;
  ageMax?: number;
  /** 장애 등록 조건: registered · unregistered */
  regTypes?: string[];
  /** 소득 조건을 명시한 경우(있으면 incomeCeil 보다 우선) */
  incomeTypes?: string[];
  /** 기준중위소득 % 상한 */
  incomeCeil?: number;
  /** 그 밖의 조건 축: { disease: ['rare'] } 처럼 프로필 키 → 허용 값 */
  match?: Record<string, string[]>;
  /** 'welfare' | 'edu' | 'national' — localOverrides 해석에 씁니다. */
  regionType?: string;
  /** 티스토리 상세 가이드 링크(선택) */
  guideUrl?: string;
}

export interface ChecklistItem {
  id: string;
  text: string;
  /** '신청' | '서류' | '점검' | '업데이트' */
  type: string;
  policyIds: string[];
}

export interface Quarter {
  quarter: string;
  label: string;
  status?: string;
  reviewedAt?: string;
  title?: string;
  updates?: { text: string; policyIds?: string[] }[];
  pushes?: { target: string; title: string; body: string }[];
}

/** 앱 메타(원본 meta.js 를 그대로 담습니다) */
export interface AppMeta {
  appName: string;
  wordmark: string;
  brand?: string;
  seriesName?: string;
  seriesNo?: number;
  tagline?: string;
  description?: string;
  dataVersion?: string;
  currentQuarter?: string;
  currentQuarterLabel?: string;
  lastReviewedAt?: string;
  nextReviewAt?: string;
  reviewCycleMonths?: number;
  defaultAge?: number | null;
  stageAllLabel?: string;
  stages: Stage[];
  ageTransitions?: { age: number; label: string; title: string; detail: string; policyIds: string[] }[];
  regions?: Region[];
  welfareRegions?: Region[];
  eduRegions?: Region[];
  incomeLevels?: IncomeLevel[];
  profileFields?: ProfileField[];
  monthlyCashWon?: Record<string, number>;
  moneyByPolicy?: Record<string, number>;
  moneyKind?: 'monthly' | 'limit';
  heroNote?: string;
  heroEmptyCondition?: string;
  heroEmptyValue?: string;
  heroEmptyNote?: string;
  ctaLabel?: string;
  deadlines?: Deadline[];
  contacts?: Contact[];
  reporting?: { storageHint?: string };
  catLook?: Record<string, [string, string]>;
  medianIncome2026?: { year: number; households: Record<string, number> };
  [key: string]: unknown;
}

export interface HeroCopy {
  note: string;
  emptyCondition: string;
  emptyValue: string;
  emptyNote: string;
  ctaLabel: string;
  stageAllLabel: string;
  /** 검색창 안내문 */
  searchPlaceholder?: string;
}

export interface AppCounts {
  policies: number;
  checklistItems: number;
  checklistMonths: number;
}

/** 앱 하나가 받는 전체 데이터 */
export interface AppData {
  schemaVersion: number;
  app: string;
  slug: string;
  package?: string;
  appName: string;
  wordmark: string;
  brand?: string;
  seriesNo?: number;
  tagline?: string;
  description?: string;
  /** 데이터 버전(예: 2026.4.0) */
  version: string;
  quarter?: string;
  quarterLabel?: string;
  reviewedAt?: string;
  nextReviewAt?: string;
  reviewCycleMonths?: number;
  generatedAt?: string;
  hash?: string;
  counts?: AppCounts;
  moneyKind?: 'monthly' | 'limit';
  moneyByPolicy?: Record<string, number>;
  hero?: HeroCopy;
  meta: AppMeta;
  profileFields: ProfileField[];
  policies: Policy[];
  /** '1'~'12' → 항목 배열 */
  checklists: Record<string, ChecklistItem[]>;
  quarters?: Quarter[];
}

/** manifest.json 의 앱 한 건 */
export interface ManifestEntry {
  app: string;
  file: string;
  name?: string;
  version: string;
  hash: string;
  quarter?: string;
  reviewedAt?: string;
  nextReviewAt?: string;
  policies?: number;
  checklistItems?: number;
}

export interface Manifest {
  schemaVersion: number;
  generatedAt?: string;
  apps: Record<string, ManifestEntry>;
  totals?: { apps: number; policies: number; checklistItems: number };
}

/** 사용자 조건 — 값은 필드 정의(profileFields)에 따릅니다. */
export type Profile = Record<string, string | number | string[] | null | undefined>;

/** 담기 상태 */
export const SAVED_STATUSES = ['준비 중', '신청함', '완료'] as const;
export type SavedStatus = (typeof SAVED_STATUSES)[number];

export interface SavedPolicy {
  policyId: string;
  status: SavedStatus;
  memo: string;
  savedAt: number;
  updatedAt: number;
}
