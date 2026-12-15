import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Platform } from 'react-native';
import type { AppData, Profile, SavedPolicy, SavedStatus } from '../types';
import { defaultProfile } from '../engine/profile';
import type { Storage } from '../db/storage';
import { MemoryStorage } from '../db/memory';
import { SqliteStorage } from '../db/sqlite';
import { DB_NAME } from '../db/constants';
import { openExpoDriver } from '../db/driver';
import { createFetchJson, resolveInitialData, syncRemote, toCacheRecord, type SyncStatus } from '../sync/sync';

/** 네이티브는 SQLite, 웹이나 SQLite 를 못 여는 환경은 메모리 저장소 */
export async function createStorage(): Promise<{ storage: Storage; kind: 'sqlite' | 'memory' }> {
  if (Platform.OS !== 'web') {
    try {
      const driver = await openExpoDriver(DB_NAME);
      const storage = new SqliteStorage(driver);
      await storage.init();
      return { storage, kind: 'sqlite' };
    } catch (error) {
      // 저장소를 못 열어도 화면은 떠야 합니다.
      console.warn('[neulpum] SQLite 를 열지 못해 메모리 저장소로 시작합니다', error);
    }
  }
  const storage = new MemoryStorage();
  await storage.init();
  return { storage, kind: 'memory' };
}

export type StoreSyncStatus = 'idle' | 'checking' | SyncStatus;

export interface NeulpumSyncState {
  status: StoreSyncStatus;
  /** 마지막 확인 시각(epoch ms) */
  at: number | null;
  error?: string;
}

export interface NeulpumActions {
  applyProfile(next: Profile): Promise<void>;
  clearProfile(): Promise<void>;
  setStage(stage: string): Promise<void>;
  toggleSave(policyId: string): Promise<void>;
  setStatus(policyId: string, status: SavedStatus): Promise<void>;
  setMemo(policyId: string, memo: string): Promise<void>;
  removeSaved(policyId: string): Promise<void>;
  loadDocChecks(policyId: string): Promise<number[]>;
  toggleDoc(policyId: string, docIndex: number): Promise<void>;
  selectMonth(month: number): Promise<void>;
  toggleMonthItem(itemId: string): Promise<void>;
  syncNow(): Promise<void>;
}

export interface NeulpumStore {
  data: AppData;
  ready: boolean;
  source: 'cache' | 'bundled';
  storageKind: 'sqlite' | 'memory';
  sync: NeulpumSyncState;
  profile: Profile;
  saved: SavedPolicy[];
  savedMap: Record<string, SavedPolicy>;
  docChecks: Record<string, number[]>;
  month: number;
  monthChecks: string[];
  actions: NeulpumActions;
}

export interface NeulpumStoreConfig {
  /** 앱에 번들된 기본 JSON (`assets/fallback.json`) */
  bundled: AppData;
  /** 원격 JSON 이 있는 곳 (예: https://et993382-droid.github.io/care-app/remote-data) */
  remoteDataUrl?: string;
  /** 앱 시작할 때 원격 확인을 할지 (기본 true) */
  autoSync?: boolean;
}

/**
 * 화면이 쓰는 단일 상태 저장소.
 * - 첫 렌더: SQLite 캐시 → 없으면 번들 JSON (오프라인에서도 즉시 그려짐)
 * - 이후: 원격 manifest 의 버전/해시를 확인해 바뀌었을 때만 내려받아 교체
 */
