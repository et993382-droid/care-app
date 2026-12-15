#!/usr/bin/env node
/**
 * 늘품 시리즈 13종 데이터 → remote-data/{app}.json + remote-data/manifest.json
 *
 * 사용법
 *   node scripts/export-json.mjs                 # 기본: ../care-app-neulpum 을 읽고 ./remote-data 에 씀
 *   node scripts/export-json.mjs --source <dir> --out <dir>
 *
 * 원본은 웹 버전(`work/care-app-neulpum/{app}/data/*.js`)의 UMD 데이터 파일입니다.
 * 이 스크립트는 그 파일을 Node에서 require로 읽어 앱 하나가 통째로 받는 JSON 하나로 묶습니다.
 *
 * 배포 위치 (GitHub Pages — et993382-droid/care-app 저장소)
 *   care-app 저장소 안에서는 native/ 아래에 이 모노레포가 있고, 원본 데이터는 저장소 루트의
 *   `{app}/data/*.js` 입니다. 그래서 `--source` 기본값은 `../care-app-neulpum` 이 있으면 그곳,
 *   없으면(저장소 안에서 실행) `..`(저장소 루트)로 잡습니다.
 *   `remote-data/` 를 저장소 루트의 `remote-data/` 로 복사해 push 하면 아래 주소로 바로 서빙됩니다.
 *     웹      https://et993382-droid.github.io/care-app/
 *     원격JSON https://et993382-droid.github.io/care-app/remote-data
 *   앱 기본 remoteDataUrl(apps/{app}/app.config.ts)도 같은 주소를 가리킵니다.
 * 해시(canonicalHash)는 앱 런타임(@neulpum/core의 sync/hash)과 같은 구현이어야 하므로
 * scripts/lib/hash.mjs 를 공유하고, 테스트(tests/hash-parity.test.ts)가 두 구현의 일치를 검사합니다.
 */
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { canonicalHash } from './lib/hash.mjs';

const require = createRequire(import.meta.url);
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..');

/** 13종 시리즈 순서 · 앱키 · 슬러그 · 패키지 */
export const APPS = [
  { key: 'bomul', slug: 'neulpum-bomul', pkg: 'com.neulpum.bomul', seriesNo: 1 },
  { key: 'aga', slug: 'neulpum-aga', pkg: 'com.neulpum.aga', seriesNo: 2 },
  { key: 'baeum', slug: 'neulpum-baeum', pkg: 'com.neulpum.baeum', seriesNo: 3 },
  { key: 'cheongchun', slug: 'neulpum-cheongchun', pkg: 'com.neulpum.cheongchun', seriesNo: 4 },
  { key: 'geongang', slug: 'neulpum-geongang', pkg: 'com.neulpum.geongang', seriesNo: 5 },
  { key: 'hyo', slug: 'neulpum-hyo', pkg: 'com.neulpum.hyo', seriesNo: 6 },
  { key: 'ilteo', slug: 'neulpum-ilteo', pkg: 'com.neulpum.ilteo', seriesNo: 7 },
  { key: 'nara', slug: 'neulpum-nara', pkg: 'com.neulpum.nara', seriesNo: 8 },
  { key: 'saegil', slug: 'neulpum-saegil', pkg: 'com.neulpum.saegil', seriesNo: 9 },
  { key: 'sajangnim', slug: 'neulpum-sajangnim', pkg: 'com.neulpum.sajangnim', seriesNo: 10 },
  { key: 'urijip', slug: 'neulpum-urijip', pkg: 'com.neulpum.urijip', seriesNo: 11 },
  { key: 'ai', slug: 'neulpum-ai', pkg: 'com.neulpum.ai', seriesNo: 12 },
  { key: 'donghaeng', slug: 'neulpum-donghaeng', pkg: 'com.neulpum.donghaeng', seriesNo: 13 }
];

const SCHEMA_VERSION = 1;

/** 원본 데이터 위치 — 저장소 밖(work/)에서도, care-app 저장소 안(native/)에서도 찾습니다. */
function defaultSource() {
  const sibling = resolve(ROOT, '..', 'care-app-neulpum');
  return existsSync(join(sibling, 'bomul', 'data')) ? sibling : resolve(ROOT, '..');
}

