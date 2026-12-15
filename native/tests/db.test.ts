import { DatabaseSync } from 'node:sqlite';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { SqliteStorage } from '../packages/core/src/db/sqlite';
import { MemoryStorage } from '../packages/core/src/db/memory';
import type { BindValue, SqlDriver } from '../packages/core/src/db/driver';
import { DB_SCHEMA_VERSION, SCHEMA_STATEMENTS } from '../packages/core/src/db/schema';
import { SAVED_STATUSES } from '../packages/core/src/types';
import type { CacheRecord } from '../packages/core/src/sync/sync';

/** expo-sqlite 와 같은 모양의 드라이버를 node:sqlite 로 만들어 실제 SQL 을 검증합니다. */
function nodeDriver(file = ':memory:'): { driver: SqlDriver; raw: DatabaseSync } {
  const raw = new DatabaseSync(file);
  const driver: SqlDriver = {
    async execAsync(sql: string) {
      raw.exec(sql);
    },
    async runAsync(sql: string, params: BindValue[] = []) {
      const statement = raw.prepare(sql);
      const result = statement.run(...params);
      return { changes: Number(result.changes) };
    },
    async getFirstAsync<T>(sql: string, params: BindValue[] = []) {
      const statement = raw.prepare(sql);
      return ((statement.get(...params) as T | undefined) ?? null) as T | null;
    },
    async getAllAsync<T>(sql: string, params: BindValue[] = []) {
      const statement = raw.prepare(sql);
      return statement.all(...params) as T[];
    }
  };
  return { driver, raw };
}

const temps: string[] = [];
afterEach(() => {
  while (temps.length) {
    const dir = temps.pop();
    if (dir) rmSync(dir, { recursive: true, force: true });
  }
});

function tempDbFile(): string {
  const dir = mkdtempSync(join(tmpdir(), 'neulpum-db-'));
  temps.push(dir);
  return join(dir, 'neulpum.db');
}

describe('SQLite 스키마', () => {
  it('init 을 두 번 해도 안전하고 마이그레이션 기록이 남는다', async () => {
    const { driver, raw } = nodeDriver();
    const storage = new SqliteStorage(driver);
    await storage.init();
    await storage.init();
    const row = raw.prepare('SELECT version FROM schema_migrations').get() as { version: number };
    expect(row.version).toBe(DB_SCHEMA_VERSION);
    const tables = raw
      .prepare("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name")
      .all()
      .map((item) => (item as { name: string }).name);
    for (const table of ['app_meta', 'doc_checks', 'monthly_checks', 'policy_cache', 'profile', 'saved_policies', 'schema_migrations']) {
      expect(tables).toContain(table);
    }
    raw.close();
  });

  it('스키마 문장은 모두 유효한 SQL 이다', async () => {
    const { raw } = nodeDriver();
    for (const statement of SCHEMA_STATEMENTS) raw.exec(statement);
    raw.close();
  });
});

describe('조건(profile) 저장', () => {
  it('저장한 조건을 다시 읽고, 다시 연 뒤에도 남는다', async () => {
    const file = tempDbFile();
    const first = nodeDriver(file);
    const storage = new SqliteStorage(first.driver);
    await storage.init();
    const profile = { age: 6, reg: 'registered', income: 'basic', welfare: 'seoul_dongjak', edu: 'dongjak_gwanak', stage: 'stage3' };
    await storage.saveProfile(profile);
    expect(await storage.getProfile()).toEqual(profile);
    first.raw.close();

    const second = nodeDriver(file);
    const reopened = new SqliteStorage(second.driver);
    await reopened.init();
    expect(await reopened.getProfile()).toEqual(profile);
    second.raw.close();
  });

  it('조건을 덮어쓰면 마지막 값 하나만 남는다', async () => {
    const { driver, raw } = nodeDriver();
    const storage = new SqliteStorage(driver);
    await storage.init();
    await storage.saveProfile({ age: 3 });
    await storage.saveProfile({ age: 9 });
    expect(await storage.getProfile()).toEqual({ age: 9 });
    const count = raw.prepare('SELECT COUNT(*) AS n FROM profile').get() as { n: number };
    expect(Number(count.n)).toBe(1);
    raw.close();
  });
});