export function useNeulpumStore(config: NeulpumStoreConfig): NeulpumStore {
  const { bundled, remoteDataUrl, autoSync = true } = config;
  const app = bundled.app;

  const storageRef = useRef<Storage | null>(null);
  const [storageKind, setStorageKind] = useState<'sqlite' | 'memory'>('sqlite');
  const [data, setData] = useState<AppData>(bundled);
  const [source, setSource] = useState<'cache' | 'bundled'>('bundled');
  const [ready, setReady] = useState(false);
  const [sync, setSync] = useState<NeulpumSyncState>({ status: 'idle', at: null });
  const [profile, setProfile] = useState<Profile>(() => defaultProfile(bundled));
  const [saved, setSaved] = useState<SavedPolicy[]>([]);
  const [docChecks, setDocChecks] = useState<Record<string, number[]>>({});
  const [month, setMonth] = useState(() => new Date().getMonth() + 1);
  const [monthChecks, setMonthChecks] = useState<string[]>([]);
  const dataRef = useRef(data);
  dataRef.current = data;

  /* ── 첫 로드 ─────────────────────────────── */
  useEffect(() => {
    let canceled = false;
    (async () => {
      const { storage, kind } = await createStorage();
      if (canceled) return;
      storageRef.current = storage;
      setStorageKind(kind);

      const cached = await storage.getCache(app);
      const resolved = resolveInitialData(bundled, cached);
      const storedProfile = await storage.getProfile();
      const savedList = await storage.listSaved();
      const storedMonth = Number(await storage.getMeta('month'));
      const nextMonth = storedMonth >= 1 && storedMonth <= 12 ? storedMonth : new Date().getMonth() + 1;
      const checks = await storage.listMonthChecks(nextMonth);
      if (canceled) return;

      setData(resolved.data);
      setSource(resolved.source);
      setProfile({ ...defaultProfile(resolved.data), ...(storedProfile || {}) });
      setSaved(savedList);
      setMonth(nextMonth);
      setMonthChecks(checks);
      setReady(true);

      const lastSync = Number(await storage.getMeta('lastSyncAt'));
      setSync({ status: 'idle', at: Number.isFinite(lastSync) && lastSync > 0 ? lastSync : null });

      if (autoSync && remoteDataUrl) {
        void runSync(storage, resolved.data, true);
      }
    })();
    return () => {
      canceled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [app]);

  /* ── 원격 동기화 ─────────────────────────── */
  const runSync = useCallback(
    async (storage: Storage, current: AppData, silent: boolean) => {
      if (!remoteDataUrl) return;
      if (!silent) setSync((prev) => ({ ...prev, status: 'checking', error: undefined }));
      try {
        const result = await syncRemote({
          baseUrl: remoteDataUrl,
          app,
          current: { version: current.version, hash: current.hash },
          fetchJson: createFetchJson(8000)
        });
        const at = Date.now();
        if (result.status === 'updated' && result.data) {
          const record = toCacheRecord(result.data, 'remote', at);
          await storage.saveCache(app, record);
          await storage.setMeta('lastSyncAt', String(at));
          setData(result.data);
          setSource('cache');
          setSync({ status: 'updated', at });
          return;
        }
        if (result.status === 'up-to-date') {
          await storage.setMeta('lastSyncAt', String(at));
          setSync({ status: 'up-to-date', at });
          return;
        }
        setSync({ status: 'failed', at, error: result.error });
      } catch (error) {
        setSync({ status: 'failed', at: Date.now(), error: String(error) });
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [app, remoteDataUrl]
  );

  const syncNow = useCallback(async () => {
    const storage = storageRef.current;
    if (!storage) return;
    await runSync(storage, dataRef.current, false);
  }, [runSync]);

  /* ── 조건 ───────────────────────────────── */
  const applyProfile = useCallback(async (next: Profile) => {
    setProfile(next);
    const storage = storageRef.current;
    if (storage) await storage.saveProfile(next);
  }, []);

  const clearProfile = useCallback(async () => {
    const next = defaultProfile(dataRef.current);
    setProfile(next);
    const storage = storageRef.current;
    if (storage) await storage.saveProfile(next);
  }, []);

  const setStage = useCallback(async (stage: string) => {
    const next = { ...profile, stage };
    setProfile(next);
    const storage = storageRef.current;
    if (storage) await storage.saveProfile(next);
  }, [profile]);

  /* ── 담기 · 신청 상태 · 메모 ─────────────── */
  const refreshSaved = useCallback(async () => {
    const storage = storageRef.current;
    if (!storage) return;
    setSaved(await storage.listSaved());
  }, []);

  const toggleSave = useCallback(
    async (policyId: string) => {
      const storage = storageRef.current;
      if (!storage) return;
      const existing = await storage.getSaved(policyId);
      if (existing) await storage.removeSaved(policyId);
      else await storage.upsertSaved(policyId, { status: '준비 중', memo: '' });
      await refreshSaved();
    },
    [refreshSaved]
  );

  const setStatus = useCallback(
    async (policyId: string, status: SavedStatus) => {
      const storage = storageRef.current;
      if (!storage) return;
      await storage.upsertSaved(policyId, { status });
      await refreshSaved();
    },
    [refreshSaved]
  );

  const setMemo = useCallback(
    async (policyId: string, memo: string) => {
      const storage = storageRef.current;
      if (!storage) return;
      await storage.upsertSaved(policyId, { memo });
      await refreshSaved();
    },
    [refreshSaved]
  );

  const removeSaved = useCallback(
    async (policyId: string) => {
      const storage = storageRef.current;
      if (!storage) return;
      await storage.removeSaved(policyId);
      await refreshSaved();
    },
    [refreshSaved]
  );

  /* ── 서류 체크 ───────────────────────────── */
  const loadDocChecks = useCallback(async (policyId: string): Promise<number[]> => {
    const storage = storageRef.current;
    if (!storage) return [];
    const checks = await storage.listDocChecks(policyId);
    setDocChecks((prev) => ({ ...prev, [policyId]: checks }));
    return checks;
  }, []);

  const toggleDoc = useCallback(async (policyId: string, docIndex: number) => {
    const storage = storageRef.current;
    if (!storage) return;
    const current = docChecks[policyId] ?? (await storage.listDocChecks(policyId));
    const on = !current.includes(docIndex);
    await storage.setDocCheck(policyId, docIndex, on);
    const next = on ? [...current, docIndex].sort((a, b) => a - b) : current.filter((index) => index !== docIndex);
    setDocChecks((prev) => ({ ...prev, [policyId]: next }));
  }, [docChecks]);

  /* ── 월별 체크 ───────────────────────────── */
  const selectMonth = useCallback(async (nextMonth: number) => {
    setMonth(nextMonth);
    const storage = storageRef.current;
    if (!storage) return;
    await storage.setMeta('month', String(nextMonth));
    setMonthChecks(await storage.listMonthChecks(nextMonth));
  }, []);

  const toggleMonthItem = useCallback(
    async (itemId: string) => {
      const storage = storageRef.current;
      if (!storage) return;
      const on = !monthChecks.includes(itemId);
      await storage.setMonthCheck(month, itemId, on);
      setMonthChecks(on ? [...monthChecks, itemId] : monthChecks.filter((id) => id !== itemId));
    },
    [month, monthChecks]
  );

  const savedMap = useMemo(() => {
    const map: Record<string, SavedPolicy> = {};
    saved.forEach((entry) => {
      map[entry.policyId] = entry;
    });
    return map;
  }, [saved]);

  return {
    data,
    ready,
    source,
    storageKind,
    sync,
    profile,
    saved,
    savedMap,
    docChecks,
    month,
    monthChecks,
    actions: {
      applyProfile,
      clearProfile,
      setStage,
      toggleSave,
      setStatus,
      setMemo,
      removeSaved,
      loadDocChecks,
      toggleDoc,
      selectMonth,
      toggleMonthItem,
      syncNow
    }
  };
}
