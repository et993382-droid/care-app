/**
 * 우리가족케어 — 데이터 검증 테스트
 * 실행: node tests/validate-data.mjs
 *
 * 검사 항목
 *  1) 메타: 분기·검수일 형식, 다음 검수일 = 검수일 + 3개월, 2026년 기준중위소득
 *  2) 정책: 필수 필드, ID 중복, 가구유형/소득/지역 키 정합성, URL 형식, 서류·주의사항
 *  3) 예상 지원 단위와 금액, 정책 수 16~18개
 *  4) 체크리스트: 1~12월, 항목 ID 중복, 정책 ID 연결
 *  5) 분기: current 1개, 현재 분기 일치, 업데이트·알림 문구
 *  6) 전환 포인트: 정책 ID 정합성
 *  7) 수치: 기준중위소득 대비 65%·72% 상한 계산 일치
 */
import metaModule from '../data/meta.js';
import policiesModule from '../data/policies.js';
import checklistsModule from '../data/checklists.js';
import quarterlyModule from '../data/quarterly.js';

const { META } = metaModule;
const { POLICIES } = policiesModule;
const { CHECKLISTS } = checklistsModule;
const { QUARTERS } = quarterlyModule;

const errors = [];
const warnings = [];

function fail(section, message) {
  errors.push(`[${section}] ${message}`);
}

function warn(section, message) {
  warnings.push(`[${section}] ${message}`);
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isIsoDate(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));
}

function addMonths(isoDate, months) {
  const d = new Date(`${isoDate}T00:00:00Z`);
  const target = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + months, d.getUTCDate()));
  return target.toISOString().slice(0, 10);
}

/* ── 0) 로딩 ───────────────────────────────────────── */
if (!META) fail('load', 'META를 불러오지 못했습니다.');
if (!Array.isArray(POLICIES) || POLICIES.length === 0) fail('load', 'POLICIES가 배열이 아니거나 비었습니다.');
if (!CHECKLISTS || typeof CHECKLISTS !== 'object') fail('load', 'CHECKLISTS가 없습니다.');
if (!Array.isArray(QUARTERS) || QUARTERS.length === 0) fail('load', 'QUARTERS가 배열이 아니거나 비었습니다.');

/* ── 1) 메타 ───────────────────────────────────────── */
const familyTypeIds = new Set((META.familyTypes || []).map((t) => t.id));
const incomeIds = new Set((META.incomeLevels || []).map((g) => g.id));
const regionIds = new Set((META.regions || []).map((r) => r.id));
const childAgeIds = new Set((META.childAges || []).map((a) => a.id));
const childCountIds = new Set((META.childCounts || []).map((c) => c.id));

if (!/^\d{4} Q[1-4]$/.test(META.currentQuarter || '')) {
  fail('meta', `currentQuarter 형식이 잘못되었습니다: ${META.currentQuarter}`);
}
if (!isIsoDate(META.lastReviewedAt)) fail('meta', `lastReviewedAt 형식 오류: ${META.lastReviewedAt}`);
if (!isIsoDate(META.nextReviewAt)) fail('meta', `nextReviewAt 형식 오류: ${META.nextReviewAt}`);
if (isIsoDate(META.lastReviewedAt) && isIsoDate(META.nextReviewAt)) {
  const expected = addMonths(META.lastReviewedAt, META.reviewCycleMonths || 3);
  if (expected !== META.nextReviewAt) {
    fail('meta', `다음 검수일이 검수일 + ${META.reviewCycleMonths}개월이 아닙니다 (기대 ${expected}, 실제 ${META.nextReviewAt})`);
  }
  if (Date.parse(META.nextReviewAt) <= Date.parse(META.lastReviewedAt)) {
    fail('meta', 'nextReviewAt이 lastReviewedAt보다 빠릅니다.');
  }
}
if (!isNonEmptyString(META.dataVersion)) fail('meta', 'dataVersion이 비었습니다.');

if (familyTypeIds.size !== 4) fail('meta', `가구 유형은 4개여야 합니다 (현재 ${familyTypeIds.size}개).`);
if (familyTypeIds.size !== (META.familyTypes || []).length) fail('meta', '가구 유형 ID가 중복되었습니다.');
if (incomeIds.size !== (META.incomeLevels || []).length) fail('meta', '소득 구간 ID가 중복되었습니다.');
if (regionIds.size !== (META.regions || []).length) fail('meta', '지역 ID가 중복되었습니다.');
if (META.regions.length < 6) fail('meta', '지역은 서울 자치구·경기·광역시·비수도권·인구감소지역을 포함해 6개 이상이어야 합니다.');
if (META.regions.filter((r) => r.group === 'seoul').length < 3) fail('meta', '서울 자치구 지역이 3개 이상 필요합니다(동작·관악·서초 등).');
if (childAgeIds.size !== (META.childAges || []).length) fail('meta', '자녀 나이 구간 ID가 중복되었습니다.');
if (childCountIds.size !== (META.childCounts || []).length) fail('meta', '자녀 수 ID가 중복되었습니다.');