describe('담기 · 신청 상태 · 메모', () => {
  it('담으면 기본 상태로 들어가고, 상태와 메모를 바꿀 수 있다', async () => {
    const { driver, raw } = nodeDriver();
    const storage = new SqliteStorage(driver);
    await storage.init();

    const saved = await storage.upsertSaved('dev_rehab', {});
    expect(saved.status).toBe(SAVED_STATUSES[0]);
    expect(saved.memo).toBe('');
    expect(saved.savedAt).toBeGreaterThan(0);

    const updated = await storage.upsertSaved('dev_rehab', { status: '신청함', memo: '12/20 주민센터' });
    expect(updated.status).toBe('신청함');
    expect(updated.memo).toBe('12/20 주민센터');
    expect(updated.savedAt).toBe(saved.savedAt);

    const list = await storage.listSaved();
    expect(list).toHaveLength(1);
    expect(list[0].status).toBe('신청함');
    raw.close();
  });

  it('담은 순서(최근 먼저)로 정렬되고 빼기가 된다', async () => {
    const { driver, raw } = nodeDriver();
    const storage = new SqliteStorage(driver);
    await storage.init();
    await storage.upsertSaved('a', {});
    await new Promise((resolve) => setTimeout(resolve, 5));
    await storage.upsertSaved('b', {});
    const list = await storage.listSaved();
    expect(list.map((item) => item.policyId)).toEqual(['b', 'a']);
    await storage.removeSaved('b');
    expect(await storage.getSaved('b')).toBeNull();
    expect(await storage.listSaved()).toHaveLength(1);
    raw.close();
  });

  it('메모는 120자까지만 저장된다', async () => {
    const { driver, raw } = nodeDriver();
    const storage = new SqliteStorage(driver);
    await storage.init();
    const saved = await storage.upsertSaved('dev_rehab', { memo: 'ㄱ'.repeat(200) });
    expect(saved.memo.length).toBe(120);
    raw.close();
  });
});

describe('서류 체크 · 월별 체크', () => {
  it('서류 체크는 켜고 끄며 정책별로 따로 남는다', async () => {
    const { driver, raw } = nodeDriver();
    const storage = new SqliteStorage(driver);
    await storage.init();
    await storage.setDocCheck('dev_rehab', 0, true);
    await storage.setDocCheck('dev_rehab', 2, true);
    await storage.setDocCheck('lang_dev', 1, true);
    expect(await storage.listDocChecks('dev_rehab')).toEqual([0, 2]);
    expect(await storage.listDocChecks('lang_dev')).toEqual([1]);
    await storage.setDocCheck('dev_rehab', 0, false);
    expect(await storage.listDocChecks('dev_rehab')).toEqual([2]);
    // 같은 체크를 두 번 켜도 한 행만 남습니다.
    await storage.setDocCheck('dev_rehab', 2, true);
    const count = raw.prepare('SELECT COUNT(*) AS n FROM doc_checks WHERE policy_id = ?').get('dev_rehab') as { n: number };
    expect(Number(count.n)).toBe(1);
    raw.close();
  });

  it('월별 체크는 달마다 따로 남고 진행률을 셀 수 있다', async () => {
    const { driver, raw } = nodeDriver();
    const storage = new SqliteStorage(driver);
    await storage.init();
    await storage.setMonthCheck(12, 'm12-1', true);
    await storage.setMonthCheck(12, 'm12-2', true);
    await storage.setMonthCheck(1, 'm1-1', true);
    expect(await storage.listMonthChecks(12)).toEqual(['m12-1', 'm12-2']);
    expect(await storage.listMonthChecks(1)).toEqual(['m1-1']);
    expect(await storage.listMonthChecks(2)).toEqual([]);
    await storage.setMonthCheck(12, 'm12-1', false);
    expect(await storage.listMonthChecks(12)).toEqual(['m12-2']);
    raw.close();
  });

  it('달은 1~12 밖이면 DB 가 거부한다', async () => {
    const { driver, raw } = nodeDriver();
    const storage = new SqliteStorage(driver);
    await storage.init();
    // 저장소는 INSERT OR IGNORE 라 조용히 무시되고, 행은 남지 않습니다.
    await storage.setMonthCheck(13, 'x', true);
    expect(await storage.listMonthChecks(13)).toEqual([]);
    // 스키마 자체가 막는지 직접 넣어 확인합니다.
    expect(() => raw.prepare('INSERT INTO monthly_checks (month, item_id, checked_at) VALUES (13, ?, 1)').run('x')).toThrow();
    raw.close();
  });
});

