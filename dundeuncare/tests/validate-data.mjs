#!/usr/bin/env node
/**
 * 든든케어 데이터 검증
 *   실행: node tests/validate-data.mjs   (또는 npm test)
 *
 * 검증 항목
 *  1) 메타(분기·검수일·단계·지역·전환 포인트·기준중위소득)
 *  2) 정책 필수 필드, ID 중복, 단계/소득/지역 키 정합성, URL 형식, 서류·표 구조
 *  3) 월별 체크리스트 12개월 무결성과 정책 ID 연결
 *  4) 분기 데이터(Q1~Q4, 현재 분기 1개)와 알림 문구
 *  5) 저장소 구성(index.html 스크립트 로딩, 안내 문서 존재)
 */
import { createRequire } from 'node:module';
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const { META } = require(path.join(ROOT, 'data/meta.js'));
const { POLICIES } = require(path.join(ROOT, 'data/policies.js'));
const { CHECKLISTS } = require(path.join(ROOT, 'data/checklists.js'));
const { QUARTERS } = require(path.join(ROOT, 'data/quarterly.js'));

let passed = 0;
const failures = [];
function ok(condition, message) {
  passed += 1;
  if (!condition) failures.push(message);
}
function eq(actual, expected, message) {
  ok(actual === expected, `${message} (기대: ${JSON.stringify(expected)}, 실제: ${JSON.stringify(actual)})`);
}
function nonEmpty(value, message, min = 1) {
  ok(typeof value === 'string' && value.trim().length >= min, `${message} (${min}자 이상 필요)`);
}
function isInt(value) {
  return typeof value === 'number' && Number.isInteger(value);
}

const STAGE_IDS = META.stages.map((s) => s.id);
const WELFARE_REGION_IDS = META.welfareRegions.map((r) => r.id);
const EDU_REGION_IDS = META.eduRegions.map((r) => r.id);
const INCOME_IDS = META.incomeLevels.map((i) => i.id);
const POLICY_IDS = new Set(POLICIES.map((p) => p.id));
const DOC_TYPES = ['required', 'conditional', 'check'];
const TIMING_TYPES = ['always', 'urgent', 'deadline', 'transition'];
const CHECK_TYPES = ['신청', '서류', '점검', '업데이트'];
const STATUSES = ['past', 'current', 'next'];

// ── 1) 메타 ────────────────────────────────────────────────
ok(/^\d{4} Q[1-4]$/.test(META.currentQuarter), `META.currentQuarter 형식: ${META.currentQuarter}`);
nonEmpty(META.currentQuarterLabel, 'META.currentQuarterLabel', 4);
nonEmpty(META.tagline, 'META.tagline', 8);
eq(META.reviewCycleMonths, 3, 'META.reviewCycleMonths는 3이어야 함');
const lastReviewed = new Date(META.lastReviewedAt);
const nextReview = new Date(META.nextReviewAt);
ok(!Number.isNaN(lastReviewed.getTime()), `META.lastReviewedAt 날짜 형식: ${META.lastReviewedAt}`);
ok(!Number.isNaN(nextReview.getTime()), `META.nextReviewAt 날짜 형식: ${META.nextReviewAt}`);
ok(nextReview > lastReviewed, 'META.nextReviewAt은 lastReviewedAt 이후여야 함');
const quarterYear = Number(META.currentQuarter.split(' ')[0]);
const quarterNo = Number(META.currentQuarter.split(' ')[1].replace('Q', ''));
const expectedGap = (nextReview.getFullYear() - lastReviewed.getFullYear()) * 12 + (nextReview.getMonth() - lastReviewed.getMonth());
eq(expectedGap, 3, '검수 주기가 3개월이어야 함');

eq(META.stages.length, 4, '단계는 4개여야 함');
META.stages.forEach((stage, idx) => {
  nonEmpty(stage.label, `stage[${idx}].label`);
  nonEmpty(stage.sub, `stage[${idx}].sub`, 3);
  ok(isInt(stage.min) && isInt(stage.max) && stage.min <= stage.max, `stage ${stage.id} 나이 범위`);
  if (idx > 0) eq(stage.min, META.stages[idx - 1].max + 1, `stage ${stage.id} 나이 범위가 이어져야 함`);
});

ok(META.ageTransitions.length >= 4, '전환 포인트는 4개 이상');
let prevAge = -1;
META.ageTransitions.forEach((t) => {
  ok(isInt(t.age) && t.age >= 0 && t.age <= 30, `전환 포인트 나이: ${t.age}`);
  ok(t.age > prevAge, '전환 포인트 나이는 오름차순이어야 함');
  prevAge = t.age;
  nonEmpty(t.title, `전환 포인트 ${t.age}세 title`, 5);
  nonEmpty(t.detail, `전환 포인트 ${t.age}세 detail`, 20);
  ok(Array.isArray(t.policyIds) && t.policyIds.length > 0, `전환 포인트 ${t.age}세 policyIds`);
  (t.policyIds || []).forEach((id) => ok(POLICY_IDS.has(id), `전환 포인트 ${t.age}세의 정책 ID 존재: ${id}`));
});

