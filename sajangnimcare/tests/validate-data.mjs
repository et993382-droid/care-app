/**
 * 사장님케어 — 데이터 검증 (의존성 없음)
 * 실행: node tests/validate-data.mjs
 *
 * 검사 항목
 *  1) 메타데이터: 분기 표기, 검수 주기(3개월), 단계·업력·매출·지역·분야 정의, 기한·세무 일정
 *  2) 정책: 필수 필드, id 중복, 단계/서류 유형, 표 구조, 공식 URL, 검수 분기 일치, 지역 안내
 *  3) 체크리스트: 12개월 완비, id 중복, 단계별 노출, 정책 참조 유효
 *  4) 분기 갱신: 분기 순서, current 1개, 정책 참조 유효
 *  5) 공개 저장소 안전성: 개인 식별 정보(이름·전화·메일·계정) 미포함
 *  6) 정적 안전성: 외부 CDN·인라인 이벤트 핸들러 없음, file:// 동작(모듈 아님), 이스케이프 함수 존재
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

const STAGE_IDS = ['pre', 'run', 'crisis', 'close'];
const STAGE_SET = new Set(STAGE_IDS);
const TIMING_TYPES = new Set(['always', 'urgent', 'deadline', 'transition']);
const DOC_TYPES = new Set(['required', 'conditional', 'check']);
const CHECK_TYPES = new Set(['신청', '서류', '점검', '업데이트']);
const QUARTER_STATUS = new Set(['past', 'current', 'next']);
const DEADLINE_KINDS = new Set(['date', 'annual', 'watch']);
const SUPPORT_KINDS = new Set(['loan', 'once', 'monthly', 'choice', 'service', 'deduction', 'relief']);
const REGION_GROUPS = new Set(['seoul', 'gyeonggi', 'noncap']);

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

ok(Array.isArray(META.stages) && META.stages.length === 4, 'META.stages는 네 단계여야 합니다.');
ok(
  META.stages.map((s) => s.id).join(',') === STAGE_IDS.join(','),
  `단계 id 순서가 pre·run·crisis·close가 아닙니다: ${META.stages.map((s) => s.id).join(',')}`
);
META.stages.forEach((s) => {
  ok(isNonEmptyString(s.label) && isNonEmptyString(s.sub) && isNonEmptyString(s.desc), `단계 문구 누락: ${s.id}`);
});

ok(Array.isArray(META.tenureBands) && META.tenureBands.length >= 4, 'tenureBands가 부족합니다.');
META.tenureBands.forEach((b) => {
  ok(isNumber(b.minYears) && isNumber(b.maxYears) && b.minYears < b.maxYears, `업력 구간 오류: ${b.id}`);
});

ok(Array.isArray(META.revenueBands) && META.revenueBands.length >= 4, 'revenueBands가 부족합니다.');
META.revenueBands.forEach((b) => {
  ok(b.max === null || (isNumber(b.max) && b.max > 0), `매출 구간 max 오류: ${b.id}`);
});

const revenueIds = new Set(META.revenueBands.map((b) => b.id));
const tenureIds = new Set(META.tenureBands.map((b) => b.id));
const employeesIds = new Set(META.employeesOptions.map((o) => o.id));
ok(employeesIds.has('solo') && employeesIds.has('with'), '근로자 옵션은 solo·with가 필요합니다.');

// 지역
const regionIds = new Set();
META.regions.forEach((r) => {
  ok(!regionIds.has(r.id), `지역 id 중복: ${r.id}`);
  regionIds.add(r.id);
  ok(REGION_GROUPS.has(r.group), `지역 group 오류(${r.id}): ${r.group}`);
});
ok(META.regions.length === 17, `시·도는 17개여야 합니다(현재 ${META.regions.length}).`);
ok(META.regions.filter((r) => r.group === 'seoul').length === 1, '서울 그룹은 1개여야 합니다.');
ok(META.regionGroups.length === 3, '지역 그룹은 서울·경기인천·비수도권 3개여야 합니다.');

// 분야 필터
ok(Array.isArray(META.categoryFilters) && META.categoryFilters.length >= 4, 'categoryFilters가 부족합니다.');
const filterIds = new Set();
META.categoryFilters.forEach((f) => {
  ok(!filterIds.has(f.id), `분야 필터 id 중복: ${f.id}`);
  filterIds.add(f.id);
  ok(Array.isArray(f.match), `분야 필터 match 누락: ${f.id}`);
});

// 정책 id 집합 (기한·체크리스트 참조 검사용)
const policyIds = new Set();
POLICIES.forEach((p) => policyIds.add(p.id));
ok(policyIds.size === POLICIES.length, '정책 id가 중복됩니다.');

// 기한
ok(Array.isArray(META.deadlines) && META.deadlines.length >= 5, 'META.deadlines가 부족합니다.');
META.deadlines.forEach((d) => {
  ok(DEADLINE_KINDS.has(d.kind), `기한 kind 오류(${d.id}): ${d.kind}`);
  ok(Array.isArray(d.stages) && d.stages.length > 0, `기한 단계 누락(${d.id})`);
  (d.stages || []).forEach((s) => ok(STAGE_SET.has(s), `기한 단계 오류(${d.id}): ${s}`));
  if (d.kind === 'date') ok(/^\d{4}-\d{2}-\d{2}$/.test(d.date || ''), `기한 날짜 형식 오류(${d.id}): ${d.date}`);
  if (d.kind === 'annual') {
    ok(isNumber(d.month) && d.month >= 1 && d.month <= 12, `기한 월 오류(${d.id})`);
    ok(isNumber(d.day) && d.day >= 1 && d.day <= 31, `기한 일 오류(${d.id})`);
  }
  ok(isNonEmptyString(d.title) && isNonEmptyString(d.detail), `기한 문구 누락(${d.id})`);
  ok(Array.isArray(d.policyIds) && d.policyIds.length > 0, `기한 정책 연결 누락(${d.id})`);
  (d.policyIds || []).forEach((id) => ok(policyIds.has(id), `기한이 없는 정책을 참조(${d.id} → ${id})`));
});
STAGE_IDS.forEach((s) => {
  ok(
    META.deadlines.some((d) => d.stages.indexOf(s) !== -1),
    `${s} 단계에 해당하는 기한이 없습니다.`
  );
});

// 세무 일정
ok(Array.isArray(META.taxCalendar) && META.taxCalendar.length >= 6, 'taxCalendar가 부족합니다.');
META.taxCalendar.forEach((t) => {
  ok(isNumber(t.month) && t.month >= 1 && t.month <= 12, `세무 월 오류(${t.id})`);
  ok(isNumber(t.day) && t.day >= 1 && t.day <= 31, `세무 일 오류(${t.id})`);
  ok(isNonEmptyString(t.label) && isNonEmptyString(t.detail), `세무 문구 누락(${t.id})`);
  ok(Array.isArray(t.stages) && t.stages.length > 0, `세무 단계 누락(${t.id})`);
  (t.stages || []).forEach((s) => ok(STAGE_SET.has(s), `세무 단계 오류(${t.id}): ${s}`));
  (t.policyIds || []).forEach((id) => ok(policyIds.has(id), `세무 일정이 없는 정책을 참조(${t.id} → ${id})`));
});
// 1·7월 부가세, 5월 종소세·장려금은 반드시 있어야 함
[1, 5, 7].forEach((m) => {
  ok(
    META.taxCalendar.some((t) => t.month === m),
    `${m}월 세무 일정이 없습니다(부가세·종합소득세·장려금).`
  );
});

ok(Array.isArray(META.contacts) && META.contacts.length >= 5, 'contacts가 부족합니다.');
META.contacts.forEach((c) => {
  ok(isNonEmptyString(c.name) && /^[\d-]+$/.test(c.phone || ''), `연락처 형식 오류: ${c.name}`);
});

// ── 2) 정책 ────────────────────────────────────────────────
ok(POLICIES.length >= 16 && POLICIES.length <= 18, `정책 수는 16~18개여야 합니다(현재 ${POLICIES.length}).`);

POLICIES.forEach((p) => {
  const at = `정책 ${p.id}`;
  ok(isNonEmptyString(p.id), `${at}: id 누락`);
  ok(isNonEmptyString(p.name), `${at}: name 누락`);
  ok(Array.isArray(p.stages) && p.stages.length > 0, `${at}: stages 누락`);
  (p.stages || []).forEach((s) => ok(STAGE_SET.has(s), `${at}: 알 수 없는 단계(${s})`));
  ok(Array.isArray(p.categories) && p.categories.length > 0, `${at}: categories 누락`);
  ok(isNonEmptyString(p.eligibility), `${at}: eligibility 누락`);
  ok(p.tenureMin === null || isNumber(p.tenureMin), `${at}: tenureMin 오류`);
  ok(p.tenureMax === null || (isNumber(p.tenureMax) && p.tenureMax > 0), `${at}: tenureMax 오류`);
  ok(p.revenueMax === null || (isNumber(p.revenueMax) && p.revenueMax > 0), `${at}: revenueMax 오류`);
  ok(p.employees === 'any' || p.employees === 'solo' || p.employees === 'with', `${at}: employees 오류(${p.employees})`);
  ok(isNonEmptyString(p.timing), `${at}: timing 누락`);
  ok(TIMING_TYPES.has(p.timingType), `${at}: timingType 오류(${p.timingType})`);
  ok(isNonEmptyString(p.summary) && p.summary.length <= 80, `${at}: summary는 80자 이내여야 합니다.`);
  ok(isNonEmptyString(p.benefit) && p.benefit.length >= 80, `${at}: benefit 설명이 너무 짧습니다.`);
  ok(isNonEmptyString(p.caution) && p.caution.length >= 30, `${at}: caution이 너무 짧습니다.`);
  ok(isNonEmptyString(p.channel), `${at}: channel 누락`);
  ok(/^https:\/\//.test(p.officialUrl || ''), `${at}: officialUrl은 https여야 합니다(${p.officialUrl}).`);
  ok(isNonEmptyString(p.urlLabel), `${at}: urlLabel 누락`);
  ok(Array.isArray(p.docs) && p.docs.length >= 2, `${at}: 서류 목록이 부족합니다.`);
  (p.docs || []).forEach((d, i) => {
    ok(isNonEmptyString(d.label), `${at}: docs[${i}].label 누락`);
    ok(DOC_TYPES.has(d.type), `${at}: docs[${i}].type 오류(${d.type})`);
  });
  ok(Array.isArray(p.rules) && p.rules.length > 0, `${at}: rules 누락`);
  ok(Array.isArray(p.overlap) && p.overlap.length > 0, `${at}: overlap 누락`);
  ok(p.verifiedQuarter === META.currentQuarter, `${at}: verifiedQuarter(${p.verifiedQuarter})가 기준 분기와 다릅니다.`);
  ok(Array.isArray(p.highlights) && p.highlights.length >= 1, `${at}: highlights 누락`);

  // 지역 안내 3갈래
  ok(!!p.regionNotes && typeof p.regionNotes === 'object', `${at}: regionNotes 누락`);
  if (p.regionNotes) {
    REGION_GROUPS.forEach((g) => {
      ok(isNonEmptyString(p.regionNotes[g]) && p.regionNotes[g].length >= 10, `${at}: regionNotes.${g} 누락`);
    });
  }

  ok(!!p.support && typeof p.support === 'object', `${at}: support 누락`);
  if (p.support) {
    ok(SUPPORT_KINDS.has(p.support.kind), `${at}: support.kind 오류(${p.support.kind})`);
    ['monthly', 'months', 'once', 'limit'].forEach((k) => {
      ok(p.support[k] === undefined || (isNumber(p.support[k]) && p.support[k] >= 0), `${at}: support.${k} 오류`);
    });
    ok(
      (isNumber(p.support.once) && p.support.once > 0) ||
        (isNumber(p.support.monthly) && p.support.monthly > 0) ||
        (isNumber(p.support.limit) && p.support.limit > 0),
      `${at}: support에 금액이 없습니다.`
    );
    if (p.support.kind === 'loan') {
      ok(isNumber(p.support.limit) && p.support.limit > 0, `${at}: 대출 한도(limit)가 없습니다.`);
    }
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

// 정책 이름 중복
const nameSet = new Set();
POLICIES.forEach((p) => {
  ok(!nameSet.has(p.name), `정책 이름 중복: ${p.name}`);
  nameSet.add(p.name);
});

// 단계별 최소 구성
const byStage = {};
STAGE_IDS.forEach((s) => {
  byStage[s] = POLICIES.filter((p) => p.stages.indexOf(s) !== -1).length;
  ok(byStage[s] >= 2, `${s} 단계 정책이 2개 미만입니다(현재 ${byStage[s]}).`);
});
ok(byStage.run >= 8, `영업중 단계 정책이 8개 미만입니다(현재 ${byStage.run}).`);
ok(byStage.close >= 3, `폐업·재기 단계 정책이 3개 미만입니다(현재 ${byStage.close}).`);

// 금액·기한 문구에 쓰는 숫자가 실제로 있는지(대표 정책 스팟 체크)
{
  const voucher = POLICIES.find((p) => p.id === 'voucher');
  ok(!!voucher && voucher.support.once === 250000, '경영안정 바우처 금액이 25만 원이 아닙니다.');
  ok(!!voucher && voucher.revenueMax === 104000000, '바우처 매출 상한(1억 400만 원)이 다릅니다.');
  const oneshot = POLICIES.find((p) => p.id === 'oneshot_close');
  ok(!!oneshot && oneshot.support.once === 6000000, '점포철거비 최대 한도가 600만 원이 아닙니다.');
  const refinance = POLICIES.find((p) => p.id === 'refinance');
  ok(!!refinance && refinance.support.rate === 4.5, '대환대출 금리가 4.5%가 아닙니다.');
  const general = POLICIES.find((p) => p.id === 'policy_loan_general');
  ok(!!general && general.support.limit === 70000000, '일반경영안정자금 한도가 7,000만 원이 아닙니다.');
}

// ── 3) 체크리스트 ──────────────────────────────────────────
const monthKeys = Object.keys(CHECKLISTS);
ok(monthKeys.length === 12, `체크리스트는 12개월이어야 합니다(현재 ${monthKeys.length}).`);
const checkIds = new Set();
const stageMonthCount = { pre: 0, run: 0, crisis: 0, close: 0 };
for (let m = 1; m <= 12; m += 1) {
  const items = CHECKLISTS[m];
  ok(Array.isArray(items), `${m}월 체크리스트가 없습니다.`);
  if (!Array.isArray(items)) continue;
  ok(items.length >= 3, `${m}월 항목이 3개 미만입니다.`);
  items.forEach((it) => {
    const at = `${m}월 ${it.id}`;
    ok(isNonEmptyString(it.id), `${m}월: id 누락`);
    ok(!checkIds.has(it.id), `체크리스트 id 중복: ${it.id}`);
    checkIds.add(it.id);
    ok(isNonEmptyString(it.text), `${at}: text 누락`);
    ok(CHECK_TYPES.has(it.type), `${at}: type 오류(${it.type})`);
    ok(Array.isArray(it.stages) && it.stages.length > 0, `${at}: stages 누락`);
    (it.stages || []).forEach((s) => ok(STAGE_SET.has(s), `${at}: stages 오류(${s})`));
    ok(Array.isArray(it.policyIds), `${at}: policyIds 누락`);
    (it.policyIds || []).forEach((id) => ok(policyIds.has(id), `${at}: 없는 정책 참조(${id})`));
  });
  STAGE_IDS.forEach((s) => {
    if (items.some((it) => it.stages.indexOf(s) !== -1)) stageMonthCount[s] += 1;
  });
}
STAGE_IDS.forEach((s) => {
  ok(stageMonthCount[s] >= 6, `${s} 단계 항목이 있는 달이 6개월 미만입니다(현재 ${stageMonthCount[s]}).`);
});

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
  if (i > 0) {
    ok(QUARTERS[i - 1].quarter < q.quarter, `${at}: 분기 순서가 뒤섞였습니다.`);
  }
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
  { re: /HDC랩스|HDC Labs/i, label: '직장 이름' },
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
ok(!/type="module"/.test(html) && !/^\s*import\s/m.test(appJs), 'file:// 동작을 위해 모듈 문법을 쓰면 안 됩니다.');
ok(/function esc\(/.test(appJs), 'app.js에 이스케이프 함수가 없습니다.');
ok((appJs.match(/innerHTML/g) || []).length > 0, 'app.js에 렌더 코드가 없습니다.');
ok(/--brand-700: #c2410c/.test(css), '오렌지 테마 토큰이 없습니다.');
ok(/max-width: 430px/.test(css), '430px 모바일 셸이 아닙니다.');
ok(/min-height: var\(--tap\)/.test(css) && /--tap: 44px/.test(css), '44px 터치 타깃이 없습니다.');
ok(/aria-modal="true"/.test(html), '시트에 aria-modal이 없습니다.');
ok(/class="skip-link"/.test(html), '건너뛰기 링크가 없습니다.');
ok(/localStorage/.test(appJs), 'localStorage 저장 로직이 없습니다.');
ok(/Escape/.test(appJs) && /trapFocus/.test(appJs), 'Esc 닫기·포커스 트랩이 없습니다.');
ok(/new Date\(\)/.test(appJs), '오늘 날짜를 인식하는 코드가 없습니다.');

// 기한·체크리스트·분기 어디에도 참조되지 않는 정책은 경고
const referenced = new Set();
META.deadlines.forEach((d) => (d.policyIds || []).forEach((id) => referenced.add(id)));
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

console.log('사장님케어 데이터 검증');
console.log(`  기준 분기 ${META.currentQuarter} · 검수 ${META.lastReviewedAt} · 다음 ${META.nextReviewAt}`);
console.log(
  `  정책 ${POLICIES.length}개 (예비창업 ${byStage.pre} · 영업중 ${byStage.run} · 경영위기 ${byStage.crisis} · 폐업재기 ${byStage.close})`
);
console.log(`  기한 ${META.deadlines.length}개 · 세무 일정 ${META.taxCalendar.length}개 · 서류 ${docCount}개 · 체크 ${checklistCount}개 · 분기 ${QUARTERS.length}개`);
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
