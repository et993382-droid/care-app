import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { validateAppData } from '../packages/core/src/sync/validate';
import { contentHashOf } from '../packages/core/src/sync/hash';
import { SCHEMA_VERSION, type AppData } from '../packages/core/src/types';
import { APP_KEYS, REMOTE_DIR, SERIES_APPS, loadApp, loadBundled, loadManifest } from './fixtures';

describe('13개 JSON 무결성', () => {
  it('13개 파일과 manifest 가 모두 있다', () => {
    for (const app of APP_KEYS) {
      expect(existsSync(join(REMOTE_DIR, `${app}.json`)), `${app}.json`).toBe(true);
    }
    expect(existsSync(join(REMOTE_DIR, 'manifest.json'))).toBe(true);
  });

  it('전 앱이 스키마 검증을 통과한다 (오류 0건)', () => {
    for (const app of APP_KEYS) {
      const result = validateAppData(loadApp(app), app);
      expect(result.ok, `${app}: ${result.errors.slice(0, 3).join(' / ')}`).toBe(true);
      expect(result.errors).toEqual([]);
    }
  });

  it('정책 254건 · 체크리스트 636항목이 그대로 들어 있다', () => {
    let policies = 0;
    let items = 0;
    for (const app of APP_KEYS) {
      const data = loadApp(app);
      policies += data.policies.length;
      for (const month of Object.keys(data.checklists)) items += data.checklists[month].length;
      expect(data.counts?.policies).toBe(data.policies.length);
    }
    expect(policies).toBe(254);
    expect(items).toBe(636);
  });

  it('정책 id 와 체크 항목 id 가 앱 안에서 유일하다', () => {
    for (const app of APP_KEYS) {
      const data = loadApp(app);
      const ids = data.policies.map((policy) => policy.id);
      expect(new Set(ids).size, `${app} 정책 id 중복`).toBe(ids.length);
      const itemIds: string[] = [];
      for (const month of Object.keys(data.checklists)) {
        for (const item of data.checklists[month]) itemIds.push(item.id);
      }
      expect(new Set(itemIds).size, `${app} 체크 id 중복`).toBe(itemIds.length);
    }
  });

  it('모든 체크리스트 항목이 실제 정책을 가리킨다', () => {
    for (const app of APP_KEYS) {
      const data = loadApp(app);
      const ids = new Set(data.policies.map((policy) => policy.id));
      for (const month of Object.keys(data.checklists)) {
        for (const item of data.checklists[month]) {
          for (const id of item.policyIds) {
            expect(ids.has(id), `${app} ${month}월 ${item.id} → ${id}`).toBe(true);
          }
        }
      }
    }
  });

  it('manifest 의 해시·건수가 파일 내용과 일치한다', () => {
    const manifest = loadManifest();
    expect(manifest.schemaVersion).toBe(SCHEMA_VERSION);
    expect(Object.keys(manifest.apps).sort()).toEqual([...APP_KEYS].sort());
    expect(manifest.totals).toEqual({ apps: 13, policies: 254, checklistItems: 636 });
    for (const app of APP_KEYS) {
      const data = loadApp(app);
      const entry = manifest.apps[app];
      expect(entry.file).toBe(`${app}.json`);
      expect(entry.version).toBe(data.version);
      expect(entry.hash).toBe(data.hash);
      expect(entry.hash).toBe(contentHashOf(data));
      expect(entry.policies).toBe(data.policies.length);
    }
  });
});