function parseArgs(argv) {
  const args = { source: defaultSource(), out: join(ROOT, 'remote-data') };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--source') args.source = resolve(argv[i + 1]);
    else if (argv[i] === '--out') args.out = resolve(argv[i + 1]);
  }
  return args;
}

/** UMD 데이터 파일을 Node require로 읽습니다(전역 window 없이 module.exports 사용). */
function loadData(sourceDir, app) {
  const base = join(sourceDir, app, 'data');
  const read = (file) => {
    const path = join(base, file);
    if (!existsSync(path)) return null;
    delete require.cache[require.resolve(path)];
    return require(path);
  };
  const meta = read('meta.js');
  const policies = read('policies.js');
  const checklists = read('checklists.js');
  const quarterly = read('quarterly.js');
  const guides = read('guides.js');
  if (!meta || !meta.META) throw new Error(`${app}: meta.js 에 META 가 없습니다`);
  if (!policies || !Array.isArray(policies.POLICIES)) throw new Error(`${app}: policies.js 에 POLICIES 배열이 없습니다`);
  if (!checklists || !checklists.CHECKLISTS) throw new Error(`${app}: checklists.js 에 CHECKLISTS 가 없습니다`);
  return {
    meta: meta.META,
    policies: policies.POLICIES,
    checklists: checklists.CHECKLISTS,
    quarters: (quarterly && quarterly.QUARTERS) || [],
    guides: (guides && (guides.GUIDES || guides.default)) || {}
  };
}

/** 소득 구간 id → 사람이 읽는 이름 (incomeLevels 가 없는 옛 앱 보정용) */
const INCOME_LABELS = {
  all: '전체 소득 구간',
  basic: '기초수급·차상위',
  none: '소득 무관',
  general: '일반 (소득 기준 있는 지원은 빠짐)',
  medical_aid: '의료급여 수급 (1·2종)',
  cha_sangwi: '차상위 본인부담경감 (중위 50%)',
  discount: '소득 기준 없음',
  over: '소득 기준 초과'
};

function incomeLabel(id) {
  if (INCOME_LABELS[id]) return INCOME_LABELS[id];
  const median = /^median(\d+)$/.exec(String(id));
  if (median) return `기준중위소득 ${median[1]}% 이하`;
  return String(id);
}

/** 앱마다 조금씩 다른 메타를 공통 조건 필드로 맞춥니다. */
function normalizeProfileFields(fields, meta, policies) {
  const incomeIds = new Set();
  policies.forEach((policy) => (policy.incomeTypes || []).forEach((id) => incomeIds.add(id)));

  return fields
    .map((field) => {
      if (field.kind === 'number') return field;
      let options = (field.options || []).filter((option) => option && option.id);
      if (field.key === 'income' && options.length === 0 && incomeIds.size) {
        options = [...incomeIds].filter((id) => id !== 'all').map((id) => ({ id, label: incomeLabel(id) }));
      }
      if (field.key === 'income' && !options.some((option) => option.id === 'all')) {
        options = [{ id: 'all', label: incomeLabel('all') }].concat(options);
      }
      if (field.key === 'stage' && options.length === 0) {
        options = [{ id: 'all', label: meta.stageAllLabel || '전체' }].concat(
          (meta.stages || []).map((stage) => ({ id: stage.id, label: stage.label }))
        );
      }
      return { ...field, options };
    })
    .filter((field) => field.kind === 'number' || (field.options && field.options.length > 0));
}

/**
 * 정책 한 건을 공통 모양으로 맞춥니다.
 * 옛 앱(늘폼일터·나라·새길 등)은 stages 대신 situations·track 을 쓰거나 stageLabel 이 없습니다.
 */
