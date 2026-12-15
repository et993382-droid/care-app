import { describe, expect, it } from 'vitest';
import { canonicalHash, canonicalize, contentHashOf } from '../packages/core/src/sync/hash';
import { loadApp, loadManifest } from './fixtures';

// 런타임(TS)과 내보내기 스크립트(ESM .mjs)가 같은 해시를 내는지 확인합니다.
// @ts-expect-error .mjs helper has no type declarations
import { canonicalHash as scriptHash, canonicalize as scriptCanonicalize } from '../scripts/lib/hash.mjs';

const samples: unknown[] = [
  null,
  true,
  false,
  0,
  -1,
  3.5,
  1e21,
  'hello',
  '한글 · 테스트',
  [],
  [1, 'a', null, [2, 3]],
  {},
  { b: 1, a: 2 },
  { a: { z: 1, y: [true, null, 'x'] }, b: 'text' },
  { 12: '숫자 키', arr: [{ q: 1 }, { q: 2 }] },
  { nested: { deep: { deeper: [1, 2, 3, { k: 'v' }] } } }
];

describe('해시 구현 일치 (런타임 ↔ 내보내기 스크립트)', () => {
  it('정규화 문자열이 같다', () => {
    for (const sample of samples) {
      expect(scriptCanonicalize(sample)).toBe(canonicalize(sample));
    }
  });

  it('해시가 같다', () => {
    for (const sample of samples) {
      expect(scriptHash(sample)).toBe(canonicalHash(sample));
    }
  });

  it('키 순서가 달라도 같은 해시', () => {
    expect(canonicalHash({ a: 1, b: 2 })).toBe(canonicalHash({ b: 2, a: 1 }));
    expect(canonicalHash({ a: 1, b: 2 })).not.toBe(canonicalHash({ a: 1, b: 3 }));
  });

  it('undefined 값은 해시에서 빠진다(JSON.stringify 와 같은 규칙)', () => {
    expect(canonicalHash({ a: 1, b: undefined })).toBe(canonicalHash({ a: 1 }));
    expect(canonicalHash([1, undefined, 3])).toBe(canonicalHash([1, null, 3]));
  });

  it('13개 앱 JSON 모두 스크립트 해시와 런타임 해시가 같다', () => {
    const manifest = loadManifest();
    for (const app of Object.keys(manifest.apps)) {
      const data = loadApp(app);
      expect(contentHashOf(data)).toBe(manifest.apps[app].hash);
      expect(scriptHash({
        schemaVersion: data.schemaVersion,
        version: data.version,
        policies: data.policies,
        checklists: data.checklists,
        profileFields: data.profileFields,
        moneyByPolicy: data.moneyByPolicy
      })).toBe(manifest.apps[app].hash);
    }
  });
});
