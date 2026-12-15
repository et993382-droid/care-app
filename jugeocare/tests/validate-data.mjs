/**
 * 주거안심케어 — 데이터 검증 (의존성 없음)
 * 실행: node tests/validate-data.mjs
 *
 * 검사 항목
 *  1) 메타데이터: 분기 표기, 검수 주기(3개월), 상태·지역·보증금 구간·골든타임 정의
 *  2) 정책: 필수 필드, id 중복, 단계/시기/서류 유형, 표 구조, 공식 URL, 검수 분기 일치
 *  3) 체크리스트: 12개월 완비, id 중복, 월별 4단계 모두 포함, 정책 참조 유효
 *  4) 분기 갱신: 분기 순서, current 1개, 정책 참조 유효
 *  5) 공개 저장소 안전성: 개인 식별 정보(이름·전화·메일·핸들) 미포함
 *  6) 정적 안전성: 외부 CDN·인라인 이벤트 핸들러 없음, 이스케이프 함수 존재, 430px 셸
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
function isIsoDate(v) {
  return typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(new Date(v + 'T00:00:00Z').getTime());
}

// ── 데이터 로드 ─────────────────────────────────────────────
const { META } = require(join(ROOT, 'data/meta.js'));
const { POLICIES } = require(join(ROOT, 'data/policies.js'));
const { CHECKLISTS } = require(join(ROOT, 'data/checklists.js'));
const { QUARTERS } = require(join(ROOT, 'data/quarterly.js'));

const STATUS_IDS = new Set(META.statuses.map((s) => s.id));
const STAGE_IDS = new Set(META.stages.map((s) => s.id));
const TIMING_TYPES = new Set(['always', 'urgent', 'deadline', 'transition']);
const DOC_TYPES = new Set(['required', 'conditional', 'check']);
const CHECK_TYPES = new Set(['신청', '서류', '점검', '업데이트']);
const QUARTER_STATUS = new Set(['past', 'current', 'next']);
const ANCHORS = new Set(['moveIn', 'contractEnd', 'auctionEnd', 'fixed', 'none']);
const SUPPORT_KINDS = new Set(['cash', 'loan', 'service', 'housing', 'protection']);
const ZONES = new Set(['seoul', 'overpop', 'metro', 'other']);

// ── 1) 메타데이터 ───────────────────────────────────────────
ok(!!META, 'META를 불러오지 못했습니다.');
ok(isNonEmptyString(META.appName), 'META.appName이 비어 있습니다.');
ok(/^\d{4} Q[1-4]$/.test(META.currentQuarter), `META.currentQuarter 형식 오류: ${META.currentQuarter}`);
ok(isIsoDate(META.lastReviewedAt), `META.lastReviewedAt 형식 오류: ${META.lastReviewedAt}`);
ok(isIsoDate(META.nextReviewAt), `META.nextReviewAt 형식 오류: ${META.nextReviewAt}`);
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

ok(Array.isArray(META.statuses) && META.statuses.length === 4, 'META.statuses는 4단계여야 합니다.');
META.statuses.forEach((s) => {
  ok(isNonEmptyString(s.id) && isNonEmptyString(s.label) && isNonEmptyString(s.sub), `상태 정의 누락: ${s.id}`);
  ok(isNonEmptyString(s.desc), `상태 설명 누락: ${s.id}`);
});
ok(STATUS_IDS.size === 4, '상태 id가 중복됩니다.');
ok(Array.isArray(META.stages) && META.stages.length === 5, '단계 필터는 전체 + 4단계여야 합니다.');
ok(META.stages[0].id === 'all', '단계 필터 첫 항목은 all이어야 합니다.');
META.stages.forEach((s) => ok(STAGE_IDS.has(s.id), `단계 id 오류: ${s.id}`));

ok(Array.isArray(META.depositBands) && META.depositBands.length >= 5, '보증금 구간이 부족합니다.');
const bandIds = new Set();
META.depositBands.forEach((b, i) => {
  ok(isNonEmptyString(b.id) && isNonEmptyString(b.label), `보증금 구간 정의 오류: ${b.id}`);
  ok(!bandIds.has(b.id), `보증금 구간 id 중복: ${b.id}`);
  bandIds.add(b.id);
  ok(isNumber(b.value) && b.value > 0, `보증금 구간 값 오류: ${b.id}`);
  if (i > 0) ok(META.depositBands[i - 1].value < b.value, `보증금 구간이 오름차순이 아닙니다: ${b.id}`);
});

ok(Array.isArray(META.youthTypes) && META.youthTypes.length === 3, '청년 구분은 3종이어야 합니다.');
const youthIds = new Set(META.youthTypes.map((y) => y.id));
ok(youthIds.size === META.youthTypes.length, '청년 구분 id가 중복됩니다.');
ok(youthIds.has('youth') && youthIds.has('newlywed') && youthIds.has('general'), '청년 구분에 youth/newlywed/general이 필요합니다.');

ok(Array.isArray(META.regions) && META.regions.length === 17, `시·도는 17개여야 합니다(현재 ${META.regions.length}).`);
const regionIds = new Set();
META.regions.forEach((r) => {
  ok(!regionIds.has(r.id), `지역 id 중복: ${r.id}`);
  regionIds.add(r.id);
  ok(ZONES.has(r.zone), `지역 zone 오류(${r.id}): ${r.zone}`);
});
ok(regionIds.has('seoul'), '서울 지역이 없습니다.');

['seoul', 'overpop', 'metro', 'other'].forEach((zone) => {
  const row = META.smallTenant[zone];
  ok(!!row, `smallTenant에 ${zone} 기준이 없습니다.`);
  if (row) {
    ok(isNumber(row.depositMax) && row.depositMax > 0, `smallTenant.${zone}.depositMax 오류`);
    ok(isNumber(row.priority) && row.priority > 0 && row.priority < row.depositMax, `smallTenant.${zone}.priority 오류`);
    ok(isNonEmptyString(row.label), `smallTenant.${zone}.label 누락`);
  }
});
ok(META.smallTenant.seoul.depositMax === 165000000 && META.smallTenant.seoul.priority === 55000000, '서울 소액임차인 기준(1억 6,500만·5,500만)이 다릅니다.');
ok(META.smallTenant.overpop.priority === 48000000, '과밀억제권역 최우선변제(4,800만)가 다릅니다.');

const incomeIds = new Set(META.incomeLevels.map((l) => l.id));
ok(incomeIds.size === META.incomeLevels.length, 'incomeLevels id가 중복됩니다.');
ok(META.housingBenefit2026.rent.seoul[1] === 369000, '2026년 서울 1인 기준임대료(369,000원)가 다릅니다.');
ok(META.medianIncome2026.households[1] === 2564238, '2026년 1인 기준중위소득이 다릅니다.');

const policyIds = new Set();
POLICIES.forEach((p) => policyIds.add(p.id));
ok(policyIds.size === POLICIES.length, '정책 id가 중복됩니다.');

META.goldenTimes.forEach((g) => {
  ok(STATUS_IDS.has(g.status), `골든타임 상태 오류(${g.id}): ${g.status}`);
  ok(ANCHORS.has(g.anchor), `골든타임 anchor 오류(${g.id}): ${g.anchor}`);
  ok(isNonEmptyString(g.title) && isNonEmptyString(g.detail), `골든타임 문구 누락(${g.id})`);
  ok(Array.isArray(g.policyIds) && g.policyIds.length > 0, `골든타임 정책 연결 누락(${g.id})`);
  (g.policyIds || []).forEach((id) => ok(policyIds.has(id), `골든타임이 없는 정책을 참조(${g.id} → ${id})`));
  if (g.anchor === 'fixed') {
    ok(isIsoDate(g.fixedDate), `골든타임 fixedDate 오류(${g.id}): ${g.fixedDate}`);
  }
  if (g.anchor === 'none') {
    ok(g.fixedDate === undefined, `anchor none에 fixedDate가 있으면 안 됩니다(${g.id})`);
  }
  ok(g.offsetMonths === undefined || isNumber(g.offsetMonths), `골든타임 offsetMonths 오류(${g.id})`);
});
META.statuses.forEach((s) => {
  ok(
    META.goldenTimes.some((g) => g.status === s.id),
    `${s.label} 상태에 골든타임이 없습니다.`
  );
});

// ── 2) 정책 ────────────────────────────────────────────────
ok(POLICIES.length >= 16 && POLICIES.length <= 18, `정책 수는 16~18개여야 합니다(현재 ${POLICIES.length}).`);

POLICIES.forEach((p) => {
  const at = `정책 ${p.id}`;
  ok(isNonEmptyString(p.id), `${at}: id 누락`);
  ok(isNonEmptyString(p.name), `${at}: name 누락`);
  ok(Array.isArray(p.stages) && p.stages.length > 0, `${at}: stages 누락`);
  (p.stages || []).forEach((s) => ok(STATUS_IDS.has(s), `${at}: 알 수 없는 단계(${s})`));
  ok(Array.isArray(p.categories) && p.categories.length > 0, `${at}: categories 누락`);
  ok(isNonEmptyString(p.eligibility), `${at}: eligibility 누락`);
  ok(isNonEmptyString(p.timing), `${at}: timing 누락`);
  ok(TIMING_TYPES.has(p.timingType), `${at}: timingType 오류(${p.timingType})`);
  ok(isNonEmptyString(p.summary) && p.summary.length <= 80, `${at}: summary는 80자 이내여야 합니다.`);
  ok(isNonEmptyString(p.benefit) && p.benefit.length >= 60, `${at}: benefit 설명이 너무 짧습니다.`);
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
  ok(p.regionOnly === undefined || regionIds.has(p.regionOnly), `${at}: regionOnly 오류(${p.regionOnly})`);
  ok(p.depositMax === undefined || (isNumber(p.depositMax) && p.depositMax > 0), `${at}: depositMax 오류`);
  ok(Array.isArray(p.highlights) && p.highlights.length > 0, `${at}: highlights 누락`);

  ok(!!p.support && typeof p.support === 'object', `${at}: support 누락`);
  if (p.support) {
    ok(SUPPORT_KINDS.has(p.support.kind), `${at}: support.kind 오류(${p.support.kind})`);
    ['monthly', 'months', 'once'].forEach((k) => {
      ok(p.support[k] === undefined || (isNumber(p.support[k]) && p.support[k] >= 0), `${at}: support.${k} 오류`);
    });
    ok(
      isNonEmptyString(p.support.text) ||
        p.support.monthly > 0 ||
        p.support.once > 0 ||
        p.support.months > 0,
      `${at}: support에 금액·기간·문구가 없습니다.`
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

// 단계별 최소 구성 — 4단계 모두 각각 2개 이상
META.statuses.forEach((s) => {
  const n = POLICIES.filter((p) => p.stages.indexOf(s.id) !== -1).length;
  ok(n >= 2, `${s.label} 단계 정책이 2개 미만입니다(현재 ${n}).`);
});
ok(POLICIES.filter((p) => p.regionOnly === 'seoul').length >= 2, '서울 전용 정책이 2개 미만입니다.');

// 핵심 정책이 실제로 들어 있는지 (id 기준)
[
  'prevent-checkup',
  'move-in-fixed-date',
  'deposit-guarantee',
  'guarantee-fee-support',
  'beotimmok',
  'seoul-youth-interest',
  'small-tenant-priority',
  'contract-renewal',
  'lease-dispute',
  'housing-benefit',
  'youth-monthly-rent',
  'youth-housing-lh',
  'single-household-seoul',
  'fraud-victim-decision',
  'lh-buyback',
  'emergency-housing',
  'victim-finance',
  'lease-registration'
].forEach((id) => ok(policyIds.has(id), `핵심 정책 누락: ${id}`));

// ── 3) 체크리스트 ──────────────────────────────────────────
const monthKeys = Object.keys(CHECKLISTS);
ok(monthKeys.length === 12, `체크리스트는 12개월이어야 합니다(현재 ${monthKeys.length}).`);
const checkIds = new Set();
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
    (it.stages || []).forEach((s) => ok(STATUS_IDS.has(s), `${at}: 알 수 없는 단계(${s})`));
    ok(Array.isArray(it.policyIds), `${at}: policyIds 누락`);
    (it.policyIds || []).forEach((id) => ok(policyIds.has(id), `${at}: 없는 정책 참조(${id})`));
  });
  META.statuses.forEach((s) => {
    const visible = items.filter((it) => (it.stages || []).indexOf(s.id) !== -1).length;
    ok(visible >= 1, `${m}월에 ${s.label} 단계 항목이 없습니다.`);
  });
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
ok((appJs.match(/innerHTML/g) || []).length > 0 && !/innerHTML\s*=\s*[^'"]*\+?\s*p\.(benefit|caution|name)\s*\+/.test(appJs), '가공 없이 원문을 innerHTML에 넣는 코드가 있습니다.');
ok(/--brand-700: #0e7490/.test(css), '시안 블루 테마 토큰이 없습니다.');
ok(/max-width: 430px/.test(css), '430px 모바일 셸이 아닙니다.');
ok(/aria-modal="true"/.test(html), '시트에 aria-modal이 없습니다.');
ok(/class="skip-link"/.test(html), '건너뛰기 링크가 없습니다.');
ok(/localStorage/.test(appJs), 'localStorage 저장 로직이 없습니다.');
ok(/data-action="save"/.test(appJs), '관심정책 저장 버튼이 없습니다.');
ok(/trapFocus/.test(appJs), '포커스 트랩이 없습니다.');
ok(/Escape/.test(appJs), 'ESC 닫기 처리가 없습니다.');
ok(/new Date\(\)/.test(appJs), '현재 날짜 자동 인식 코드가 없습니다.');
ok(/data\/meta\.js/.test(html) && /src\/app\.js/.test(html), '데이터·스크립트 로드 순서가 다릅니다.');

// 정책이 어느 골든타임·체크리스트·분기 기록에서도 참조되지 않으면 알림(오류 아님)
const referenced = new Set();
META.goldenTimes.forEach((g) => (g.policyIds || []).forEach((id) => referenced.add(id)));
Object.values(CHECKLISTS).forEach((items) =>
  (items || []).forEach((it) => (it.policyIds || []).forEach((id) => referenced.add(id)))
);
QUARTERS.forEach((q) => (q.updates || []).forEach((u) => (u.policyIds || []).forEach((id) => referenced.add(id))));
POLICIES.forEach((p) => {
  if (!referenced.has(p.id)) warn(`${p.name}(${p.id})이 골든타임·체크리스트·분기 기록에서 참조되지 않습니다.`);
});

// ── 결과 ───────────────────────────────────────────────────
const byStage = {};
META.statuses.forEach((s) => {
  byStage[s.id] = POLICIES.filter((p) => p.stages.indexOf(s.id) !== -1).length;
});
const docCount = POLICIES.reduce((n, p) => n + (p.docs || []).length, 0);
const checklistCount = Object.values(CHECKLISTS).reduce((n, items) => n + items.length, 0);
const goldenCount = META.goldenTimes.length;

console.log('주거안심케어 데이터 검증');
console.log(`  기준 분기 ${META.currentQuarter} · 검수 ${META.lastReviewedAt} · 다음 ${META.nextReviewAt}`);
console.log(`  정책 ${POLICIES.length}개 (계약 전 ${byStage.prep} · 거주 ${byStage.living} · 피해 ${byStage.victim} · 1인가구 ${byStage.single})`);
console.log(`  서류 항목 ${docCount}개 · 체크리스트 ${checklistCount}개 · 골든타임 ${goldenCount}개 · 분기 기록 ${QUARTERS.length}개`);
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
