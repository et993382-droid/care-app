/**
 * 나라사랑케어 — 데이터 검증 (의존성 없음)
 * 실행: node tests/validate-data.mjs
 *
 * 검사 항목
 *  1) 메타데이터: 분기 표기, 검수 주기(3개월), 4구분·복무 형태·보훈 유형·지역·기한 정의
 *  2) 정책: 필수 필드, id 중복, 구분/분야/서류 유형, 표 구조, 공식 URL, 검수 분기 일치
 *  3) 체크리스트: 12개월 완비, id 중복, 구분별 최소 노출, 정책 참조 유효
 *  4) 분기 갱신: 분기 순서, current 1개, 정책 참조 유효
 *  5) 공개 저장소 안전성: 개인 식별 정보(이름·전화·메일·핸들) 미포함
 *  6) 정적 안전성: 외부 CDN·인라인 이벤트 핸들러 없음, 이스케이프 함수·430px 셸·44px 터치 타깃
 */
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const require = createRequire(import.meta.url);
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

const errors = [];
const warnings = [];
let checks = 0;

function fail(msg) {
  errors.push(msg);
}
function warn(msg) {
  warnings.push(msg);
}
function ok(cond, msg) {
  checks += 1;
  if (!cond) fail(msg);
  return !!cond;
}
function isNonEmptyString(v) {
  return typeof v === 'string' && v.trim().length > 0;
}
function isNumber(v) {
  return typeof v === 'number' && Number.isFinite(v);
}

// ── 데이터 로드 ─────────────────────────────────────────────
const { META } = require(join(ROOT, 'data/meta.js'));
const { POLICIES } = require(join(ROOT, 'data/policies.js'));
const { CHECKLISTS } = require(join(ROOT, 'data/checklists.js'));
const { QUARTERS } = require(join(ROOT, 'data/quarterly.js'));

const TYPE_IDS = new Set(META.types.map((t) => t.id));
const STAGE_IDS = new Set([...TYPE_IDS, 'all']);
const GROUPS = new Set(['soldier', 'veteran', 'merit']);
const TIMING_TYPES = new Set(['always', 'urgent', 'deadline', 'transition']);
const DOC_TYPES = new Set(['required', 'conditional', 'check']);
const CHECK_TYPES = new Set(['신청', '서류', '점검', '업데이트']);
const QUARTER_STATUS = new Set(['past', 'current', 'next']);
const ANCHORS = new Set(['enlist', 'discharge', 'sinceDischarge', 'age', 'none']);
const CATEGORY_IDS = new Set(META.categories.map((c) => c.id));

// ── 1) 메타데이터 ───────────────────────────────────────────
ok(!!META, 'META를 불러오지 못했습니다.');
ok(isNonEmptyString(META.appName), 'META.appName이 비어 있습니다.');
ok(/^\d{4} Q[1-4]$/.test(META.currentQuarter), `META.currentQuarter 형식 오류: ${META.currentQuarter}`);
ok(/^\d{4}-\d{2}-\d{2}$/.test(META.lastReviewedAt), `META.lastReviewedAt 형식 오류: ${META.lastReviewedAt}`);
ok(/^\d{4}-\d{2}-\d{2}$/.test(META.nextReviewAt), `META.nextReviewAt 형식 오류: ${META.nextReviewAt}`);
ok(META.reviewCycleMonths === 3, '검수 주기는 3개월이어야 합니다.');

// 다음 검수일 = 마지막 검수 + 3개월
{
  const last = new Date(META.lastReviewedAt + 'T00:00:00Z');
  const next = new Date(META.nextReviewAt + 'T00:00:00Z');
  const expected = new Date(last);
  expected.setUTCMonth(expected.getUTCMonth() + 3);
  ok(
    expected.getUTCFullYear() === next.getUTCFullYear() && expected.getUTCMonth() === next.getUTCMonth(),
    `다음 검수일이 마지막 검수 + 3개월이 아닙니다: ${META.lastReviewedAt} → ${META.nextReviewAt}`
  );
}

