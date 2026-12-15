import type { Profile, SavedPolicy, SavedStatus } from '../types';
import { SAVED_STATUSES } from '../types';
import type { CacheRecord } from '../sync/sync';
import type { SqlDriver } from './driver';
import { DB_SCHEMA_VERSION, PRAGMA_STATEMENTS, SCHEMA_STATEMENTS } from './schema';
import type { Storage } from './storage';
import { isSavedStatus } from './storage';

interface SavedRow {
  policy_id: string;
  status: string;
  memo: string;
  saved_at: number;
  updated_at: number;
}

interface CacheRow {
  version: string;
  hash: string;
  payload: string;
  fetched_at: number;
  source: string;
}

/** expo-sqlite 기반 영구 저장소 */
export class SqliteStorage implements Storage {
  constructor(private readonly driver: SqlDriver) {}

  async init(): Promise<void> {
    for (const pragma of PRAGMA_STATEMENTS) {
      try {
        await this.driver.execAsync(pragma);
      } catch {
        /* WAL 을 못 켜는 플랫폼(예: 일부 웹 빌드)은 그냥 넘어갑니다. */
      }
    }
    for (const statement of SCHEMA_STATEMENTS) {
      await this.driver.execAsync(statement);
    }
    await this.driver.runAsync('INSERT OR IGNORE INTO schema_migrations (version, applied_at) VALUES (?, ?)', [
      DB_SCHEMA_VERSION,
      Date.now()
    ]);
  }

  async getProfile(): Promise<Profile | null> {
    const row = await this.driver.getFirstAsync<{ json: string }>('SELECT json FROM profile WHERE id = 1');
    if (!row) return null;
    try {
      const parsed = JSON.parse(row.json) as Profile;
      return parsed && typeof parsed === 'object' ? parsed : null;
    } catch {
      return null;
    }
  }

  async saveProfile(profile: Profile): Promise<void> {
    await this.driver.runAsync(
      `INSERT INTO profile (id, json, updated_at) VALUES (1, ?, ?)
       ON CONFLICT(id) DO UPDATE SET json = excluded.json, updated_at = excluded.updated_at`,
      [JSON.stringify(profile), Date.now()]
    );
  }

  async listSaved(): Promise<SavedPolicy[]> {
    const rows = await this.driver.getAllAsync<SavedRow>(
      'SELECT policy_id, status, memo, saved_at, updated_at FROM saved_policies ORDER BY saved_at DESC'
    );
    return rows.map(toSaved);
  }

  async getSaved(policyId: string): Promise<SavedPolicy | null> {
    const row = await this.driver.getFirstAsync<SavedRow>(
      'SELECT policy_id, status, memo, saved_at, updated_at FROM saved_policies WHERE policy_id = ?',
      [policyId]
    );
    return row ? toSaved(row) : null;
  }

  async upsertSaved(policyId: string, patch: { status?: SavedStatus; memo?: string }): Promise<SavedPolicy> {
    const now = Date.now();
    const existing = await this.getSaved(policyId);
    const status: SavedStatus = isSavedStatus(patch.status) ? patch.status : existing?.status ?? SAVED_STATUSES[0];
    const memo = patch.memo !== undefined ? patch.memo.slice(0, 120) : existing?.memo ?? '';
    const savedAt = existing?.savedAt ?? now;
    await this.driver.runAsync(
      `INSERT INTO saved_policies (policy_id, status, memo, saved_at, updated_at) VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(policy_id) DO UPDATE SET status = excluded.status, memo = excluded.memo, updated_at = excluded.updated_at`,
      [policyId, status, memo, savedAt, now]
    );
    return { policyId, status, memo, savedAt, updatedAt: now };
  }

  async removeSaved(policyId: string): Promise<void> {
    await this.driver.runAsync('DELETE FROM saved_policies WHERE policy_id = ?', [policyId]);
  }

  async listDocChecks(policyId: string): Promise<number[]> {
    const rows = await this.driver.getAllAsync<{ doc_index: number }>(
      'SELECT doc_index FROM doc_checks WHERE policy_id = ? ORDER BY doc_index',
      [policyId]
    );
    return rows.map((row) => row.doc_index);
  }

  async setDocCheck(policyId: string, docIndex: number, on: boolean): Promise<void> {
    if (on) {
      await this.driver.runAsync(
        'INSERT OR IGNORE INTO doc_checks (policy_id, doc_index, checked_at) VALUES (?, ?, ?)',
        [policyId, docIndex, Date.now()]
      );
      return;
    }
    await this.driver.runAsync('DELETE FROM doc_checks WHERE policy_id = ? AND doc_index = ?', [policyId, docIndex]);
  }

  async listMonthChecks(month: number): Promise<string[]> {
    const rows = await this.driver.getAllAsync<{ item_id: string }>(
      'SELECT item_id FROM monthly_checks WHERE month = ? ORDER BY checked_at',
      [month]
    );
    return rows.map((row) => row.item_id);
  }

  async setMonthCheck(month: number, itemId: string, on: boolean): Promise<void> {
    if (on) {
      await this.driver.runAsync(
        'INSERT OR IGNORE INTO monthly_checks (month, item_id, checked_at) VALUES (?, ?, ?)',
        [month, itemId, Date.now()]
      );
      return;
    }
    await this.driver.runAsync('DELETE FROM monthly_checks WHERE month = ? AND item_id = ?', [month, itemId]);
  }

  async getCache(app: string): Promise<CacheRecord | null> {
    const row = await this.driver.getFirstAsync<CacheRow>(
      'SELECT version, hash, payload, fetched_at, source FROM policy_cache WHERE app = ?',
      [app]
    );
    if (!row) return null;
    return {
      version: row.version,
      hash: row.hash,
      payload: row.payload,
      fetchedAt: row.fetched_at,
      source: row.source === 'bundled' ? 'bundled' : 'remote'
    };
  }

  async saveCache(app: string, record: CacheRecord): Promise<void> {
    await this.driver.runAsync(
      `INSERT INTO policy_cache (app, version, hash, payload, fetched_at, source) VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(app) DO UPDATE SET version = excluded.version, hash = excluded.hash,
         payload = excluded.payload, fetched_at = excluded.fetched_at, source = excluded.source`,
      [app, record.version, record.hash, record.payload, record.fetchedAt, record.source]
    );
  }

  async clearCache(app: string): Promise<void> {
    await this.driver.runAsync('DELETE FROM policy_cache WHERE app = ?', [app]);
  }

  async getMeta(key: string): Promise<string | null> {
    const row = await this.driver.getFirstAsync<{ value: string | null }>('SELECT value FROM app_meta WHERE key = ?', [key]);
    return row ? row.value : null;
  }

  async setMeta(key: string, value: string): Promise<void> {
    await this.driver.runAsync(
      `INSERT INTO app_meta (key, value, updated_at) VALUES (?, ?, ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
      [key, value, Date.now()]
    );
  }

  async close(): Promise<void> {
    /* expo-sqlite 핸들은 앱 수명 동안 유지합니다. */
  }
}

function toSaved(row: SavedRow): SavedPolicy {
  return {
    policyId: row.policy_id,
    status: isSavedStatus(row.status) ? row.status : SAVED_STATUSES[0],
    memo: row.memo || '',
    savedAt: row.saved_at,
    updatedAt: row.updated_at
  };
}
