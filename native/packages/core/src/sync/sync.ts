import type { AppData, Manifest, ManifestEntry } from '../types';
import { SCHEMA_VERSION } from '../types';
import { contentHashOf } from './hash';
import { validateAppData } from './validate';

/** 원격 JSON 을 가져오는 함수 — 앱에서는 fetch, 테스트에서는 가짜 함수를 넣습니다. */
export type FetchJson = (url: string) => Promise<unknown>;

export interface CacheRecord {
  version: string;
  hash: string;
  /** 앱 JSON 문자열 그대로 */
  payload: string;
  /** epoch ms */
  fetchedAt: number;
  source: 'remote' | 'bundled';
}

export type SyncStatus = 'updated' | 'up-to-date' | 'failed';

export interface SyncResult {
  status: SyncStatus;
  data?: AppData;
  entry?: ManifestEntry;
  /** 실패 이유(사람이 읽는 문장) */
  error?: string;
  /** 시도한 URL */
  url?: string;
}

export function joinUrl(base: string, name: string): string {
  return `${base.replace(/\/+$/, '')}/${name.replace(/^\/+/, '')}`;
}

/** 캐시가 지금 데이터보다 새로운가? (버전 또는 해시가 다르면 갱신 대상) */
export function needsUpdate(
  current: { version?: string; hash?: string } | null | undefined,
  entry: ManifestEntry | null | undefined
): boolean {
  if (!entry) return false;
  if (!current || !current.version || !current.hash) return true;
  return current.version !== entry.version || current.hash !== entry.hash;
}

export function parseManifest(value: unknown): Manifest | null {
  if (typeof value !== 'object' || value === null) return null;
  const manifest = value as Manifest;
  if (manifest.schemaVersion !== SCHEMA_VERSION) return null;
  if (typeof manifest.apps !== 'object' || manifest.apps === null) return null;
  return manifest;
}

/**
 * 시작할 때 쓸 데이터: 캐시가 같은 앱·스키마이고 검증을 통과하면 캐시,
 * 아니면 번들 JSON. 네트워크가 없어도 첫 화면이 즉시 그려지는 이유입니다.
 */
export function resolveInitialData(
  bundled: AppData,
  cached: CacheRecord | null | undefined
): { data: AppData; source: 'cache' | 'bundled' } {
  if (!cached) return { data: bundled, source: 'bundled' };
  try {
    const parsed = JSON.parse(cached.payload) as AppData;
    if (!parsed || parsed.schemaVersion !== SCHEMA_VERSION) return { data: bundled, source: 'bundled' };
    if (parsed.app !== bundled.app) return { data: bundled, source: 'bundled' };
    if (!validateAppData(parsed, bundled.app).ok) return { data: bundled, source: 'bundled' };
    // 번들보다 오래된 캐시(버전이 뒤)라면 번들을 씁니다.
    if (isOlder(parsed.version, bundled.version)) return { data: bundled, source: 'bundled' };
    return { data: parsed, source: 'cache' };
  } catch {
    return { data: bundled, source: 'bundled' };
  }
}

/** '2026.4.0' 같은 점 표기 버전 비교 — a < b 이면 true */
export function isOlder(a?: string, b?: string): boolean {
  if (!a || !b) return false;
  const pa = a.split('.').map((part) => Number(part) || 0);
  const pb = b.split('.').map((part) => Number(part) || 0);
  const len = Math.max(pa.length, pb.length);
  for (let i = 0; i < len; i += 1) {
    const x = pa[i] ?? 0;
    const y = pb[i] ?? 0;
    if (x < y) return true;
    if (x > y) return false;
  }
  return false;
}

export interface SyncOptions {
  baseUrl: string;
  app: string;
  /** 지금 쓰는 데이터 (버전·해시 비교용) */
  current: Pick<AppData, 'version' | 'hash'>;
  fetchJson: FetchJson;
}

/**
 * 원격 JSON 확인 → 필요하면 받아서 검증 → 새 데이터 반환.
 *
 * 실패해도 예외를 던지지 않습니다. 오프라인이면 `failed` 를 돌려주고
 * 호출부는 지금 데이터(캐시/번들)를 그대로 씁니다.
 */
export async function syncRemote(options: SyncOptions): Promise<SyncResult> {
  const { baseUrl, app, current, fetchJson } = options;
  const manifestUrl = joinUrl(baseUrl, 'manifest.json');

  let manifest: Manifest | null = null;
  try {
    manifest = parseManifest(await fetchJson(manifestUrl));
  } catch (error) {
    return { status: 'failed', error: `manifest 를 받지 못했어요: ${messageOf(error)}`, url: manifestUrl };
  }
  if (!manifest) {
    return { status: 'failed', error: 'manifest 형식이 올바르지 않아요', url: manifestUrl };
  }

  const entry = manifest.apps[app];
  if (!entry) {
    return { status: 'failed', error: `manifest 에 ${app} 가 없어요`, url: manifestUrl };
  }
  if (!needsUpdate(current, entry)) {
    return { status: 'up-to-date', entry, url: manifestUrl };
  }

  const dataUrl = joinUrl(baseUrl, entry.file || `${app}.json`);
  let payload: unknown;
  try {
    payload = await fetchJson(dataUrl);
  } catch (error) {
    return { status: 'failed', error: `데이터를 받지 못했어요: ${messageOf(error)}`, url: dataUrl, entry };
  }

  const check = validateAppData(payload, app);
  if (!check.ok) {
    return { status: 'failed', error: `받은 데이터가 올바르지 않아요 (${check.errors[0]})`, url: dataUrl, entry };
  }

  const data = payload as AppData;
  const computed = contentHashOf(data);
  if (entry.hash && computed !== entry.hash) {
    return {
      status: 'failed',
      error: '받은 데이터가 manifest 의 해시와 달라요',
      url: dataUrl,
      entry
    };
  }

  return { status: 'updated', data: { ...data, hash: computed }, entry, url: dataUrl };
}

/** 새 데이터를 캐시 레코드로 */
export function toCacheRecord(data: AppData, source: CacheRecord['source'] = 'remote', now = Date.now()): CacheRecord {
  return {
    version: data.version,
    hash: data.hash || contentHashOf(data),
    payload: JSON.stringify(data),
    fetchedAt: now,
    source
  };
}

function messageOf(error: unknown): string {
  if (error instanceof Error) return error.message;
  return String(error);
}

/** 기본 fetchJson — 8초 타임아웃, 실패하면 예외 */
export function createFetchJson(timeoutMs = 8000): FetchJson {
  return async (url: string) => {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
    try {
      const response = await fetch(url, controller ? { signal: controller.signal } : undefined);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return (await response.json()) as unknown;
    } finally {
      if (timer) clearTimeout(timer);
    }
  };
}