['seoul_dongjak', 'seoul_gwanak', 'seoul_seocho', 'gyeonggi_suwon', 'other'].forEach((id) =>
  ok(WELFARE_REGION_IDS.includes(id), `복지 지역에 ${id} 포함`)
);
['dongjak_gwanak', 'gangnam_seocho', 'suwon', 'other_edu'].forEach((id) =>
  ok(EDU_REGION_IDS.includes(id), `교육청 지역에 ${id} 포함`)
);
eq(new Set(WELFARE_REGION_IDS).size, WELFARE_REGION_IDS.length, '복지 지역 ID 중복 없음');
eq(new Set(EDU_REGION_IDS).size, EDU_REGION_IDS.length, '교육청 지역 ID 중복 없음');

ok(META.medianIncome2026 && META.medianIncome2026.year === quarterYear, '기준중위소득 연도가 현재 분기 연도와 같음');
Object.entries(META.medianIncome2026.households).forEach(([size, amount]) => {
  ok(Number(size) >= 1 && Number(size) <= 6, `기준중위소득 가구원 수: ${size}`);
  ok(isInt(amount) && amount > 1000000, `기준중위소득 금액: ${size}인 ${amount}`);
});
ok(Array.isArray(META.contacts) && META.contacts.length >= 4, '연락처 목록');
META.contacts.forEach((c, idx) => {
  nonEmpty(c.name, `contacts[${idx}].name`);
  ok(/^[0-9-]{3,}$/.test(c.phone), `contacts[${idx}].phone 형식: ${c.phone}`);
});

// ── 2) 정책 ────────────────────────────────────────────────
ok(POLICIES.length >= 18 && POLICIES.length <= 20, `정책 수는 18~20개 (실제 ${POLICIES.length})`);
eq(new Set(POLICIES.map((p) => p.id)).size, POLICIES.length, '정책 ID 중복 없음');
eq(new Set(POLICIES.map((p) => p.name)).size, POLICIES.length, '정책 이름 중복 없음');

POLICIES.forEach((p) => {
  const label = p.id || '(id 없음)';
  ok(/^[a-z][a-z0-9_]{2,40}$/.test(p.id || ''), `${label}: ID 형식`);
  nonEmpty(p.name, `${label}: name`, 3);
  nonEmpty(p.summary, `${label}: summary`, 15);
  nonEmpty(p.benefit, `${label}: benefit`, 15);
  nonEmpty(p.caution, `${label}: caution`, 10);
  nonEmpty(p.channel, `${label}: channel`, 3);
  nonEmpty(p.stageLabel, `${label}: stageLabel`, 3);
  nonEmpty(p.timing, `${label}: timing`, 2);
  nonEmpty(p.urlLabel, `${label}: urlLabel`, 3);
  nonEmpty(p.verifiedQuarter, `${label}: verifiedQuarter`, 6);
  eq(p.verifiedQuarter, META.currentQuarter, `${label}: verifiedQuarter가 현재 분기(${META.currentQuarter})와 같아야 함`);

  ok(TIMING_TYPES.includes(p.timingType), `${label}: timingType 값`);
  ok(Array.isArray(p.categories) && p.categories.length >= 1, `${label}: categories`);
  ok(Array.isArray(p.highlights) && p.highlights.length >= 1 && p.highlights.length <= 4, `${label}: highlights 1~4개`);

  ok(isInt(p.ageMin) && isInt(p.ageMax) && p.ageMin <= p.ageMax, `${label}: ageMin/ageMax`);
  ok(Array.isArray(p.stages) && p.stages.length >= 1, `${label}: stages`);
  (p.stages || []).forEach((s) => {
    ok(STAGE_IDS.includes(s), `${label}: 알 수 없는 단계 ${s}`);
    const stage = META.stages.find((st) => st.id === s);
    if (stage) ok(stage.max >= p.ageMin && stage.min <= p.ageMax, `${label}: ${s} 단계와 나이 범위가 겹쳐야 함`);
  });

  ok(Array.isArray(p.regTypes) && p.regTypes.length >= 1, `${label}: regTypes`);
  (p.regTypes || []).forEach((r) => ok(['registered', 'unregistered'].includes(r), `${label}: regType 값 ${r}`));
  ok(Array.isArray(p.incomeTypes) && p.incomeTypes.length >= 1, `${label}: incomeTypes`);
  (p.incomeTypes || []).forEach((i) => ok(INCOME_IDS.includes(i), `${label}: incomeType 값 ${i}`));

  ok(['welfare', 'edu', 'national'].includes(p.regionType), `${label}: regionType`);
  ok(p.localOverrides && typeof p.localOverrides === 'object', `${label}: localOverrides`);
  nonEmpty(p.localOverrides && p.localOverrides.default, `${label}: localOverrides.default`, 10);
  const allowedRegions = p.regionType === 'edu' ? EDU_REGION_IDS : WELFARE_REGION_IDS;
  Object.keys(p.localOverrides || {}).forEach((key) => {
    ok(key === 'default' || allowedRegions.includes(key), `${label}: 지역 키 정합성 (${key})`);
  });
  if (p.regionType === 'welfare') {
    ok(Object.keys(p.localOverrides).length >= 4, `${label}: 복지 정책은 지역별 안내 4개 이상`);
  }
  if (p.regionType === 'edu') {
    ok(Object.keys(p.localOverrides).length >= 4, `${label}: 교육 정책은 교육청별 안내 4개 이상`);
  }

  ok(Array.isArray(p.docs) && p.docs.length >= 3, `${label}: 준비 서류 3개 이상`);
  (p.docs || []).forEach((doc, idx) => {
    nonEmpty(doc.label, `${label}: docs[${idx}].label`, 2);
    ok(DOC_TYPES.includes(doc.type), `${label}: docs[${idx}].type 값 (${doc.type})`);
    if (doc.note != null) nonEmpty(doc.note, `${label}: docs[${idx}].note`);
  });

  let url = null;
  try {
    url = new URL(p.officialUrl);
  } catch (err) {
    /* 아래에서 실패 처리 */
  }
  ok(url && url.protocol === 'https:', `${label}: officialUrl은 https 형식 (${p.officialUrl})`);

  ok(Array.isArray(p.overlapTags) && p.overlapTags.length >= 1, `${label}: overlapTags`);
  ok(Array.isArray(p.ageRules) && p.ageRules.length >= 1, `${label}: ageRules`);

  if (p.table) {
    ok(Array.isArray(p.table.head) && p.table.head.length >= 2, `${label}: table.head`);
    nonEmpty(p.table.title, `${label}: table.title`);
    ok(Array.isArray(p.table.rows) && p.table.rows.length >= 2, `${label}: table.rows`);
    (p.table.rows || []).forEach((row, idx) => {
      eq(row.length, p.table.head.length, `${label}: table.rows[${idx}] 열 수`);
      row.forEach((cell, cIdx) => nonEmpty(cell, `${label}: table.rows[${idx}][${cIdx}]`));
    });
  }
});