ok(Array.isArray(META.types) && META.types.length === 4, 'META.types는 네 구분이어야 합니다.');
META.types.forEach((t) => {
  ok(isNonEmptyString(t.id) && isNonEmptyString(t.label), `구분 정의 오류: ${t.id}`);
  ok(isNonEmptyString(t.sub) && isNonEmptyString(t.desc), `구분 설명 누락: ${t.id}`);
});
ok(TYPE_IDS.size === META.types.length, '구분 id가 중복됩니다.');
['enlist', 'serving', 'discharged', 'merit'].forEach((id) => ok(TYPE_IDS.has(id), `필수 구분 누락: ${id}`));

ok(Array.isArray(META.serviceTypes) && META.serviceTypes.length >= 3, 'serviceTypes가 부족합니다.');
const serviceIds = new Set();
META.serviceTypes.forEach((s) => {
  ok(!serviceIds.has(s.id), `복무 형태 id 중복: ${s.id}`);
  serviceIds.add(s.id);
  ok(isNumber(s.minYears) && s.minYears >= 0, `복무 형태 minYears 오류: ${s.id}`);
});

ok(Array.isArray(META.meritTypes) && META.meritTypes.length >= 3, 'meritTypes가 부족합니다.');
const meritIds = new Set();
META.meritTypes.forEach((m) => {
  ok(!meritIds.has(m.id), `보훈 유형 id 중복: ${m.id}`);
  meritIds.add(m.id);
  ok(isNonEmptyString(m.label) && isNonEmptyString(m.note), `보훈 유형 설명 누락: ${m.id}`);
});

ok(Array.isArray(META.serviceCorps) && META.serviceCorps.length >= 4, 'serviceCorps가 부족합니다.');
META.serviceCorps.forEach((c) => {
  ok(isNumber(c.months) && c.months >= 12 && c.months <= 24, `군종 복무개월 오류(${c.id}): ${c.months}`);
});

const regionIds = new Set();
META.regions.forEach((r) => {
  ok(!regionIds.has(r.id), `지역 id 중복: ${r.id}`);
  regionIds.add(r.id);
  ok(isNonEmptyString(r.label) && isNonEmptyString(r.office), `지역 안내 누락: ${r.id}`);
  ok(isNonEmptyString(r.hospital) && isNonEmptyString(r.center), `지역 의료·센터 안내 누락: ${r.id}`);
  ok(isNonEmptyString(r.note) && r.note.length >= 20, `지역 비고가 너무 짧습니다: ${r.id}`);
});
ok(META.regions.length >= 8, `지역은 8개 이상이어야 합니다(현재 ${META.regions.length}).`);

ok(Array.isArray(META.goldenTimes) && META.goldenTimes.length >= 8, 'goldenTimes가 부족합니다.');
const goldenIds = new Set();
META.goldenTimes.forEach((g) => {
  const at = `기한 ${g.id}`;
  ok(isNonEmptyString(g.id) && !goldenIds.has(g.id), `${at}: id 누락·중복`);
  goldenIds.add(g.id);
  ok(Array.isArray(g.types) && g.types.length > 0, `${at}: types 누락`);
  (g.types || []).forEach((t) => ok(TYPE_IDS.has(t), `${at}: 알 수 없는 구분(${t})`));
  ok(ANCHORS.has(g.anchor), `${at}: anchor 오류(${g.anchor})`);
  ok(isNonEmptyString(g.title) && isNonEmptyString(g.detail), `${at}: 문구 누락`);
  ok(Array.isArray(g.policyIds) && g.policyIds.length > 0, `${at}: 정책 연결 누락`);
  if (g.anchor === 'sinceDischarge') ok(isNumber(g.limit) && g.limit > 0, `${at}: limit 오류`);
  if (g.anchor === 'age') ok(isNumber(g.target) && g.target > 0, `${at}: target 오류`);
  if (g.minServiceYears != null) ok(isNumber(g.minServiceYears) && g.minServiceYears >= 5, `${at}: minServiceYears 오류`);
});
['enlist', 'serving', 'discharged', 'merit'].forEach((t) => {
  ok(
    META.goldenTimes.some((g) => (g.types || []).includes(t)),
    `${t} 구분에 기한(D-day) 안내가 없습니다.`
  );
});

