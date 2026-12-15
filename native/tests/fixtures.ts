import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { AppData, Manifest } from '../packages/core/src/types';

export const ROOT = join(__dirname, '..');
export const REMOTE_DIR = join(ROOT, 'remote-data');

export const APP_KEYS = [
  'bomul',
  'aga',
  'baeum',
  'cheongchun',
  'geongang',
  'hyo',
  'ilteo',
  'nara',
  'saegil',
  'sajangnim',
  'urijip',
  'ai',
  'donghaeng'
] as const;

export const SERIES_APPS = ['bomul', 'aga', 'geongang'] as const;

export function readJson<T>(path: string): T {
  return JSON.parse(readFileSync(path, 'utf8')) as T;
}

export function loadApp(app: string): AppData {
  return readJson<AppData>(join(REMOTE_DIR, `${app}.json`));
}

export function loadManifest(): Manifest {
  return readJson<Manifest>(join(REMOTE_DIR, 'manifest.json'));
}

export function loadBundled(app: string): AppData {
  return readJson<AppData>(join(ROOT, 'apps', app, 'assets', 'fallback.json'));
}