function normalizePolicy(policy, meta) {
  const stageIds = new Set((meta.stages || []).map((stage) => stage.id));
  const labelOf = (id) => {
    const hit = (meta.stages || []).find((stage) => stage.id === id);
    return hit ? hit.label : id;
  };

  let stages = Array.isArray(policy.stages) ? policy.stages.filter((id) => stageIds.has(id)) : [];
  if (!stages.length && Array.isArray(policy.situations)) {
    stages = policy.situations.filter((id) => stageIds.has(id));
  }
  if (!stages.length && typeof policy.track === 'string') {
    if (policy.track === 'both') stages = [...stageIds];
    else if (stageIds.has(policy.track)) stages = [policy.track];
  }

  const stageLabel =
    policy.stageLabel ||
    (stages.length ? stages.map(labelOf).join('·') : '') ||
    policy.targetLine ||
    '전체';

  return { ...policy, stages, stageLabel };
}

/** 체크리스트 항목은 policyIds 배열을 보장합니다(동행처럼 policyIds 가 없는 앱 보정). */
function normalizeChecklists(checklists) {
  const out = {};
  Object.keys(checklists).forEach((month) => {
    out[String(month)] = (checklists[month] || []).map((item) => ({
      ...item,
      policyIds: Array.isArray(item.policyIds) ? item.policyIds : item.policyId ? [item.policyId] : []
    }));
  });
  return out;
}

/** 로컬의 레거시 조건(나이·등록·지역)을 profileFields 서술자로 바꿉니다. */
function deriveProfileFields(meta) {
  if (Array.isArray(meta.profileFields) && meta.profileFields.length) {
    return meta.profileFields.map((field) => {
      if (field.key !== 'stage') return field;
      // 시기 필드는 stages 로 옵션을 채웁니다(원본 meta 에는 옵션이 비어 있음).
      return {
        ...field,
        defaultValue: field.defaultValue || 'all',
        options: [{ id: 'all', label: meta.stageAllLabel || '전체' }].concat(
          (meta.stages || []).map((s) => ({ id: s.id, label: s.label, sub: s.sub }))
        )
      };
    });
  }

  const fields = [];
  fields.push({
    key: 'age',
    kind: 'number',
    label: '아이 만 나이',
    unit: '세',
    min: 0,
    max: 19,
    inCondition: true,
    inSummary: true,
    hint: '만 나이는 생일이 지난 기준이에요.'
  });
  fields.push({
    key: 'reg',
    kind: 'segment',
    label: '장애 등록',
    defaultValue: 'all',
    inCondition: true,
    inSummary: true,
    options: [
      { id: 'all', label: '전체' },
      { id: 'registered', label: '등록 완료' },
      { id: 'unregistered', label: '미등록' }
    ]
  });
  fields.push({
    key: 'income',
    kind: 'select',
    label: '가구 소득',
    defaultValue: 'all',
    inSummary: true,
    options: (meta.incomeLevels || []).map((level) => ({ id: level.id, label: level.label, pct: level.pct }))
  });
  const regions = meta.regions || meta.welfareRegions;
  if (Array.isArray(regions) && regions.length) {
    fields.push({
      key: 'welfare',
      kind: 'select',
      label: '사는 곳 (시·군·구)',
      defaultValue: regions[0].id,
      inSummary: true,
      options: regions.map((r) => ({ id: r.id, label: r.label, short: r.short }))
    });
  }
  if (Array.isArray(meta.eduRegions) && meta.eduRegions.length) {
    fields.push({
      key: 'edu',
      kind: 'select',
      label: '관할 교육청',
      defaultValue: meta.eduRegions[0].id,
      inSummary: true,
      options: meta.eduRegions.map((r) => ({ id: r.id, label: r.label, short: r.short }))
    });
  }
  return fields;
}

/** 검색창 안내문 — 앱 성격에 맞는 예시 (메타에 searchPlaceholder 가 있으면 그 값) */
const SEARCH_HINTS = {
  bomul: '바우처, 보육료, 치료지원',
  aga: '부모급여, 산후조리, 어린이집',
  geongang: '산정특례, 재난적 의료비, 희귀질환'
};

/** 히어로 합계의 성격: 매달 들어오는 돈(monthly)인지, 한도(limit)인지. */
function moneyKindOf(meta) {
  if (meta.moneyKind === 'monthly' || meta.moneyKind === 'limit') return meta.moneyKind;
  const note = String(meta.heroNote || '');
  if (note.includes('한도')) return 'limit';
  return 'monthly';
}

