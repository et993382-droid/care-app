/**
 * 정규화 JSON + 해시 (내보내기 스크립트용)
 *
 * 런타임(@neulpum/core `src/sync/hash.ts`)과 **같은 규칙**이어야 합니다.
 * 규칙을 바꾸면 양쪽을 함께 바꾸고 `tests/hash-parity.test.ts` 를 다시 돌리세요.
 *
 * - 객체 키는 재귀적으로 알파벳순 정렬, 배열 순서는 그대로, undefined 값은 버립니다.
 * - 숫자는 JSON.stringify 기본 표기를 씁니다.
 * - 해시는 FNV-1a 32bit 두 번(다른 offset basis)을 이어 붙인 16자 hex + 정규화 문자열 길이입니다.
 *   암호학적 서명이 아니라 "원격 JSON이 바뀌었는지" 판단하는 캐시 무효화용입니다.
 */

export function canonicalize(value) {
  if (value === null) return 'null';
  const type = typeof value;
  if (type === 'number') return Number.isFinite(value) ? JSON.stringify(value) : 'null';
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
    const keys = Object.keys(value).sort();
    const parts = [];
    for (const key of keys) {
      const out = canonicalize(value[key]);
      if (out === undefined) continue;
      parts.push(JSON.stringify(key) + ':' + out);
    }
    return '{' + parts.join(',') + '}';
  }
  return undefined;
}

function fnv1a32(input, seed) {
  let hash = seed >>> 0;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i) & 0xff;
    hash = Math.imul(hash, 0x01000193) >>> 0;
    hash ^= (input.charCodeAt(i) >>> 8) & 0xff;
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash >>> 0;
}

export function canonicalHash(value) {
  const text = canonicalize(value);
  if (text === undefined) throw new Error('canonicalHash: 값을 직렬화할 수 없습니다');
  const a = fnv1a32(text, 0x811c9dc5).toString(16).padStart(8, '0');
  const b = fnv1a32(text, 0x7fffffff).toString(16).padStart(8, '0');
  return `fnv1a32x2:${a}${b}:${text.length}`;
}