// 지역 예시 보강 확인 (동작구·관악구가 실제로 여러 정책에 등장)
const dongjakCount = POLICIES.filter((p) => p.localOverrides && p.localOverrides.seoul_dongjak).length;
const gwanakCount = POLICIES.filter((p) => p.localOverrides && p.localOverrides.seoul_gwanak).length;
ok(dongjakCount >= 10, `동작구 지역 안내가 10개 이상 정책에 있어야 함 (실제 ${dongjakCount})`);
ok(gwanakCount >= 10, `관악구 지역 안내가 10개 이상 정책에 있어야 함 (실제 ${gwanakCount})`);

// ── 3) 월별 체크리스트 ─────────────────────────────────────
const monthKeys = Object.keys(CHECKLISTS).map(Number).sort((a, b) => a - b);
eq(monthKeys.length, 12, '체크리스트는 12개월');
for (let m = 1; m <= 12; m += 1) ok(monthKeys.includes(m), `체크리스트에 ${m}월 존재`);

const checkIds = new Set();
monthKeys.forEach((m) => {
  const items = CHECKLISTS[m];
  ok(Array.isArray(items) && items.length >= 2 && items.length <= 6, `${m}월 항목은 2~6개`);
  (items || []).forEach((item) => {
    ok(/^m\d{1,2}-\d+$/.test(item.id || ''), `${m}월 항목 ID 형식: ${item.id}`);
    ok(!checkIds.has(item.id), `체크 항목 ID 중복: ${item.id}`);
    checkIds.add(item.id);
    nonEmpty(item.text, `${m}월 항목 text`, 10);
    ok(CHECK_TYPES.includes(item.type), `${m}월 항목 type 값: ${item.type}`);
    ok(Array.isArray(item.policyIds), `${m}월 항목 policyIds 배열`);
    (item.policyIds || []).forEach((id) => ok(POLICY_IDS.has(id), `${m}월 항목의 정책 ID 존재: ${id}`));
  });
});

