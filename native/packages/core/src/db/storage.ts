import type { Profile, SavedPolicy, SavedStatus } from '../types';
import { SAVED_STATUSES } from '../types';
import type { CacheRecord } from '../sync/sync';

/**
 * 저장소 인터페이스 — SQLite(네이티브)와 메모리(웹·테스트)가 같은 모양을 씁니다.
 * 화면은 이 인터페이스만 알면 되고, 어느 구현인지는 앱 시작할 때 정해집니다.
 */
export interface Storage {
  init(): Promise<void>;
  getProfile(): Promise<Profile | null>;
  saveProfile(profile: Profile): Promise<void>;
  listSaved(): Promise<SavedPolicy[]>;
  getSaved(policyId: string): Promise<SavedPolicy | null>;
  upsertSaved(policyId: string, patch: { status?: SavedStatus; memo?: string }): Promise<SavedPolicy>;
  removeSaved(policyId: string): Promise<void>;
  listDocChecks(policyId: string): Promise<number[]>;
  setDocCheck(policyId: string, docIndex: number, on: boolean): Promise<void>;
  listMonthChecks(month: number): Promise<string[]>;
  setMonthCheck(month: number, itemId: string, on: boolean): Promise<void>;
  getCache(app: string): Promise<CacheRecord | null>;
  saveCache(app: string, record: CacheRecord): Promise<void>;
  clearCache(app: string): Promise<void>;
  /** 작은 값(마지막으로 보던 달, 마지막 동기화 시각 등) */
  getMeta(key: string): Promise<string | null>;
  setMeta(key: string, value: string): Promise<void>;
  close(): Promise<void>;
}

export function isSavedStatus(value: unknown): value is SavedStatus {
  return typeof value === 'string' && (SAVED_STATUSES as readonly string[]).includes(value);
}