ok(Array.isArray(META.categories) && META.categories.length >= 5, '분야(categories)가 부족합니다.');
META.categories.forEach((c) => ok(isNonEmptyString(c.id) && isNonEmptyString(c.label), `분야 정의 오류: ${c.id}`));

// ── 2) 정책 ────────────────────────────────────────────────
ok(POLICIES.length >= 16 && POLICIES.length <= 18, `정책 수는 16~18개여야 합니다(현재 ${POLICIES.length}).`);

const policyIds = new Set();
POLICIES.forEach((p) => policyIds.add(p.id));
ok(policyIds.size === POLICIES.length, '정책 id가 중복됩니다.');

POLICIES.forEach((p) => {
  const at = `정책 ${p.id}`;
  ok(isNonEmptyString(p.id), `${at}: id 누락`);
  ok(isNonEmptyString(p.name), `${at}: name 누락`);
  ok(GROUPS.has(p.group), `${at}: group 오류(${p.group})`);
  ok(Array.isArray(p.stages) && p.stages.length > 0, `${at}: stages 누락`);
  (p.stages || []).forEach((s) => ok(TYPE_IDS.has(s), `${at}: 알 수 없는 구분(${s})`));
  ok(Array.isArray(p.categories) && p.categories.length > 0, `${at}: categories 누락`);
  (p.categories || []).forEach((c) => ok(CATEGORY_IDS.has(c), `${at}: 알 수 없는 분야(${c})`));
  ok(isNonEmptyString(p.eligibility), `${at}: eligibility 누락`);
  ok(p.minServiceYears === null || (isNumber(p.minServiceYears) && p.minServiceYears >= 5), `${at}: minServiceYears 오류`);
  ok(p.pensionExcluded === undefined || typeof p.pensionExcluded === 'boolean', `${at}: pensionExcluded 오류`);
  ok(isNonEmptyString(p.timing), `${at}: timing 누락`);
  ok(TIMING_TYPES.has(p.timingType), `${at}: timingType 오류(${p.timingType})`);
  ok(isNonEmptyString(p.summary) && p.summary.length <= 90, `${at}: summary는 90자 이내여야 합니다.`);
  ok(isNonEmptyString(p.benefit) && p.benefit.length >= 80, `${at}: benefit 설명이 너무 짧습니다.`);
  ok(isNonEmptyString(p.caution) && p.caution.length >= 40, `${at}: caution이 너무 짧습니다.`);
  ok(isNonEmptyString(p.channel), `${at}: channel 누락`);
  ok(/^https:\/\//.test(p.officialUrl || ''), `${at}: officialUrl은 https여야 합니다(${p.officialUrl}).`);
  ok(isNonEmptyString(p.urlLabel), `${at}: urlLabel 누락`);
  ok(Array.isArray(p.docs) && p.docs.length >= 3, `${at}: 서류 목록이 부족합니다.`);
  (p.docs || []).forEach((d, i) => {
    ok(isNonEmptyString(d.label), `${at}: docs[${i}].label 누락`);
    ok(DOC_TYPES.has(d.type), `${at}: docs[${i}].type 오류(${d.type})`);
  });
  ok((p.docs || []).some((d) => d.type === 'required'), `${at}: 필수 서류가 하나도 없습니다.`);
  ok(Array.isArray(p.rules) && p.rules.length > 0, `${at}: rules 누락`);
  ok(Array.isArray(p.overlap) && p.overlap.length > 0, `${at}: overlap 누락`);
  ok(p.verifiedQuarter === META.currentQuarter, `${at}: verifiedQuarter(${p.verifiedQuarter})가 기준 분기와 다릅니다.`);

  ok(!!p.support && typeof p.support === 'object', `${at}: support 누락`);
  if (p.support) {
    ['monthly', 'months', 'once'].forEach((k) => {
      ok(p.support[k] === undefined || (isNumber(p.support[k]) && p.support[k] >= 0), `${at}: support.${k} 오류`);
    });
    ok(isNonEmptyString(p.support.label), `${at}: support.label 누락`);
    ok(
      (p.support.monthly || 0) > 0 || (p.support.once || 0) > 0 || isNonEmptyString(p.support.label),
      `${at}: support에 금액·기간이 없습니다.`
    );
  }

  if (p.table) {
    ok(isNonEmptyString(p.table.title), `${at}: table.title 누락`);
    ok(Array.isArray(p.table.head) && p.table.head.length >= 2, `${at}: table.head 오류`);
    ok(Array.isArray(p.table.rows) && p.table.rows.length > 0, `${at}: table.rows 오류`);
    (p.table.rows || []).forEach((row, i) => {
      ok(row.length === p.table.head.length, `${at}: table.rows[${i}] 열 수(${row.length})가 head(${p.table.head.length})와 다릅니다.`);
    });
  }
});

const nameSet = new Set();
POLICIES.forEach((p) => {
  ok(!nameSet.has(p.name), `정책 이름 중복: ${p.name}`);
  nameSet.add(p.name);
});

// 구분별 최소 구성
const countByType = (t) => POLICIES.filter((p) => (p.stages || []).includes(t)).length;
ok(countByType('enlist') >= 3, '입영예정 정책이 3개 미만입니다.');
ok(countByType('serving') >= 5, '현역 정책이 5개 미만입니다.');
ok(countByType('discharged') >= 6, '전역·제대군인 정책이 6개 미만입니다.');
ok(countByType('merit') >= 5, '국가보훈 정책이 5개 미만입니다.');
ok(POLICIES.filter((p) => p.group === 'soldier').length >= 6, '입영·복무 정책이 6개 미만입니다.');

// 기한·체크리스트·분기가 참조하는 정책이 실제로 존재하는지
META.goldenTimes.forEach((g) => (g.policyIds || []).forEach((id) => ok(policyIds.has(id), `기한이 없는 정책을 참조(${g.id} → ${id})`)));

// ── 3) 체크리스트 ──────────────────────────────────────────
const monthKeys = Object.keys(CHECKLISTS);
ok(monthKeys.length === 12, `체크리스트는 12개월이어야 합니다(현재 ${monthKeys.length}).`);
const checkIds = new Set();
for (let m = 1; m <= 12; m += 1) {
  const items = CHECKLISTS[m];
  ok(Array.isArray(items), `${m}월 체크리스트가 없습니다.`);
  if (!Array.isArray(items)) continue;
  ok(items.length >= 4, `${m}월 항목이 4개 미만입니다.`);
  items.forEach((it) => {
    const at = `${m}월 ${it.id}`;
    ok(isNonEmptyString(it.id), `${m}월: id 누락`);
    ok(!checkIds.has(it.id), `체크리스트 id 중복: ${it.id}`);
    checkIds.add(it.id);
    ok(isNonEmptyString(it.text), `${at}: text 누락`);
    ok(CHECK_TYPES.has(it.type), `${at}: type 오류(${it.type})`);
    ok(Array.isArray(it.stages) && it.stages.length > 0, `${at}: stages 누락`);
    (it.stages || []).forEach((s) => ok(STAGE_IDS.has(s), `${at}: 알 수 없는 구분(${s})`));
    ok(Array.isArray(it.policyIds), `${at}: policyIds 누락`);
    (it.policyIds || []).forEach((id) => ok(policyIds.has(id), `${at}: 없는 정책 참조(${id})`));
  });
  const visible = (t) => items.filter((it) => (it.stages || []).includes('all') || (it.stages || []).includes(t)).length;
  ['enlist', 'serving', 'discharged', 'merit'].forEach((t) => ok(visible(t) >= 1, `${m}월에 ${t} 구분 항목이 없습니다.`));
}

// ── 4) 분기 갱신 ───────────────────────────────────────────
ok(QUARTERS.length >= 4, `분기 기록이 4개 이상이어야 합니다(현재 ${QUARTERS.length}).`);
const quarterKeys = new Set();
const currents = [];
QUARTERS.forEach((q, i) => {
  const at = `분기 ${q.quarter}`;
  ok(/^\d{4} Q[1-4]$/.test(q.quarter || ''), `${at}: 분기 표기 오류`);
  ok(!quarterKeys.has(q.quarter), `분기 중복: ${q.quarter}`);
  quarterKeys.add(q.quarter);
  ok(QUARTER_STATUS.has(q.status), `${at}: status 오류(${q.status})`);
  if (q.status === 'current') currents.push(q);
  ok(isNonEmptyString(q.title), `${at}: title 누락`);
  ok(Array.isArray(q.updates) && q.updates.length >= 2, `${at}: updates 부족`);
  ok(Array.isArray(q.pushes) && q.pushes.length >= 1, `${at}: pushes 부족`);
  (q.updates || []).forEach((u, j) => {
    ok(isNonEmptyString(u.text), `${at}: updates[${j}].text 누락`);
    ok(Array.isArray(u.policyIds), `${at}: updates[${j}].policyIds 누락`);
    (u.policyIds || []).forEach((id) => ok(policyIds.has(id), `${at}: 없는 정책 참조(${id})`));
  });
  (q.pushes || []).forEach((pu, j) => {
    ok(isNonEmptyString(pu.target) && isNonEmptyString(pu.title) && isNonEmptyString(pu.body), `${at}: pushes[${j}] 문구 누락`);
  });
  if (i > 0) ok(QUARTERS[i - 1].quarter < q.quarter, `${at}: 분기 순서가 뒤섞였습니다.`);
});
ok(currents.length === 1, `status가 'current'인 분기는 정확히 1개여야 합니다(현재 ${currents.length}).`);
if (currents.length === 1) {
  ok(currents[0].quarter === META.currentQuarter, `현재 분기(${currents[0].quarter})와 META.currentQuarter(${META.currentQuarter})가 다릅니다.`);
  ok(isNonEmptyString(currents[0].reviewedAt), '현재 분기에 검수일이 없습니다.');
}

// ── 5) 개인 식별 정보 미포함 (공개 저장소) ─────────────────
const DATA_FILES = ['data/meta.js', 'data/policies.js', 'data/checklists.js', 'data/quarterly.js', 'src/app.js', 'index.html'];
const piiPatterns = [
  { re: /김은선/, label: '사용자 이름' },
  { re: /정준형|정현호|현호/, label: '가족 이름' },
  { re: /kimeunseon/i, label: '사용자 핸들' },
  { re: /et993382/i, label: '계정 식별자' },
  { re: /01[016789][-\s]?\d{3,4}[-\s]?\d{4}/, label: '휴대전화 번호' },
  { re: /[\w.+-]+@[\w-]+\.[\w.]+/, label: '이메일 주소' }
];
DATA_FILES.forEach((f) => {
  let text = '';
  try {
    text = readFileSync(join(ROOT, f), 'utf8');
  } catch (e) {
    fail(`${f}: 파일을 읽지 못했습니다.`);
    return;
  }
  piiPatterns.forEach((p) => {
    ok(!p.re.test(text), `${f}: ${p.label}로 보이는 문자열이 있습니다(공개 저장소에 올릴 수 없음).`);
  });
});

// ── 6) 정적 안전성 ─────────────────────────────────────────
const html = readFileSync(join(ROOT, 'index.html'), 'utf8');
const appJs = readFileSync(join(ROOT, 'src/app.js'), 'utf8');
const css = readFileSync(join(ROOT, 'src/styles.css'), 'utf8');

ok(!/cdn\.|unpkg\.com|cdnjs|tailwindcss\.com|fonts\.googleapis/.test(html), 'index.html에 외부 CDN 참조가 있습니다.');
ok(!/\son[a-z]+\s*=/.test(html.replace(/<script[\s\S]*?<\/script>/g, '')), 'index.html에 인라인 이벤트 핸들러가 있습니다.');
ok(/function esc\(/.test(appJs), 'app.js에 이스케이프 함수가 없습니다.');
ok((appJs.match(/innerHTML/g) || []).length > 0, 'app.js에 렌더 로직이 없습니다.');
ok(/--brand-700: #1d4ed8/.test(css), '블루 테마 토큰이 없습니다.');
ok(/max-width: 430px/.test(css), '430px 모바일 셸이 아닙니다.');
ok(/--tap: 44px/.test(css), '44px 터치 타깃 토큰이 없습니다.');
ok(/aria-modal="true"/.test(html), '시트에 aria-modal이 없습니다.');
ok(/class="skip-link"/.test(html), '건너뛰기 링크가 없습니다.');
ok(/localStorage/.test(appJs), 'localStorage 저장 로직이 없습니다.');
ok(/trapFocus/.test(appJs), '포커스 트랩이 없습니다.');
ok(/Escape/.test(appJs), 'Esc 닫기 처리가 없습니다.');

// 정책이 어느 기한·체크리스트·분기에서도 참조되지 않으면 알림(오류 아님)
const referenced = new Set();
META.goldenTimes.forEach((g) => (g.policyIds || []).forEach((id) => referenced.add(id)));
Object.values(CHECKLISTS).forEach((items) =>
  (items || []).forEach((it) => (it.policyIds || []).forEach((id) => referenced.add(id)))
);
QUARTERS.forEach((q) => (q.updates || []).forEach((u) => (u.policyIds || []).forEach((id) => referenced.add(id))));
POLICIES.forEach((p) => {
  if (!referenced.has(p.id)) warn(`${p.name}(${p.id})이 기한·체크리스트·분기 기록에서 참조되지 않습니다.`);
});

// ── 결과 ───────────────────────────────────────────────────
const docCount = POLICIES.reduce((n, p) => n + (p.docs || []).length, 0);
const checklistCount = Object.values(CHECKLISTS).reduce((n, items) => n + items.length, 0);

console.log('나라사랑케어 데이터 검증');
console.log(`  기준 분기 ${META.currentQuarter} · 검수 ${META.lastReviewedAt} · 다음 ${META.nextReviewAt}`);
console.log(
  `  정책 ${POLICIES.length}개 (입영예정 ${countByType('enlist')} · 현역 ${countByType('serving')} · 전역 ${countByType(
    'discharged'
  )} · 보훈 ${countByType('merit')})`
);
console.log(`  서류 항목 ${docCount}개 · 체크리스트 ${checklistCount}개 · 분기 기록 ${QUARTERS.length}개`);
console.log(`  검사 ${checks}건 · 경고 ${warnings.length}건 · 오류 ${errors.length}건`);

if (warnings.length) {
  console.log('\n경고');
  warnings.forEach((w) => console.log('  · ' + w));
}

if (errors.length) {
  console.log('\n오류');
  errors.forEach((e) => console.log('  ✗ ' + e));
  process.exit(1);
}

console.log('\n통과: 데이터 구조와 공개 안전성 검사를 모두 만족합니다.');
