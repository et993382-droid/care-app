/**
 * 새출발케어 — 데이터 검증 (의존성 없음)
 * 실행: node tests/validate-data.mjs
 *
 * 검사 항목
 *  1) 메타데이터: 분기 표기, 검수 주기(3개월), 트랙·지역·골든타임 정의
 *  2) 정책: 필수 필드, id 중복, 트랙/시기/문서 유형, 표 구조, 공식 URL, 검수 분기 일치
 *  3) 체크리스트: 12개월 완비, id 중복, 트랙별 최소 1개, 정책 참조 유효
 *  4) 분기 갱신: 분기 순서, current 1개, 정책 참조 유효
 *  5) 공개 저장소 안전성: 개인 식별 정보(이름·전화·메일·핸들) 미포함
 *  6) 정적 안전성: 외부 CDN·인라인 이벤트 핸들러 없음, 이스케이프 함수 존재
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

const TRACKS = new Set(['youth', 'senior', 'both']);
const TIMING_TYPES = new Set(['always', 'urgent', 'deadline', 'transition']);
const DOC_TYPES = new Set(['required', 'conditional', 'check']);
const CHECK_TYPES = new Set(['신청', '서류', '점검', '업데이트']);
const QUARTER_STATUS = new Set(['past', 'current', 'next']);
const ANCHORS = new Set(['exit', 'retire', 'age60', 'age65']);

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

ok(Array.isArray(META.tracks) && META.tracks.length === 2, 'META.tracks는 두 트랙이어야 합니다.');
META.tracks.forEach((t) => ok(TRACKS.has(t.id) && t.id !== 'both', `트랙 id 오류: ${t.id}`));

const regionIds = new Set();
META.regions.forEach((r) => {
  ok(!regionIds.has(r.id), `지역 id 중복: ${r.id}`);
  regionIds.add(r.id);
  ok(isNumber(r.settleFund) && r.settleFund >= 10000000, `지역 자립정착금이 1,000만 원 미만입니다: ${r.id}`);
});
ok(META.regions.length === 17, `시·도는 17개여야 합니다(현재 ${META.regions.length}).`);

ok(Array.isArray(META.youthPhases) && META.youthPhases.length >= 3, 'youthPhases가 부족합니다.');
ok(Array.isArray(META.seniorPhases) && META.seniorPhases.length >= 3, 'seniorPhases가 부족합니다.');

const incomeIds = new Set(META.incomeLevels.map((l) => l.id));
ok(incomeIds.size === META.incomeLevels.length, 'incomeLevels id가 중복됩니다.');

const policyIds = new Set();
POLICIES.forEach((p) => policyIds.add(p.id));
ok(policyIds.size === POLICIES.length, '정책 id가 중복됩니다.');

META.goldenTimes.forEach((g) => {
  ok(TRACKS.has(g.track) && g.track !== 'both', `골든타임 트랙 오류(${g.id}): ${g.track}`);
  ok(ANCHORS.has(g.anchor), `골든타임 anchor 오류(${g.id}): ${g.anchor}`);
  ok(isNumber(g.limit) && g.limit >= 0, `골든타임 limit 오류(${g.id})`);
  ok(isNonEmptyString(g.title) && isNonEmptyString(g.detail), `골든타임 문구 누락(${g.id})`);
  ok(Array.isArray(g.policyIds) && g.policyIds.length > 0, `골든타임 정책 연결 누락(${g.id})`);
  (g.policyIds || []).forEach((id) => ok(policyIds.has(id), `골든타임이 없는 정책을 참조(${g.id} → ${id})`));
});
ok(
  META.goldenTimes.some((g) => g.track === 'youth') && META.goldenTimes.some((g) => g.track === 'senior'),
  '두 트랙 모두 골든타임이 있어야 합니다.'
);

// ── 2) 정책 ────────────────────────────────────────────────
ok(POLICIES.length >= 16 && POLICIES.length <= 20, `정책 수는 16~20개여야 합니다(현재 ${POLICIES.length}).`);

POLICIES.forEach((p) => {
  const at = `정책 ${p.id}`;
  ok(isNonEmptyString(p.id), `${at}: id 누락`);
  ok(isNonEmptyString(p.name), `${at}: name 누락`);
  ok(TRACKS.has(p.track), `${at}: track 오류(${p.track})`);
  ok(Array.isArray(p.categories) && p.categories.length > 0, `${at}: categories 누락`);
  ok(isNonEmptyString(p.eligibility), `${at}: eligibility 누락`);
  ok(isNumber(p.ageMin) && isNumber(p.ageMax) && p.ageMin <= p.ageMax, `${at}: 나이 범위 오류`);
  ok(p.exitMax === null || (isNumber(p.exitMax) && p.exitMax > 0), `${at}: exitMax 오류`);
  ok(p.retireMax === null || (isNumber(p.retireMax) && p.retireMax > 0), `${at}: retireMax 오류`);
  ok(Array.isArray(p.incomeTypes), `${at}: incomeTypes 누락`);
  (p.incomeTypes || []).forEach((i) => ok(incomeIds.has(i), `${at}: 알 수 없는 소득 구간(${i})`));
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

  ok(!!p.support && typeof p.support === 'object', `${at}: support 누락`);
  if (p.support) {
    ['monthly', 'months', 'once'].forEach((k) => {
      ok(p.support[k] === undefined || (isNumber(p.support[k]) && p.support[k] >= 0), `${at}: support.${k} 오류`);
    });
    ok(
      p.support.kind === 'service' ||
        p.support.kind === 'choice' ||
        p.support.monthly > 0 ||
        p.support.once > 0 ||
        p.support.months > 0,
      `${at}: support에 금액·기간이 없습니다.`
    );
    if (p.support.usesRegionFund) {
      ok(p.track === 'youth', `${at}: 지역별 정착금은 자립준비청년 트랙이어야 합니다.`);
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

// 트랙별 최소 구성
ok(POLICIES.filter((p) => p.track === 'youth').length >= 6, '자립준비청년 전용 정책이 6개 미만입니다.');
ok(POLICIES.filter((p) => p.track === 'senior').length >= 8, '은퇴전환 전용 정책이 8개 미만입니다.');
ok(POLICIES.filter((p) => p.track === 'both').length >= 2, '공통 정책이 2개 미만입니다.');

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
    ok(TRACKS.has(it.track), `${at}: track 오류(${it.track})`);
    ok(Array.isArray(it.policyIds), `${at}: policyIds 누락`);
    (it.policyIds || []).forEach((id) => ok(policyIds.has(id), `${at}: 없는 정책 참조(${id})`));
  });
  const youthVisible = items.filter((it) => it.track === 'youth' || it.track === 'both').length;
  const seniorVisible = items.filter((it) => it.track === 'senior' || it.track === 'both').length;
  ok(youthVisible >= 1, `${m}월에 자립준비청년 항목이 없습니다.`);
  ok(seniorVisible >= 1, `${m}월에 은퇴전환 항목이 없습니다.`);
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
ok(/--brand-700: #047857/.test(css), '에메랄드 테마 토큰이 없습니다.');
ok(/max-width: 430px/.test(css), '430px 모바일 셸이 아닙니다.');
ok(/aria-modal="true"/.test(html), '시트에 aria-modal이 없습니다.');
ok(/class="skip-link"/.test(html), '건너뛰기 링크가 없습니다.');
ok(/localStorage/.test(appJs), 'localStorage 저장 로직이 없습니다.');

// 정책이 어느 골든타임·체크리스트에서도 참조되지 않으면 알림(오류 아님)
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
const byTrack = {
  youth: POLICIES.filter((p) => p.track === 'youth').length,
  senior: POLICIES.filter((p) => p.track === 'senior').length,
  both: POLICIES.filter((p) => p.track === 'both').length
};
const docCount = POLICIES.reduce((n, p) => n + (p.docs || []).length, 0);
const checklistCount = Object.values(CHECKLISTS).reduce((n, items) => n + items.length, 0);

console.log('새출발케어 데이터 검증');
console.log(`  기준 분기 ${META.currentQuarter} · 검수 ${META.lastReviewedAt} · 다음 ${META.nextReviewAt}`);
console.log(`  정책 ${POLICIES.length}개 (자립준비청년 ${byTrack.youth} · 은퇴전환 ${byTrack.senior} · 공통 ${byTrack.both})`);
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