describe('앱 메타 · 조건 필드', () => {
  it('앱마다 이름·슬러그·시기·조건 필드가 있다', () => {
    for (const app of APP_KEYS) {
      const data = loadApp(app);
      expect(data.appName.length).toBeGreaterThan(0);
      expect(data.slug).toMatch(/^neulpum-/);
      // 시리즈에 따라 2~5단계 (늘품새길은 2단계)
      expect(data.meta.stages.length).toBeGreaterThanOrEqual(2);
      expect(data.profileFields.length).toBeGreaterThan(0);
      expect(data.quarter).toBe('2026 Q4');
    }
  });

  it('선출시 3종은 정해진 이름·슬러그·패키지를 쓴다', () => {
    const expected = {
      bomul: { name: '늘품보물', slug: 'neulpum-bomul', pkg: 'com.neulpum.bomul' },
      aga: { name: '늘품아가', slug: 'neulpum-aga', pkg: 'com.neulpum.aga' },
      geongang: { name: '늘품건강', slug: 'neulpum-geongang', pkg: 'com.neulpum.geongang' }
    } as const;
    for (const app of SERIES_APPS) {
      const data = loadApp(app);
      expect(data.appName).toBe(expected[app].name);
      expect(data.slug).toBe(expected[app].slug);
      expect(data.package).toBe(expected[app].pkg);
    }
  });

  it('조건 필드의 선택지는 id·label 이 비지 않는다', () => {
    for (const app of APP_KEYS) {
      const data = loadApp(app);
      for (const field of data.profileFields) {
        expect(field.key.length).toBeGreaterThan(0);
        expect(field.label.length).toBeGreaterThan(0);
        if (field.kind !== 'number') {
          expect(Array.isArray(field.options), `${app}.${field.key}`).toBe(true);
          expect(field.options!.length).toBeGreaterThan(0);
          for (const option of field.options!) {
            expect(option.id.length).toBeGreaterThan(0);
            expect(option.label.length).toBeGreaterThan(0);
          }
        }
      }
    }
  });

  it('늘품보물·아가·건강은 히어로 합계 성격이 데이터와 맞다', () => {
    expect(loadApp('bomul').moneyKind).toBe('monthly');
    expect(loadApp('aga').moneyKind).toBe('monthly');
    expect(loadApp('geongang').moneyKind).toBe('limit');
    for (const app of SERIES_APPS) {
      const data = loadApp(app);
      expect(Object.keys(data.moneyByPolicy || {}).length).toBeGreaterThan(0);
    }
  });

  it('앱 번들 fallback.json 이 원격 JSON 과 같다', () => {
    for (const app of SERIES_APPS) {
      const bundled = loadBundled(app);
      const remote = loadApp(app);
      expect(bundled.hash).toBe(remote.hash);
      expect(bundled.policies.length).toBe(remote.policies.length);
      expect(bundled.checklists).toEqual(remote.checklists);
    }
  });
});

describe('검증기 자체', () => {
  it('guideUrl 은 선택 필드지만, 있으면 URL 이어야 한다', () => {
    const base = loadApp('bomul');
    const withGuide: AppData = {
      ...base,
      policies: base.policies.map((policy, index) => (index === 0 ? { ...policy, guideUrl: 'https://neulpum.tistory.com/1' } : policy))
    };
    const okResult = validateAppData({ ...withGuide, hash: contentHashOf(withGuide) }, 'bomul');
    expect(okResult.ok, okResult.errors.join(' / ')).toBe(true);

    const bad: AppData = {
      ...base,
      policies: base.policies.map((policy, index) => (index === 0 ? { ...policy, guideUrl: 'not-a-url' } : policy))
    };
    const badResult = validateAppData({ ...bad, hash: contentHashOf(bad) }, 'bomul');
    expect(badResult.ok).toBe(false);
    expect(badResult.errors.join(' ')).toContain('guideUrl');
  });

  it('앱 키가 다르거나 해시가 틀리면 거부한다', () => {
    const bomul = loadApp('bomul');
    const wrongApp = validateAppData(bomul, 'aga');
    expect(wrongApp.ok).toBe(false);
    expect(wrongApp.errors.join(' ')).toContain('app');
    const tampered = validateAppData({ ...bomul, hash: 'fnv1a32x2:0000000000000000:1' }, 'bomul');
    expect(tampered.ok).toBe(false);
    expect(tampered.errors.join(' ')).toContain('hash');
  });

  it('정책 필수 필드가 빠지면 거부한다', () => {
    const bomul = loadApp('bomul');
    const broken = {
      ...bomul,
      policies: bomul.policies.map((policy, index) =>
        index === 0 ? { ...policy, officialUrl: '' } : policy
      )
    };
    const result = validateAppData(broken, 'bomul');
    expect(result.ok).toBe(false);
    expect(result.errors.join(' ')).toContain('officialUrl');
  });
});

describe('내보내기 스크립트 재실행', () => {
  it('같은 원본에서 같은 해시가 나온다(스크립트-런타임 해시 일치)', () => {
    // manifest 는 스크립트가 계산한 해시를 담고 있고, 여기서는 런타임 구현으로 다시 계산합니다.
    const manifest = loadManifest();
    const scriptHashes = Object.values(manifest.apps).map((entry) => entry.hash);
    expect(new Set(scriptHashes).size).toBe(13); // 앱마다 다른 콘텐츠
    for (const app of APP_KEYS) {
      const raw = JSON.parse(readFileSync(join(REMOTE_DIR, `${app}.json`), 'utf8')) as AppData;
      expect(contentHashOf(raw)).toBe(manifest.apps[app].hash);
    }
  });
});
