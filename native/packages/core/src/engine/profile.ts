import type { AppData, Policy, Profile, ProfileField, Region } from '../types';

/** 조건 시트 없이 쓰는 기본값 — 필드 정의의 defaultValue 를 그대로 씁니다. */
export function defaultProfile(data: AppData): Profile {
  const profile: Profile = {};
  data.profileFields.forEach((field) => {
    if (field.kind === 'multi') {
      profile[field.key] = Array.isArray(field.defaultValue) ? field.defaultValue : [];
      return;
    }
    profile[field.key] = field.kind === 'segment' ? (field.defaultValue ?? 'all') : (field.defaultValue ?? null);
  });
  if (!('stage' in profile)) profile.stage = 'all';
  return profile;
}

export function fieldOf(data: AppData, key: string): ProfileField | undefined {
  return data.profileFields.find((field) => field.key === key);
}

export function optionLabel(field: ProfileField | undefined, id: unknown): string {
  if (!field || !field.options) return String(id ?? '');
  const hit = field.options.find((option) => option.id === id);
  return hit ? hit.label : String(id ?? '');
}

export function optionShort(field: ProfileField | undefined, id: unknown): string {
  if (!field || !field.options) return String(id ?? '');
  const hit = field.options.find((option) => option.id === id);
  return hit?.short || hit?.label || String(id ?? '');
}

/** 기준중위소득 % — '전체'나 미설정이면 null */
export function incomePctOf(data: AppData, profile: Profile): number | null {
  const value = profile.income;
  if (value == null || value === 'all') return null;
  const levels = data.meta.incomeLevels || [];
  const hit = levels.find((level) => level.id === value);
  if (hit && (hit.pct == null || hit.pct === null)) return null;
  if (hit && typeof hit.pct === 'number') return hit.pct;
  const field = fieldOf(data, 'income');
  const option = field?.options?.find((o) => o.id === value);
  return typeof option?.pct === 'number' ? option.pct : null;
}

export function regionsFor(data: AppData, kind?: string): Region[] {
  if (kind === 'edu') return data.meta.eduRegions || [];
  return data.meta.regions || data.meta.welfareRegions || [];
}

/** 정책이 참조하는 지역 키(교육청 정책이면 edu, 나머지는 welfare/region) */
export function regionIdFor(data: AppData, policy: Policy, profile: Profile): string | undefined {
  if (policy.regionType === 'edu') {
    return (profile.edu as string) || (profile.region as string) || undefined;
  }
  return (profile.welfare as string) || (profile.region as string) || undefined;
}

export function regionLabelFor(data: AppData, policy: Policy, profile: Profile): string {
  const list = regionsFor(data, policy.regionType);
  const id = regionIdFor(data, policy, profile);
  const hit = list.find((region) => region.id === id);
  return hit?.short || hit?.label || '전국';
}

/** 지역별 보충 설명: 선택 지역 → default */
export function localTextFor(data: AppData, policy: Policy, profile: Profile): string {
  const overrides = policy.localOverrides || {};
  const key = regionIdFor(data, policy, profile);
  if (key && overrides[key]) return overrides[key];
  return overrides.default || '';
}

/** 상단 바 지역 버튼 문구: 동작구 · 관악구 · 전국 공통 */
export function regionShortText(data: AppData, profile: Profile): string {
  const welfareField = fieldOf(data, 'welfare') || fieldOf(data, 'region');
  const value = (profile.welfare as string) || (profile.region as string);
  if (welfareField && value) {
    const label = optionShort(welfareField, value);
    if (label && label !== value) return label;
  }
  const list = data.meta.regions || data.meta.welfareRegions || [];
  const hit = list.find((region) => region.id === value);
  return hit?.short || hit?.label || '전국 공통';
}

export function stageOfAge(age: number, data: AppData): string {
  const stages = data.meta.stages || [];
  for (const stage of stages) {
    if (typeof stage.min === 'number' && typeof stage.max === 'number' && age >= stage.min && age <= stage.max) {
      return stage.id;
    }
  }
  const last = stages[stages.length - 1];
  return last ? last.id : 'all';
}

export function stageLabel(data: AppData, id: string | undefined | null): string {
  if (!id || id === 'all') return data.meta.stageAllLabel || '전체';
  const hit = (data.meta.stages || []).find((stage) => stage.id === id);
  return hit ? hit.label : '전체';
}

/** 조건이 하나도 들어가지 않은 상태인지 — 히어로가 "조건 넣기"로 바뀝니다. */
export function isProfileEmpty(data: AppData, profile: Profile): boolean {
  if (profile.stage && profile.stage !== 'all') return false;
  const conditional = data.profileFields.filter((field) => field.inCondition);
  if (!conditional.length) return true;
  return conditional.every((field) => {
    const value = profile[field.key];
    if (value == null || value === '' || value === 'all') return true;
    if (Array.isArray(value) && value.length === 0) return true;
    return field.defaultValue != null && value === field.defaultValue;
  });
}

/** 히어로 조건 한 줄: "만 6세 · 등록 장애" / "출산·신생아 · 둘째 · 맞벌이" */
export function conditionText(data: AppData, profile: Profile): string {
  const parts: string[] = [];
  if (profile.stage && profile.stage !== 'all') parts.push(stageLabel(data, profile.stage as string));

  data.profileFields.forEach((field) => {
    if (!field.inCondition || field.key === 'stage') return;
    const value = profile[field.key];
    if (value == null || value === '' || value === 'all') return;
    if (field.kind === 'number') {
      parts.push(field.unit === '세' ? `만 ${value}세` : `${value}${field.unit || ''}`);
      return;
    }
    if (Array.isArray(value)) {
      const names = value.map((id) => optionShort(field, id)).filter(Boolean);
      if (names.length) parts.push(names.join('·'));
      return;
    }
    parts.push(optionShort(field, value));
  });
  return parts.join(' · ');
}

/** 안내 탭 '내 조건' 요약 — 지역까지 포함 */
export function profileSummaryText(data: AppData, profile: Profile): string {
  const parts: string[] = [];
  if (profile.stage && profile.stage !== 'all') parts.push(stageLabel(data, profile.stage as string));
  data.profileFields.forEach((field) => {
    if (!field.inSummary || field.key === 'stage') return;
    const value = profile[field.key];
    if (value == null || value === '' || value === 'all') return;
    if (field.kind === 'number') {
      parts.push(field.unit === '세' ? `만 ${value}세` : `${value}${field.unit || ''}`);
      return;
    }
    if (Array.isArray(value)) {
      const names = value.map((id) => optionShort(field, id)).filter(Boolean);
      if (names.length) parts.push(names.join('·'));
      return;
    }
    parts.push(optionShort(field, value));
  });
  if (!parts.length) return '아직 설정하지 않았어요.';
  return parts.join(' · ');
}