// ── 4) 분기 데이터 ─────────────────────────────────────────
ok(QUARTERS.length >= 4, '분기 데이터는 4개 이상');
eq(new Set(QUARTERS.map((q) => q.quarter)).size, QUARTERS.length, '분기 키 중복 없음');
QUARTERS.forEach((q) => {
  ok(/^\d{4} Q[1-4]$/.test(q.quarter), `분기 키 형식: ${q.quarter}`);
  nonEmpty(q.label, `${q.quarter}: label`, 4);
  nonEmpty(q.title, `${q.quarter}: title`, 8);
  ok(STATUSES.includes(q.status), `${q.quarter}: status 값 (${q.status})`);
  if (q.status !== 'next') ok(!Number.isNaN(new Date(q.reviewedAt).getTime()), `${q.quarter}: reviewedAt`);
  ok(Array.isArray(q.updates) && q.updates.length >= 1, `${q.quarter}: updates`);
  (q.updates || []).forEach((u, idx) => {
    nonEmpty(u.text, `${q.quarter}: updates[${idx}].text`, 10);
    ok(Array.isArray(u.policyIds), `${q.quarter}: updates[${idx}].policyIds`);
    (u.policyIds || []).forEach((id) => ok(POLICY_IDS.has(id), `${q.quarter}: 정책 ID 존재 ${id}`));
  });
  ok(Array.isArray(q.pushes) && q.pushes.length >= 1, `${q.quarter}: pushes`);
  (q.pushes || []).forEach((push, idx) => {
    nonEmpty(push.target, `${q.quarter}: pushes[${idx}].target`, 2);
    nonEmpty(push.title, `${q.quarter}: pushes[${idx}].title`, 6);
    nonEmpty(push.body, `${q.quarter}: pushes[${idx}].body`, 15);
  });
});

const currentQuarters = QUARTERS.filter((q) => q.status === 'current');
eq(currentQuarters.length, 1, '현재 분기는 정확히 1개');
if (currentQuarters.length === 1) eq(currentQuarters[0].quarter, META.currentQuarter, '현재 분기와 META.currentQuarter 일치');
for (let q = 1; q <= 4; q += 1) {
  ok(QUARTERS.some((entry) => entry.quarter === `${quarterYear} Q${q}`), `${quarterYear} Q${q} 데이터 존재`);
}
ok(quarterNo >= 1 && quarterNo <= 4, '현재 분기 번호');

// ── 5) 저장소 구성 ─────────────────────────────────────────
const requiredFiles = [
  'index.html',
  'src/app.js',
  'src/styles.css',
  'data/meta.js',
  'data/policies.js',
  'data/checklists.js',
  'data/quarterly.js',
  'tests/validate-data.mjs',
  'README.md',
  'QUARTERLY_UPDATE_GUIDE.md',
  'docs/SOURCES.md'
];
requiredFiles.forEach((file) => ok(existsSync(path.join(ROOT, file)), `파일 존재: ${file}`));

if (existsSync(path.join(ROOT, 'index.html'))) {
  const html = readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  ['data/meta.js', 'data/policies.js', 'data/checklists.js', 'data/quarterly.js', 'src/app.js', 'src/styles.css'].forEach(
    (asset) => ok(html.includes(asset), `index.html이 ${asset}을 불러옴`)
  );
  ok(html.includes('lang="ko"'), 'index.html 언어 설정');
  ok(html.includes('role="tablist"'), 'index.html 탭 접근성');
  ok(html.includes('aria-modal="true"'), 'index.html 모달 접근성');
}

if (existsSync(path.join(ROOT, 'src/app.js'))) {
  const app = readFileSync(path.join(ROOT, 'src/app.js'), 'utf8');
  ok(app.includes('function esc('), 'app.js: HTML 이스케이프 함수');
  ok(app.includes('localStorage'), 'app.js: localStorage 저장');
  ok(app.includes('aria-pressed'), 'app.js: 토글 접근성');
  ok(app.includes('data-action="detail"'), 'app.js: 상세 이동 액션');
  ok(app.includes('function esc(') && app.split('esc(').length > 60, 'app.js: 데이터 출력에 이스케이프 사용');
}

['meta', 'policies', 'checklists', 'quarterly'].forEach((name) => {
  const file = path.join(ROOT, `data/${name}.js`);
  if (!existsSync(file)) return;
  const body = readFileSync(file, 'utf8');
  ok(!/TODO|FIXME|lorem ipsum|placeholder/i.test(body), `data/${name}.js: 임시 문구 없음`);
});

// ── 결과 ────────────────────────────────────────────────────
if (failures.length) {
  console.error(`\n❌ 든든케어 데이터 검증 실패 — ${failures.length}건 (통과 ${passed}건)\n`);
  failures.forEach((msg, idx) => console.error(`  ${idx + 1}. ${msg}`));
  process.exit(1);
} else {
  console.log(`\n✅ 든든케어 데이터 검증 통과 — ${passed}개 항목 확인`);
  console.log(`   정책 ${POLICIES.length}개 · 체크 항목 ${checkIds.size}개 · 분기 ${QUARTERS.length}개 · 기준 분기 ${META.currentQuarter}`);
}
