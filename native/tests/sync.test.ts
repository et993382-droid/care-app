import { describe, expect, it } from 'vitest';
import {
  isOlder,
  joinUrl,
  needsUpdate,
  parseManifest,
  resolveInitialData,
  syncRemote,
  toCacheRecord,
  type FetchJson
} from '../packages/core/src/sync/sync';
import { contentHashOf } from '../packages/core/src/sync/hash';
import type { AppData, Manifest } from '../packages/core/src/types';
import { loadApp, loadManifest } from './fixtures';

const bomul = loadApp('bomul');
const manifest = loadManifest();

/** 원격 서버 대신 쓰는 가짜 fetch — URL 별 응답을 돌려줍니다. */
function fakeFetch(responses: Record<string, unknown | (() => never)>): { fetchJson: FetchJson; calls: string[] } {
  const calls: string[] = [];
  const fetchJson: FetchJson = async (url: string) => {
    calls.push(url);
    if (!(url in responses)) throw new Error(`no fixture for ${url}`);
    const response = responses[url];
    if (typeof response === 'function') return (response as () => never)();
    return response;
  };
  return { fetchJson, calls };
}

function payloadWithVersion(version: string): AppData {
  const next: AppData = { ...bomul, version };
  next.hash = contentHashOf(next);
  return next;
}

function manifestWith(entry: Manifest['apps'][string]): Manifest {
  return { schemaVersion: 1, generatedAt: '2026-12-15T00:00:00.000Z', apps: { [entry.app]: entry } };
}

describe('버전 비교', () => {
  it('점 표기 버전을 수로 비교한다', () => {
    expect(isOlder('2026.3.0', '2026.4.0')).toBe(true);
    expect(isOlder('2026.4.0', '2026.4.0')).toBe(false);
    expect(isOlder('2026.4.1', '2026.4.0')).toBe(false);
    expect(isOlder('2026.10.0', '2026.9.0')).toBe(false);
    expect(isOlder(undefined, '2026.4.0')).toBe(false);
  });

  it('버전이나 해시가 다르면 갱신 대상', () => {
    const entry = manifest.apps.bomul;
    expect(needsUpdate({ version: entry.version, hash: entry.hash }, entry)).toBe(false);
    expect(needsUpdate({ version: '2026.3.0', hash: entry.hash }, entry)).toBe(true);
    expect(needsUpdate({ version: entry.version, hash: 'fnv1a32x2:0000000000000000:1' }, entry)).toBe(true);
    expect(needsUpdate(null, entry)).toBe(true);
    expect(needsUpdate({ version: entry.version, hash: entry.hash }, null)).toBe(false);
  });

  it('URL 을 합칠 때 슬래시를 정리한다', () => {
    expect(joinUrl('https://cdn.example.com/remote-data/', 'bomul.json')).toBe('https://cdn.example.com/remote-data/bomul.json');
    expect(joinUrl('https://cdn.example.com/remote-data', '/manifest.json')).toBe('https://cdn.example.com/remote-data/manifest.json');
  });

  it('manifest 스키마가 다르면 받지 않는다', () => {
    expect(parseManifest(null)).toBeNull();
    expect(parseManifest({ schemaVersion: 2, apps: {} })).toBeNull();
    expect(parseManifest({ schemaVersion: 1 })).toBeNull();
    expect(parseManifest({ schemaVersion: 1, apps: {} })).not.toBeNull();
  });
});

describe('시작 데이터 고르기 (캐시 → 번들)', () => {
  it('캐시가 없으면 번들 JSON', () => {
    const result = resolveInitialData(bomul, null);
    expect(result.source).toBe('bundled');
    expect(result.data.hash).toBe(bomul.hash);
  });

  it('같은 앱·검증 통과 캐시는 그대로 쓴다', () => {
    const cached = toCacheRecord(payloadWithVersion('2026.5.0'));
    const result = resolveInitialData(bomul, cached);
    expect(result.source).toBe('cache');
    expect(result.data.version).toBe('2026.5.0');
  });

  it('다른 앱의 캐시·깨진 JSON·검증 실패 캐시는 버린다', () => {
    const agaCache = toCacheRecord(loadApp('aga'));
    expect(resolveInitialData(bomul, agaCache).source).toBe('bundled');

    const broken = { ...toCacheRecord(payloadWithVersion('2026.5.0')), payload: '{not json' };
    expect(resolveInitialData(bomul, broken).source).toBe('bundled');

    const invalid: AppData = payloadWithVersion('2026.5.0');
    invalid.policies = invalid.policies.map((policy, index) => (index === 0 ? { ...policy, name: '' } : policy));
    const invalidCache = toCacheRecord(invalid);
    expect(resolveInitialData(bomul, invalidCache).source).toBe('bundled');
  });

  it('번들보다 오래된 캐시는 번들을 쓴다', () => {
    const older = toCacheRecord(payloadWithVersion('2025.12.0'));
    expect(resolveInitialData(bomul, older).source).toBe('bundled');
  });

  it('캐시 레코드는 앱 JSON 전문과 해시를 담는다', () => {
    const record = toCacheRecord(payloadWithVersion('2026.5.0'), 'remote', 1234);
    expect(record.fetchedAt).toBe(1234);
    expect(record.source).toBe('remote');
    expect(JSON.parse(record.payload).version).toBe('2026.5.0');
    expect(record.hash).toBe(contentHashOf(payloadWithVersion('2026.5.0')));
  });
});