describe('원격 JSON 캐시', () => {
  const record = (version: string, hash: string): CacheRecord => ({
    version,
    hash,
    payload: JSON.stringify({ app: 'bomul', version, schemaVersion: 1, meta: {}, profileFields: [], policies: [], checklists: {} }),
    fetchedAt: 1_700_000_000_000,
    source: 'remote'
  });

  it('캐시는 앱마다 한 건이고, 새 버전으로 덮어쓴다', async () => {
    const { driver, raw } = nodeDriver();
    const storage = new SqliteStorage(driver);
    await storage.init();
    await storage.saveCache('bomul', record('2026.3.0', 'fnv1a32x2:aaaaaaaaaaaaaaaa:10'));
    expect((await storage.getCache('bomul'))?.version).toBe('2026.3.0');

    await storage.saveCache('bomul', record('2026.4.0', 'fnv1a32x2:bbbbbbbbbbbbbbbb:20'));
    const cache = await storage.getCache('bomul');
    expect(cache?.version).toBe('2026.4.0');
    expect(cache?.hash).toBe('fnv1a32x2:bbbbbbbbbbbbbbbb:20');
    expect(cache?.source).toBe('remote');

    const count = raw.prepare('SELECT COUNT(*) AS n FROM policy_cache').get() as { n: number };
    expect(Number(count.n)).toBe(1);
    raw.close();
  });

  it('캐시를 지우면 null 을 돌려준다', async () => {
    const { driver, raw } = nodeDriver();
    const storage = new SqliteStorage(driver);
    await storage.init();
    await storage.saveCache('aga', record('2026.4.0', 'fnv1a32x2:cccccccccccccccc:30'));
    await storage.clearCache('aga');
    expect(await storage.getCache('aga')).toBeNull();
    raw.close();
  });

  it('작은 설정값(마지막 달·동기화 시각)을 저장한다', async () => {
    const { driver, raw } = nodeDriver();
    const storage = new SqliteStorage(driver);
    await storage.init();
    await storage.setMeta('month', '12');
    await storage.setMeta('lastSyncAt', '1700000000000');
    await storage.setMeta('month', '3');
    expect(await storage.getMeta('month')).toBe('3');
    expect(await storage.getMeta('lastSyncAt')).toBe('1700000000000');
    expect(await storage.getMeta('missing')).toBeNull();
    raw.close();
  });
});

describe('메모리 저장소(웹·대체)', () => {
  it('SQLite 와 같은 동작을 한다', async () => {
    const storage = new MemoryStorage();
    await storage.init();
    await storage.saveProfile({ age: 6 });
    expect(await storage.getProfile()).toEqual({ age: 6 });
    await storage.upsertSaved('dev_rehab', { memo: '메모' });
    expect((await storage.getSaved('dev_rehab'))?.memo).toBe('메모');
    await storage.setMonthCheck(12, 'm12-1', true);
    expect(await storage.listMonthChecks(12)).toEqual(['m12-1']);
    await storage.setMeta('month', '12');
    expect(await storage.getMeta('month')).toBe('12');
    await storage.removeSaved('dev_rehab');
    expect(await storage.listSaved()).toHaveLength(0);
  });
});