const median = (META.medianIncome2026 && META.medianIncome2026.households) || {};
if (median[4] !== 6494738) {
  fail('numbers', `2026년 기준중위소득 4인 값이 6,494,738원이어야 합니다 (현재 ${median[4]}).`);
}
if (median[1] !== 2564238) {
  warn('numbers', '2026년 기준중위소득 1인 가구 값이 예상(2,564,238)과 다릅니다. 새해 고시 반영 여부를 확인하세요.');
}
for (let i = 2; i <= 6; i += 1) {
  if (!(median[i] > median[i - 1])) fail('numbers', `기준중위소득 ${i}인 값이 ${i - 1}인보다 크지 않습니다.`);
}

const sp = META.singleParent2026 || {};
for (const [size, value] of Object.entries(sp.p65 || {})) {
  const expected = Math.floor((median[Number(size)] * 0.65) / 10) * 10;
  if (Math.abs(expected - value) > 10) {
    fail('numbers', `한부모 65% ${size}인 값(${value})이 기준중위소득 65%(${expected})와 다릅니다.`);
  }
}
for (const [size, value] of Object.entries(sp.p72 || {})) {
  const expected = Math.floor((median[Number(size)] * 0.72) / 10) * 10;
  if (Math.abs(expected - value) > 10) {
    fail('numbers', `청소년한부모 72% ${size}인 값(${value})이 기준중위소득 72%(${expected})와 다릅니다.`);
  }
}
if (sp.childAllowance !== 230000) fail('numbers', '한부모 아동양육비는 2026년 월 230,000원이어야 합니다.');
if (sp.extraAllowance !== 100000) fail('numbers', '추가아동양육비는 2026년 월 100,000원이어야 합니다.');
if ((META.childSupportAdvance2026 || {}).monthlyCap !== 200000) {
  fail('numbers', '양육비 선지급 월 상한은 200,000원이어야 합니다.');
}
if ((META.multiChild2026 || {}).carTax?.twoCap !== 700000 || (META.multiChild2026 || {}).carTax?.threeCap !== 1400000) {
  fail('numbers', '다자녀 취득세 감면 한도(70만/140만)가 다릅니다.');
}
if ((META.living2026 || {}).cultureCardBase !== 150000) {
  fail('numbers', '2026년 문화누리카드 기본 지원금은 150,000원이어야 합니다.');
}
const edu = META.education2026 || {};
if (edu.activitySupport?.elementary !== 502000 || edu.activitySupport?.middle !== 699000 || edu.activitySupport?.high !== 860000) {
  fail('numbers', '2026년 교육활동지원비(초 502,000·중 699,000·고 860,000)가 다릅니다.');
}
if ((META.idolbom2026 || {}).hourly !== 12790) {
  fail('numbers', '2026년 아이돌봄 시간제 기본형 요금은 12,790원이어야 합니다.');
}

/* ── 2) 정책 ───────────────────────────────────────── */
const ids = new Set();
const names = new Set();
const policyIds = new Set(POLICIES.map((p) => p.id));
const localKeys = ['seoul', 'gyeonggi', 'metro', 'nonmetro', 'declining', 'default'];
const estimateUnits = new Set(['perChildMonthly', 'fixedMonthly', 'perChildAnnual', 'fixedAnnual', 'once', 'none']);
const docTypes = new Set(['required', 'conditional', 'check']);
const timingTypes = new Set(['always', 'urgent', 'deadline', 'transition']);
const incomeMaxAllowed = new Set([50, 65, 72, 80, 100, 150, 250, null]);

if (POLICIES.length < 16 || POLICIES.length > 18) {
  fail('policy', `정책은 16~18개여야 합니다 (현재 ${POLICIES.length}개).`);
}