function buildAppPayload(app, data, generatedAt) {
  const meta = data.meta;
  const normalizedPolicies = data.policies.map((policy) => normalizePolicy(policy, meta));
  const profileFields = normalizeProfileFields(deriveProfileFields(meta), meta, normalizedPolicies);
  const policies = normalizedPolicies.map((policy) => {
    const guideUrl = policy.guideUrl || (data.guides && data.guides[policy.id]) || undefined;
    return guideUrl ? { ...policy, guideUrl } : policy;
  });
  const checklists = normalizeChecklists(data.checklists);
  const checklistItems = Object.keys(checklists).reduce((sum, m) => sum + checklists[m].length, 0);

  return {
    schemaVersion: SCHEMA_VERSION,
    app: app.key,
    slug: app.slug,
    package: app.pkg,
    appName: meta.appName,
    wordmark: meta.wordmark,
    brand: meta.brand,
    seriesNo: meta.seriesNo || app.seriesNo,
    tagline: meta.tagline,
    description: meta.description,
    version: meta.dataVersion,
    quarter: meta.currentQuarter,
    quarterLabel: meta.currentQuarterLabel,
    reviewedAt: meta.lastReviewedAt,
    nextReviewAt: meta.nextReviewAt,
    reviewCycleMonths: meta.reviewCycleMonths,
    generatedAt,
    counts: { policies: policies.length, checklistItems, checklistMonths: Object.keys(checklists).length },
    moneyKind: moneyKindOf(meta),
    moneyByPolicy: meta.moneyByPolicy || meta.monthlyCashWon || {},
    hero: {
      note: meta.heroNote || '',
      emptyCondition: meta.heroEmptyCondition || '',
      emptyValue: meta.heroEmptyValue || '',
      emptyNote: meta.heroEmptyNote || '',
      ctaLabel: meta.ctaLabel || '',
      stageAllLabel: meta.stageAllLabel || '전체',
      searchPlaceholder: meta.searchPlaceholder || SEARCH_HINTS[app.key] || '혜택 이름, 지원금, 기관'
    },
    meta,
    profileFields,
    policies,
    checklists,
    quarters: data.quarters
  };
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const generatedAt = new Date().toISOString();
  mkdirSync(args.out, { recursive: true });

  const manifestApps = {};
  const summary = [];

  APPS.forEach((app) => {
    const data = loadData(args.source, app.key);
    const payload = buildAppPayload(app, data, generatedAt);
    const hash = canonicalHash({
      schemaVersion: payload.schemaVersion,
      version: payload.version,
      policies: payload.policies,
      checklists: payload.checklists,
      profileFields: payload.profileFields,
      moneyByPolicy: payload.moneyByPolicy
    });
    payload.hash = hash;
    const file = `${app.key}.json`;
    writeFileSync(join(args.out, file), JSON.stringify(payload, null, 2) + '\n', 'utf8');
    manifestApps[app.key] = {
      app: app.key,
      file,
      name: payload.appName,
      version: payload.version,
      hash,
      quarter: payload.quarter,
      reviewedAt: payload.reviewedAt,
      nextReviewAt: payload.nextReviewAt,
      policies: payload.counts.policies,
      checklistItems: payload.counts.checklistItems
    };
    summary.push(`${app.key.padEnd(11)} ${String(payload.counts.policies).padStart(3)}개 정책 · ${String(payload.counts.checklistItems).padStart(3)}개 체크 · ${payload.appName}`);
  });

  const manifest = {
    schemaVersion: SCHEMA_VERSION,
    generatedAt,
    apps: manifestApps,
    totals: {
      apps: APPS.length,
      policies: Object.values(manifestApps).reduce((s, a) => s + a.policies, 0),
      checklistItems: Object.values(manifestApps).reduce((s, a) => s + a.checklistItems, 0)
    }
  };
  writeFileSync(join(args.out, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');

  console.log(summary.join('\n'));
  console.log(`\n총 ${manifest.totals.apps}개 앱 · ${manifest.totals.policies}개 정책 · ${manifest.totals.checklistItems}개 체크리스트 항목`);
  console.log(`→ ${args.out}/manifest.json`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