describe('원격 동기화', () => {
  const baseUrl = 'https://cdn.example.com/remote-data';

  it('같은 버전·해시면 up-to-date (데이터 파일을 받지 않는다)', async () => {
    const entry = manifest.apps.bomul;
    const { fetchJson, calls } = fakeFetch({ [`${baseUrl}/manifest.json`]: manifestWith(entry) });
    const result = await syncRemote({ baseUrl, app: 'bomul', current: { version: entry.version, hash: entry.hash }, fetchJson });
    expect(result.status).toBe('up-to-date');
    expect(calls).toEqual([`${baseUrl}/manifest.json`]);
  });

  it('새 버전이면 데이터를 받아 해시를 확인하고 updated 를 돌려준다', async () => {
    const next = payloadWithVersion('2026.5.0');
    const entry = { ...manifest.apps.bomul, version: '2026.5.0', hash: contentHashOf(next), file: 'bomul.json' };
    const { fetchJson, calls } = fakeFetch({
      [`${baseUrl}/manifest.json`]: manifestWith(entry),
      [`${baseUrl}/bomul.json`]: next
    });
    const result = await syncRemote({
      baseUrl,
      app: 'bomul',
      current: { version: bomul.version, hash: bomul.hash },
      fetchJson
    });
    expect(result.status).toBe('updated');
    expect(result.data?.version).toBe('2026.5.0');
    expect(result.data?.hash).toBe(entry.hash);
    expect(calls[1]).toBe(`${baseUrl}/bomul.json`);
  });

  it('manifest 해시와 데이터가 다르면 캐시하지 않고 실패로 둔다', async () => {
    const next = payloadWithVersion('2026.5.0');
    const entry = { ...manifest.apps.bomul, version: '2026.5.0', hash: 'fnv1a32x2:deadbeefdeadbeef:1', file: 'bomul.json' };
    const { fetchJson } = fakeFetch({
      [`${baseUrl}/manifest.json`]: manifestWith(entry),
      [`${baseUrl}/bomul.json`]: next
    });
    const result = await syncRemote({ baseUrl, app: 'bomul', current: bomul, fetchJson });
    expect(result.status).toBe('failed');
    expect(result.data).toBeUndefined();
    expect(result.error).toContain('해시');
  });

  it('네트워크 실패·manifest 누락·다른 앱 데이터는 failed', async () => {
    const offline = await syncRemote({
      baseUrl,
      app: 'bomul',
      current: bomul,
      fetchJson: async () => {
        throw new Error('network down');
      }
    });
    expect(offline.status).toBe('failed');
    expect(offline.error).toContain('manifest');

    const missing = await syncRemote({
      baseUrl,
      app: 'bomul',
      current: bomul,
      fetchJson: async (url) => (url.endsWith('manifest.json') ? { schemaVersion: 1, apps: {} } : {})
    });
    expect(missing.status).toBe('failed');
    expect(missing.error).toContain('bomul');

    const entry = { ...manifest.apps.bomul, version: '2026.5.0', hash: 'x', file: 'bomul.json' };
    const wrongApp = await syncRemote({
      baseUrl,
      app: 'bomul',
      current: bomul,
      fetchJson: async (url) => (url.endsWith('manifest.json') ? manifestWith(entry) : loadApp('aga'))
    });
    expect(wrongApp.status).toBe('failed');
    expect(wrongApp.error).toContain('올바르지');
  });

  it('데이터가 스키마를 어기면 받지 않는다', async () => {
    const broken: AppData = payloadWithVersion('2026.5.0');
    broken.policies = broken.policies.map((policy, index) => (index === 0 ? { ...policy, officialUrl: 'ftp://x' } : policy));
    const entry = { ...manifest.apps.bomul, version: '2026.5.0', hash: contentHashOf(broken), file: 'bomul.json' };
    const result = await syncRemote({
      baseUrl,
      app: 'bomul',
      current: bomul,
      fetchJson: async (url) => (url.endsWith('manifest.json') ? manifestWith(entry) : broken)
    });
    expect(result.status).toBe('failed');
    expect(result.data).toBeUndefined();
  });

  it('manifest 의 file 이름을 그대로 쓴다', async () => {
    const next = payloadWithVersion('2026.5.1');
    const entry = { ...manifest.apps.bomul, version: '2026.5.1', hash: contentHashOf(next), file: 'v2/bomul-2026.5.1.json' };
    const { fetchJson, calls } = fakeFetch({
      [`${baseUrl}/manifest.json`]: manifestWith(entry),
      [`${baseUrl}/v2/bomul-2026.5.1.json`]: next
    });
    const result = await syncRemote({ baseUrl, app: 'bomul', current: bomul, fetchJson });
    expect(result.status).toBe('updated');
    expect(calls).toContain(`${baseUrl}/v2/bomul-2026.5.1.json`);
  });
});
