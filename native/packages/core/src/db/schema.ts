/**
 * SQLite 스키마 — 사용자 조건(profile) · 담기/메모/신청 상태(saved_policies) ·
 * 서류 체크(doc_checks) · 월별 체크(monthly_checks) · 원격 JSON 캐시(policy_cache).
 *
 * 데이터 자체(정책·체크리스트)는 SQLite 에 넣지 않고 앱 JSON 한 덩어리로 다룹니다.
 * 249건 · 636항목이 분기마다 통째로 바뀌므로, 행 단위 마이그레이션보다
 * "버전 + 해시가 같은 JSON 한 덩어리"가 단순하고 안전합니다.
 */

export const DB_SCHEMA_VERSION = 1;

export const SCHEMA_STATEMENTS: string[] = [
  `CREATE TABLE IF NOT EXISTS schema_migrations (
     version INTEGER PRIMARY KEY,
     applied_at INTEGER NOT NULL
   )`,
  `CREATE TABLE IF NOT EXISTS app_meta (
     key TEXT PRIMARY KEY,
     value TEXT,
     updated_at INTEGER NOT NULL
   )`,
  `CREATE TABLE IF NOT EXISTS profile (
     id INTEGER PRIMARY KEY CHECK (id = 1),
     json TEXT NOT NULL,
     updated_at INTEGER NOT NULL
   )`,
  `CREATE TABLE IF NOT EXISTS saved_policies (
     policy_id TEXT PRIMARY KEY,
     status TEXT NOT NULL DEFAULT '준비 중',
     memo TEXT NOT NULL DEFAULT '',
     saved_at INTEGER NOT NULL,
     updated_at INTEGER NOT NULL
   )`,
  `CREATE TABLE IF NOT EXISTS doc_checks (
     policy_id TEXT NOT NULL,
     doc_index INTEGER NOT NULL,
     checked_at INTEGER NOT NULL,
     PRIMARY KEY (policy_id, doc_index)
   )`,
  `CREATE TABLE IF NOT EXISTS monthly_checks (
     month INTEGER NOT NULL CHECK (month BETWEEN 1 AND 12),
     item_id TEXT NOT NULL,
     checked_at INTEGER NOT NULL,
     PRIMARY KEY (month, item_id)
   )`,
  `CREATE TABLE IF NOT EXISTS policy_cache (
     app TEXT PRIMARY KEY,
     version TEXT NOT NULL,
     hash TEXT NOT NULL,
     payload TEXT NOT NULL,
     fetched_at INTEGER NOT NULL,
     source TEXT NOT NULL
   )`,
  `CREATE INDEX IF NOT EXISTS idx_doc_checks_policy ON doc_checks (policy_id)`,
  `CREATE INDEX IF NOT EXISTS idx_monthly_checks_month ON monthly_checks (month)`
];

/** PRAGMA 는 execAsync 묶음에 넣지 않고 따로 실행합니다(일부 플랫폼에서 결과 행을 돌려줌). */
export const PRAGMA_STATEMENTS: string[] = [
  'PRAGMA journal_mode = WAL',
  'PRAGMA foreign_keys = ON'
];
