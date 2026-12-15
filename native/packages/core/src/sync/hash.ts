/**
 * 정규화 JSON + 해시 (런타임용)
 *
 * `scripts/lib/hash.mjs` 와 **같은 규칙**이어야 합니다. 두 구현의 일치는
 * `tests/hash-parity.test.ts` 가 확인합니다.
 * 암호학적 서명이 아니라 "원격 JSON이 바뀌었는지" 판단하는 캐시 무효화용입니다.
 */

type Json = null | boolean | number | string | Json[] | { [key: string]: Json | undefined };

export function canonicalize(value: unknown): string | undefined {
  if (value === null) return 'null';
  const type = typeof value;
  if (type === 'number') return Number.isFinite(value as number) ? JSON.stringify(value) : 'null';
  if (type === 'boolean') return value ? 'true' : 'false';
  if (type === 'string') return JSON.stringify(value);
  if (type === 'undefined' || type === 'function' || type === 'symbol') return undefined;
  if (Array.isArray(value)) {
    const parts = value.map((item) => {
      const out = canonicalize(item);
      return out === undefined ? 'null' : out;
    });
    return '[' + parts.join(',') + ']';
  }
  if (type === 'object') {
    const record = value as Record<string, unknown>;
    const keys = Object.keys(record).sort();
    const parts: string[] = [];
    for (const key of keys) {
      const out = canonicalize(record[key]);
      if (out === undefined) continue;
      parts.push(JSON.stringify(key) + ':' + out);
    }
    return '{' + parts.join(',') + '}';
  }
  return undefined;
}

function fnv1a32(input: string, seed: number): number {
  let hash = seed >>> 0;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i) & 0xff;
    hash = Math.imul(hash, 0x01000193) >>> 0;
    hash ^= (input.charCodeAt(i) >>> 8) & 0xff;
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash >>> 0;
}

export function canonicalHash(value: unknown): string {
  const text = canonicalize(value);
  if (text === undefined) throw new Error('canonicalHash: 값을 직렬화할 수 없습니다');
  const a = fnv1a32(text, 0x811c9dc5).toString(16).padStart(8, '0');
  const b = fnv1a32(text, 0x7fffffff).toString(16).padStart(8, '0');
  return `fnv1a32x2:${a}${b}:${text.length}`;
}

/** 내보내기 스크립트와 같은 대상 필드로 콘텐츠 해시를 계산합니다. */
export function contentHashOf(data: {
  schemaVersion: number;
  version: string;
  policies: unknown;
  checklists: unknown;
  profileFields: unknown;
  moneyByPolicy?: unknown;
}): string {
  return canonicalHash({
    schemaVersion: data.schemaVersion,
    version: data.version,
    policies: data.policies,
    checklists: data.checklists,
    profileFields: data.profileFields,
    moneyByPolicy: data.moneyByPolicy
  });
}

export type { Json };
