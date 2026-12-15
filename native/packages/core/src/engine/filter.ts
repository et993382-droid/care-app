import type { AppData, Policy, Profile } from '../types';
import { incomePctOf } from './profile';

export interface FilterOptions {
  /** 시기 알약(칩) 선택. 'all' 또는 undefined 면 시기 필터 없음 */
  stage?: string;
  /** 검색어 */
  query?: string;
  /** true 면 조건(나이·소득·등록·match)을 적용하지 않고 전체를 봅니다 */
  ignoreConditions?: boolean;
}

/** 행 두 번째 줄까지 포함한 검색 대상 문자열 */
export function searchText(policy: Policy, data?: AppData): string {
  const extra = data && policy.guideUrl ? '' : '';
  return [
    policy.name,
    policy.summary,
    policy.stageLabel,
    policy.channel,
    policy.amount,
    policy.lead,
    policy.targetLine,
    extra
  ]
    .concat(policy.categories || [])
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
}

/** 나이 조건: ageMin ≤ 나이 ≤ ageMax (범위가 없으면 통과) */
export function passesAge(policy: Policy, age: number | null | undefined): boolean {
  if (age == null || age === undefined) return true;
  if (typeof policy.ageMin === 'number' && age < policy.ageMin) return false;
  if (typeof policy.ageMax === 'number' && age > policy.ageMax) return false;
  return true;
}

/** 시기 조건: 정책 stages 안에 선택 시기가 있어야 합니다. */
export function passesStage(policy: Policy, stage: string | undefined): boolean {
  if (!stage || stage === 'all') return true;
  const stages = policy.stages || [];
  if (!stages.length) return true;
  return stages.includes(stage);
}

/** 등록 조건: regTypes 가 있으면 선택 값과 일치해야 합니다. */
export function passesRegistration(policy: Policy, reg: unknown): boolean {
  if (reg == null || reg === 'all') return true;
  const types = policy.regTypes || [];
  if (!types.length) return true;
  return types.includes(String(reg));
}

/**
 * 소득 조건.
 * 1) incomeTypes 가 있으면(늘품보물) 그 목록에 선택 구간이 있어야 합니다.
 * 2) 아니고 incomeCeil 이 있으면(늘품아가·늘품건강) 내 기준중위소득 % ≤ 상한.
 */
export function passesIncome(data: AppData, policy: Policy, profile: Profile): boolean {
  const income = profile.income;
  if (income == null || income === 'all') return true;

  if (policy.incomeTypes && policy.incomeTypes.length) {
    return policy.incomeTypes.includes(String(income));
  }
  if (typeof policy.incomeCeil === 'number') {
    const pct = incomePctOf(data, profile);
    if (pct == null) return true;
    return pct <= policy.incomeCeil;
  }
  return true;
}

/**
 * 그 밖의 조건 축(match) — 예: { disease: ['rare'] }, { birth: ['second','third'] }.
 * 프로필 값이 비었거나 'all'이면 그 축은 통과, 배열이면 하나라도 들어 있으면 통과.
 */
export function passesMatch(policy: Policy, profile: Profile): boolean {
  const match = policy.match || {};
  const keys = Object.keys(match);
  if (!keys.length) return true;

  for (const key of keys) {
    const allowed = match[key] || [];
    if (!allowed.length) continue;
    const mine = profile[key];
    if (mine == null || mine === 'all' || (Array.isArray(mine) && mine.length === 0)) continue;
    const values = Array.isArray(mine) ? mine.map(String) : [String(mine)];
    if (!values.some((value) => allowed.includes(value))) return false;
  }
  return true;
}

export function passesQuery(policy: Policy, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return searchText(policy).includes(q);
}

export function passesConditions(data: AppData, policy: Policy, profile: Profile): boolean {
  return (
    passesStage(policy, profile.stage as string | undefined) &&
    passesAge(policy, typeof profile.age === 'number' ? profile.age : profile.age == null ? null : Number(profile.age)) &&
    passesRegistration(policy, profile.reg) &&
    passesIncome(data, policy, profile) &&
    passesMatch(policy, profile)
  );
}

/** 홈 목록 — 시기·조건·검색어를 모두 적용한 정책 배열 */
export function filterPolicies(data: AppData, profile: Profile, options: FilterOptions = {}): Policy[] {
  const stage = options.stage ?? (profile.stage as string | undefined);
  const query = options.query ?? '';
  return data.policies.filter((policy) => {
    if (!passesStage(policy, stage)) return false;
    if (!options.ignoreConditions && !passesConditions(data, policy, profile)) return false;
    if (!passesQuery(policy, query)) return false;
    return true;
  });
}

/** 조건 없이 전체(히어로 "전체 혜택" 표시용) */
export function allPolicies(data: AppData): Policy[] {
  return data.policies;
}

export function findPolicy(data: AppData, id: string): Policy | undefined {
  return data.policies.find((policy) => policy.id === id);
}
