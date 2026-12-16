#!/usr/bin/env node
// 늘품 13개 앱의 data/*.js 를 Node require 로 읽어 JSON 하나로 덤프합니다.
// 사용: node qa/tools/dump_data.mjs > /workspace/tmpdir/alldata.json
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const APPS = ['bomul', 'aga', 'baeum', 'cheongchun', 'geongang', 'hyo', 'ilteo',
  'nara', 'saegil', 'sajangnim', 'urijip', 'ai', 'donghaeng'];

const out = {};
for (const app of APPS) {
  const meta = require(`${ROOT}/${app}/data/meta.js`);
  const policies = require(`${ROOT}/${app}/data/policies.js`);
  const checklists = require(`${ROOT}/${app}/data/checklists.js`);
  out[app] = { META: meta.META, POLICIES: policies.POLICIES, CHECKLISTS: checklists.CHECKLISTS };
}
const json = JSON.stringify(out);
if (process.argv.includes('--out')) {
  writeFileSync(process.argv[process.argv.indexOf('--out') + 1], json);
} else {
  process.stdout.write(json);
}