POLICIES.forEach((p, index) => {
  const where = `정책[${index}] ${p.id || '(id 없음)'}`;
  if (!isNonEmptyString(p.id)) fail('policy', `${where}: id가 비었습니다.`);
  if (ids.has(p.id)) fail('policy', `${where}: id가 중복되었습니다.`);
  ids.add(p.id);
  if (!isNonEmptyString(p.name)) fail('policy', `${where}: name이 비었습니다.`);
  if (names.has(p.name)) fail('policy', `${where}: name이 중복되었습니다.`);
  names.add(p.name);
  if (!Array.isArray(p.familyTypes) || !p.familyTypes.length) {
    fail('policy', `${where}: familyTypes가 비었습니다.`);
  } else {
    p.familyTypes.forEach((t) => {
      if (!familyTypeIds.has(t)) fail('policy', `${where}: 알 수 없는 가구 유형 ${t}`);
    });
  }
  if (!Array.isArray(p.categories) || !p.categories.length) fail('policy', `${where}: categories가 비었습니다.`);
  if (!isNonEmptyString(p.summary) || p.summary.length < 20) fail('policy', `${where}: summary가 너무 짧습니다.`);
  if (!isNonEmptyString(p.benefit) || p.benefit.length < 40) fail('policy', `${where}: benefit이 너무 짧습니다.`);
  if (!Array.isArray(p.highlights) || p.highlights.length < 2 || p.highlights.length > 3) {
    fail('policy', `${where}: highlights는 2~3개여야 합니다.`);
  }
  if (!isNonEmptyString(p.timing)) fail('policy', `${where}: timing이 비었습니다.`);
  if (!timingTypes.has(p.timingType)) fail('policy', `${where}: timingType(${p.timingType})이 잘못되었습니다.`);
  if (!isNonEmptyString(p.channel)) fail('policy', `${where}: channel이 비었습니다.`);
  if (!/^https?:\/\//.test(p.officialUrl || '')) fail('policy', `${where}: officialUrl이 http(s)가 아닙니다.`);
  if (!isNonEmptyString(p.urlLabel)) fail('policy', `${where}: urlLabel이 비었습니다.`);
  if (p.verifiedQuarter !== META.currentQuarter) {
    fail('policy', `${where}: verifiedQuarter(${p.verifiedQuarter})가 현재 분기(${META.currentQuarter})와 다릅니다.`);
  }
  if (!Array.isArray(p.docs) || p.docs.length < 2) fail('policy', `${where}: 서류가 2개 미만입니다.`);
  else {
    p.docs.forEach((d, i) => {
      if (!isNonEmptyString(d.label)) fail('policy', `${where}: docs[${i}].label이 비었습니다.`);
      if (!docTypes.has(d.type)) fail('policy', `${where}: docs[${i}].type(${d.type})이 잘못되었습니다.`);
    });
  }
  if (!Array.isArray(p.overlapTags) || !p.overlapTags.length) fail('policy', `${where}: overlapTags가 비었습니다.`);
  if (!isNonEmptyString(p.caution) || p.caution.length < 20) fail('policy', `${where}: caution이 너무 짧습니다.`);
  if (!p.localOverrides || typeof p.localOverrides !== 'object') {
    fail('policy', `${where}: localOverrides가 없습니다.`);
  } else {
    localKeys.forEach((key) => {
      if (!isNonEmptyString(p.localOverrides[key])) fail('policy', `${where}: localOverrides.${key}가 비었습니다.`);
    });
  }
  if (!incomeMaxAllowed.has(p.incomeMax === undefined ? null : p.incomeMax)) {
    fail('policy', `${where}: incomeMax(${p.incomeMax})가 허용값이 아닙니다.`);
  }
  if (p.incomeMin != null && (typeof p.incomeMin !== 'number' || p.incomeMin < 0)) {
    fail('policy', `${where}: incomeMin이 잘못되었습니다.`);
  }
  if (p.incomeMin != null && p.incomeMax != null && p.incomeMin >= p.incomeMax) {
    fail('policy', `${where}: incomeMin이 incomeMax보다 큽니다.`);
  }
  if (p.childCountMin != null && (typeof p.childCountMin !== 'number' || p.childCountMin < 2)) {
    fail('policy', `${where}: childCountMin은 2 이상이어야 합니다.`);
  }
  if (p.childAgeMax != null && (typeof p.childAgeMax !== 'number' || p.childAgeMax < 1 || p.childAgeMax > 25)) {
    fail('policy', `${where}: childAgeMax(${p.childAgeMax})가 1~25 범위가 아닙니다.`);
  }
  if (p.parentAgeMax != null && (typeof p.parentAgeMax !== 'number' || p.parentAgeMax < 15 || p.parentAgeMax > 40)) {
    fail('policy', `${where}: parentAgeMax(${p.parentAgeMax})가 15~40 범위가 아닙니다.`);
  }
  if (!p.estimate || !estimateUnits.has(p.estimate.unit)) {
    fail('policy', `${where}: estimate.unit이 잘못되었습니다.`);
  } else if (p.estimate.unit !== 'none') {
    if (typeof p.estimate.amount !== 'number' || p.estimate.amount <= 0) {
      fail('policy', `${where}: estimate.amount가 없습니다.`);
    }
  }
  if (p.estimate && p.estimate.minChildCount != null && (typeof p.estimate.minChildCount !== 'number' || p.estimate.minChildCount < 2)) {
    fail('policy', `${where}: estimate.minChildCount는 2 이상이어야 합니다.`);
  }
  if (p.estimate && p.estimate.maxIncome != null && !incomeMaxAllowed.has(p.estimate.maxIncome)) {
    fail('policy', `${where}: estimate.maxIncome(${p.estimate.maxIncome})이 허용값이 아닙니다.`);
  }
  if (p.table) {
    if (!Array.isArray(p.table.head) || !Array.isArray(p.table.rows)) fail('policy', `${where}: table 구조가 잘못되었습니다.`);
    else {
      p.table.rows.forEach((row, i) => {
        if (row.length !== p.table.head.length) {
          fail('policy', `${where}: table.rows[${i}]의 열 수(${row.length})가 head(${p.table.head.length})와 다릅니다.`);
        }
      });
    }
  }
});

// 가구 유형별 최소 정책 수
const typeCoverage = {};
[...familyTypeIds].forEach((t) => {
  typeCoverage[t] = POLICIES.filter((p) => p.familyTypes.includes(t)).length;
  if (typeCoverage[t] < 3) fail('policy', `가구 유형 ${t}에 연결된 정책이 3개 미만입니다.`);
});

// 다자녀 2자녀·3자녀 정책이 모두 있는지
const twoChild = POLICIES.filter((p) => p.childCountMin === 2);
const threeChild = POLICIES.filter((p) => p.childCountMin === 3 || (p.estimate && p.estimate.minChildCount === 3));
if (!twoChild.length) fail('policy', '2자녀부터 적용되는 다자녀 정책이 없습니다.');
if (!threeChild.length) fail('policy', '3자녀부터 적용되는 다자녀 정책이 없습니다.');

/* ── 3) 체크리스트 ─────────────────────────────────── */
const checklistIds = new Set();
for (let m = 1; m <= 12; m += 1) {
  const items = CHECKLISTS[m];
  if (!Array.isArray(items) || items.length < 2) {
    fail('checklist', `${m}월 항목이 2개 미만입니다.`);
    continue;
  }
  items.forEach((item, i) => {
    const where = `${m}월[${i}]`;
    if (!isNonEmptyString(item.id)) fail('checklist', `${where}: id가 비었습니다.`);
    if (checklistIds.has(`${m}:${item.id}`)) fail('checklist', `${where}: id가 중복되었습니다.`);
    checklistIds.add(`${m}:${item.id}`);
    if (!isNonEmptyString(item.text) || item.text.length < 10) fail('checklist', `${where}: text가 너무 짧습니다.`);
    if (!['신청', '갱신', '서류', '확인'].includes(item.type)) fail('checklist', `${where}: type(${item.type})이 잘못되었습니다.`);
    if (!Array.isArray(item.policyIds) || !item.policyIds.length) fail('checklist', `${where}: policyIds가 비었습니다.`);
    else {
      item.policyIds.forEach((id) => {
        if (!policyIds.has(id)) fail('checklist', `${where}: 알 수 없는 정책 ${id}`);
      });
    }
  });
}

/* ── 4) 분기 ───────────────────────────────────────── */
const quarterCodes = new Set();
let currentCount = 0;
QUARTERS.forEach((q, i) => {
  if (!/^\d{4} Q[1-4]$/.test(q.quarter || '')) fail('quarter', `분기 형식 오류: ${q.quarter}`);
  if (quarterCodes.has(q.quarter)) fail('quarter', `분기 중복: ${q.quarter}`);
  quarterCodes.add(q.quarter);
  if (q.status === 'current') currentCount += 1;
  if (!isNonEmptyString(q.title)) fail('quarter', `${q.quarter}: title이 비었습니다.`);
  if (!Array.isArray(q.updates) || q.updates.length < 2) fail('quarter', `${q.quarter}: 업데이트가 2개 미만입니다.`);
  else {
    q.updates.forEach((u, j) => {
      if (!isNonEmptyString(u.text) || u.text.length < 15) fail('quarter', `${q.quarter}: updates[${j}].text가 너무 짧습니다.`);
      if (!Array.isArray(u.policyIds) || !u.policyIds.length) fail('quarter', `${q.quarter}: updates[${j}].policyIds가 비었습니다.`);
      else u.policyIds.forEach((id) => { if (!policyIds.has(id)) fail('quarter', `${q.quarter}: 알 수 없는 정책 ${id}`); });
    });
  }
  if (!Array.isArray(q.pushes) || q.pushes.length < 1) fail('quarter', `${q.quarter}: 알림 미리보기가 없습니다.`);
  else {
    q.pushes.forEach((p, j) => {
      ['target', 'title', 'body'].forEach((field) => {
        if (!isNonEmptyString(p[field])) fail('quarter', `${q.quarter}: pushes[${j}].${field}가 비었습니다.`);
      });
    });
  }
  if (q.status === 'current' && q.quarter !== META.currentQuarter) {
    fail('quarter', `현재 분기(${META.currentQuarter})와 status:current(${q.quarter})가 다릅니다.`);
  }
  if (q.status === 'current' && !isIsoDate(q.reviewedAt)) {
    fail('quarter', `${q.quarter}: current 분기에는 reviewedAt이 필요합니다.`);
  }
  if (i > 0 && QUARTERS[i - 1].quarter >= q.quarter) {
    fail('quarter', `분기 정렬이 잘못되었습니다: ${QUARTERS[i - 1].quarter} → ${q.quarter}`);
  }
});
if (currentCount !== 1) fail('quarter', `status:current는 1개여야 합니다 (현재 ${currentCount}개).`);
if (!quarterCodes.has(META.currentQuarter)) fail('quarter', `현재 분기(${META.currentQuarter}) 항목이 없습니다.`);
if (QUARTERS.length < 4) fail('quarter', '분기 항목이 4개 미만입니다.');

/* ── 5) 전환 포인트 ────────────────────────────────── */
const transitions = META.transitionPoints || [];
if (transitions.length < 4) fail('transition', '전환 포인트가 4개 미만입니다.');
const transitionIds = new Set();
transitions.forEach((point, i) => {
  const where = `전환[${i}] ${point.id || ''}`;
  if (!isNonEmptyString(point.id)) fail('transition', `${where}: id가 비었습니다.`);
  if (transitionIds.has(point.id)) fail('transition', `${where}: id 중복`);
  transitionIds.add(point.id);
  if (!['childAge', 'parentAge', 'always'].includes(point.kind)) fail('transition', `${where}: kind(${point.kind})가 잘못되었습니다.`);
  if (!isNonEmptyString(point.title)) fail('transition', `${where}: title이 비었습니다.`);
  if (!isNonEmptyString(point.detail) || point.detail.length < 20) fail('transition', `${where}: detail이 너무 짧습니다.`);
  if (!Array.isArray(point.policyIds) || !point.policyIds.length) fail('transition', `${where}: policyIds가 비었습니다.`);
  else point.policyIds.forEach((id) => { if (!policyIds.has(id)) fail('transition', `${where}: 알 수 없는 정책 ${id}`); });
  if (point.kind === 'parentAge' && typeof point.atAge !== 'number') fail('transition', `${where}: atAge가 없습니다.`);
  if (point.kind === 'childAge') {
    if (!Array.isArray(point.bandIds) || !point.bandIds.length) fail('transition', `${where}: bandIds가 없습니다.`);
    else point.bandIds.forEach((b) => { if (!childAgeIds.has(b)) fail('transition', `${where}: 알 수 없는 나이 구간 ${b}`); });
  }
});

/* ── 6) 연락처 ─────────────────────────────────────── */
(META.contacts || []).forEach((c, i) => {
  if (!isNonEmptyString(c.name)) fail('contacts', `contacts[${i}].name이 비었습니다.`);
  if (!/^[0-9-]{3,}$/.test(c.phone || '')) fail('contacts', `contacts[${i}].phone 형식 오류: ${c.phone}`);
});

/* ── 결과 ─────────────────────────────────────────── */
const summary = `정책 ${POLICIES.length}개 · 체크리스트 ${checklistIds.size}항목 · 분기 ${QUARTERS.length}개 · 전환 포인트 ${transitions.length}개`;

if (warnings.length) {
  console.log(`\n⚠ 경고 ${warnings.length}건`);
  warnings.forEach((w) => console.log(`  - ${w}`));
}

if (errors.length) {
  console.log(`\n✗ 검증 실패: 오류 ${errors.length}건`);
  errors.forEach((e) => console.log(`  - ${e}`));
  console.log(`\n${summary}`);
  process.exit(1);
}

console.log('\n✓ 데이터 검증 통과');
console.log(`  ${summary}`);
console.log(`  현재 분기 ${META.currentQuarter} · 검수 ${META.lastReviewedAt} · 다음 검수 ${META.nextReviewAt}`);
process.exit(0);
