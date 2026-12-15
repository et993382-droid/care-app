import type { Profile, SavedPolicy, SavedStatus } from '../types';
import { SAVED_STATUSES } from '../types';
import type { CacheRecord } from '../sync/sync';
import type { Storage } from './storage';
import { isSavedStatus } from './storage';

/**
 * 메모리 저장소 — 웹 빌드나 SQLite 를 못 여는 환경의 안전한 대체재.
 * 앱이 꺼지면 사라지지만, 화면이 멈추지 않게 합니다.
 */
export class MemoryStorage implements Storage {
  private profile: Profile | null = null;
  private saved = new Map<string, SavedPolicy>();
  private docs = new Map<string, Set<number>>();
  private months = new Map<number, Set<string>>();
  private cache = new Map<string, CacheRecord>();
  private meta = new Map<string, string>();

  async init(): Promise<void> {}

  async getProfile(): Promise<Profile | null> {
    return this.profile ? { ...this.profile } : null;
  }

  async saveProfile(profile: Profile): Promise<void> {
    this.profile = { ...profile };
  }

  async listSaved(): Promise<SavedPolicy[]> {
    return [...this.saved.values()].sort((a, b) => b.savedAt - a.savedAt).map((item) => ({ ...item }));
  }

  async getSaved(policyId: string): Promise<SavedPolicy | null> {
    const hit = this.saved.get(policyId);
    return hit ? { ...hit } : null;
  }

  async upsertSaved(policyId: string, patch: { status?: SavedStatus; memo?: string }): Promise<SavedPolicy> {
    const now = Date.now();
    const existing = this.saved.get(policyId);
    const next: SavedPolicy = {
      policyId,
      status: isSavedStatus(patch.status) ? patch.status : existing?.status ?? SAVED_STATUSES[0],
      memo: patch.memo !== undefined ? patch.memo.slice(0, 120) : existing?.memo ?? '',
      savedAt: existing?.savedAt ?? now,
      updatedAt: now
    };
    this.saved.set(policyId, next);
    return { ...next };
  }

  async removeSaved(policyId: string): Promise<void> {
    this.saved.delete(policyId);
  }

  async listDocChecks(policyId: string): Promise<number[]> {
    return [...(this.docs.get(policyId) ?? new Set<number>())].sort((a, b) => a - b);
  }

  async setDocCheck(policyId: string, docIndex: number, on: boolean): Promise<void> {
    const set = this.docs.get(policyId) ?? new Set<number>();
    if (on) set.add(docIndex);
    else set.delete(docIndex);
    this.docs.set(policyId, set);
  }

  async listMonthChecks(month: number): Promise<string[]> {
    return [...(this.months.get(month) ?? new Set<string>())];
  }

  async setMonthCheck(month: number, itemId: string, on: boolean): Promise<void> {
    const set = this.months.get(month) ?? new Set<string>();
    if (on) set.add(itemId);
    else set.delete(itemId);
    this.months.set(month, set);
  }

  async getCache(app: string): Promise<CacheRecord | null> {
    const hit = this.cache.get(app);
    return hit ? { ...hit } : null;
  }

  async saveCache(app: string, record: CacheRecord): Promise<void> {
    this.cache.set(app, { ...record });
  }

  async clearCache(app: string): Promise<void> {
    this.cache.delete(app);
  }

  async getMeta(key: string): Promise<string | null> {
    return this.meta.get(key) ?? null;
  }

  async setMeta(key: string, value: string): Promise<void> {
    this.meta.set(key, value);
  }

  async close(): Promise<void> {}
}
