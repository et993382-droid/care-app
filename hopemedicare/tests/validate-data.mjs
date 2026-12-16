#!/usr/bin/env node
/**
 * 희망메디케어 데이터 검증
 *   실행: node tests/validate-data.mjs   (또는 npm test)
 *
 * 검증 항목
 *  1) 메타(분기·검수일·단계·질환·소득·지역·기한 규칙·기준중위소득)
 *  2) 정책 필수 필드, ID 중복, 단계/질환/소득 키 정합성, 링크·서류·표 구조, 지역 문구 4종
 *  3) 월별 체크리스트 12개월 무결성과 정책 ID 연결
 *  4) 분기 데이터(현재 1개)·검수 이력·다음 후보
 *  5) 저장소 구성(index.html 스크립트 로딩, 문서 존재, XSS 이스케이프 사용)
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
const { QUARTERS, REVIEW_LOG, NEXT_CANDIDATES } = require(path.join(ROOT, 'data/quarterly.js'));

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
const DISEASE_IDS = META.diseaseTypes.map((d) => d.id);
const INCOME_IDS = META.incomeLevels.map((i) => i.id);
const REGION_IDS = META.regions.map((r) => r.id);
const POLICY_IDS = new Set(POLICIES.map((p) => p.id));
const DOC_TYPES = ['required', 'conditional', 'check'];
const TIMING_TYPES = ['always', 'urgent', 'deadline', 'transition'];
const ESTIMATE_KINDS = ['cash', 'refund', 'rate', 'service'];
const CHECK_TYPES = ['신청', '서류', '점검', '업데이트'];
const QUARTER_STATUSES = ['past', 'current', 'next'];

// ── 1) 메타 ────────────────────────────────────────────────
ok(/^\d{4} Q[1-4]$/.test(META.currentQuarter), `META.currentQuarter 형식: ${META.currentQuarter}`);
nonEmpty(META.currentQuarterLabel, 'META.currentQuarterLabel', 4);
nonEmpty(META.tagline, 'META.tagline', 8);
nonEmpty(META.disclaimer, 'META.disclaimer', 20);
eq(META.reviewCycleMonths, 3, 'META.reviewCycleMonths는 3이어야 함');
const lastReviewed = new Date(META.lastReviewedAt);
const nextReview = new Date(META.nextReviewAt);
ok(!Number.isNaN(lastReviewed.getTime()), `META.lastReviewedAt 날짜 형식: ${META.lastReviewedAt}`);
ok(!Number.isNaN(nextReview.getTime()), `META.nextReviewAt 날짜 형식: ${META.nextReviewAt}`);
ok(nextReview > lastReviewed, 'META.nextReviewAt은 lastReviewedAt 이후여야 함');
const monthGap = (nextReview.getFullYear() - lastReviewed.getFullYear()) * 12 + (nextReview.getMonth() - lastReviewed.getMonth());
eq(monthGap, META.reviewCycleMonths, '검수 주기(3개월)와 last/next 날짜가 일치해야 함');

eq(STAGE_IDS.join(','), 'stage1,stage2,stage3,stage4', '치료 단계 4개 확인');
eq(DISEASE_IDS.length, 4, '질환 구분 4개 확인');
ok(INCOME_IDS.includes('medical_aid') && INCOME_IDS.includes('general'), '소득 구간에 의료급여·일반 포함');
eq(REGION_IDS.join(','), 'seoul,metro,small,online', '지역 4개 확인');

Object.keys(META.medianIncome2026).forEach((n) => {
  ok(isInt(META.medianIncome2026[n]) && META.medianIncome2026[n] > 0, `기준중위소득 ${n}인 값이 양의 정수`);
});
ok(
  META.medianIncome2026[3] * 1.4 >= 7500000 && META.medianIncome2026[3] * 1.4 <= 7510000,
  '3인 가구 140% 값이 2026년 기준(약 750만 원)과 맞는지'
);

META.deadlineRules.forEach((rule) => {
  ok(POLICY_IDS.has(rule.policyId), `기한 규칙 ${rule.id}의 policyId가 존재해야 함 (${rule.policyId})`);
  ok(['diagnosis', 'discharge'].includes(rule.base), `기한 규칙 ${rule.id}의 base 값`);
  ok(isInt(rule.days) && rule.days > 0, `기한 규칙 ${rule.id}의 days`);
  nonEmpty(rule.okText, `기한 규칙 ${rule.id} okText`, 5);
  nonEmpty(rule.missText, `기한 규칙 ${rule.id} missText`, 5);
});
ok(META.deadlineRules.some((r) => r.days === 30), '산정특례 30일 규칙 포함');
ok(META.deadlineRules.some((r) => r.days === 180), '재난적 의료비 180일 규칙 포함');
STAGE_IDS.forEach((id) => {
  ok(META.stageReminders[id], `단계 ${id} 기본 안내 문구 존재`);
});

// ── 2) 정책 ────────────────────────────────────────────────
ok(POLICIES.length >= 16 && POLICIES.length <= 18, `정책 개수 16~18개 (현재 ${POLICIES.length})`);
eq(new Set(POLICIES.map((p) => p.id)).size, POLICIES.length, '정책 ID 중복 없음');

const forbiddenTags = /<\s*\/?\s*[a-zA-Z][^>]*>/;
function plainText(value, label) {
  if (typeof value !== 'string') return;
  ok(!forbiddenTags.test(value), `${label}에 HTML 태그가 없어야 함(텍스트로만 저장)`);
  ok(!value.includes('javascript:'), `${label}에 javascript: URL 금지`);
}

POLICIES.forEach((policy) => {
  const tag = `[${policy.id}]`;
  nonEmpty(policy.name, `${tag} name`, 2);
  nonEmpty(policy.summary, `${tag} summary`, 20);
  nonEmpty(policy.benefit, `${tag} benefit`, 20);
  nonEmpty(policy.filterTag, `${tag} filterTag`, 5);
  nonEmpty(policy.timing, `${tag} timing`, 2);
  nonEmpty(policy.stageLabel, `${tag} stageLabel`, 2);
  nonEmpty(policy.channel, `${tag} channel`, 5);
  nonEmpty(policy.phone, `${tag} phone`, 3);
  nonEmpty(policy.caution, `${tag} caution`, 20);
  nonEmpty(policy.overlap, `${tag} overlap`, 10);
  eq(policy.verifiedQuarter, META.currentQuarter, `${tag} verifiedQuarter이 기준 분기와 같아야 함`);
  ok(Array.isArray(policy.categories) && policy.categories.length > 0, `${tag} categories`);
  ok(TIMING_TYPES.includes(policy.timingType), `${tag} timingType 값`);

  ok(Array.isArray(policy.stages) && policy.stages.length > 0, `${tag} stages 존재`);
  policy.stages.forEach((s) => ok(STAGE_IDS.includes(s), `${tag} 알 수 없는 단계: ${s}`));

  ok(Array.isArray(policy.diseaseTypes) && policy.diseaseTypes.length > 0, `${tag} diseaseTypes 존재`);
  policy.diseaseTypes.forEach((d) => ok(DISEASE_IDS.includes(d), `${tag} 알 수 없는 질환: ${d}`));

  ok(Array.isArray(policy.incomeTypes) && policy.incomeTypes.length > 0, `${tag} incomeTypes 존재`);
  policy.incomeTypes.forEach((i) => ok(INCOME_IDS.includes(i), `${tag} 알 수 없는 소득 구간: ${i}`));

  ok(['national', 'local'].includes(policy.regionType), `${tag} regionType 값`);

  const est = policy.estimate || {};
  ok(ESTIMATE_KINDS.includes(est.kind), `${tag} estimate.kind 값`);
  ok(typeof est.max === 'number' && est.max >= 0, `${tag} estimate.max는 0 이상 숫자`);
  nonEmpty(est.unit, `${tag} estimate.unit`, 2);
  ok(est.kind !== 'cash' || est.max > 0, `${tag} cash형은 max가 0보다 커야 함`);

  ok(Array.isArray(policy.docs) && policy.docs.length >= 3, `${tag} 준비 서류 3개 이상`);
  policy.docs.forEach((doc, idx) => {
    ok(DOC_TYPES.includes(doc.type), `${tag} docs[${idx}].type 값`);
    nonEmpty(doc.text, `${tag} docs[${idx}].text`, 5);
    plainText(doc.text, `${tag} docs[${idx}].text`);
  });

  ok(Array.isArray(policy.links) && policy.links.length >= 1, `${tag} 공식 링크 1개 이상`);
  policy.links.forEach((link, idx) => {
    ok(/^https:\/\//.test(link.url), `${tag} links[${idx}]는 https URL`);
    nonEmpty(link.label, `${tag} links[${idx}].label`, 3);
  });

  ['seoul', 'metro', 'small', 'online'].forEach((region) => {
    const text = (policy.localOverrides || {})[region];
    ok(typeof text === 'string' && text.trim().length >= 15, `${tag} localOverrides.${region} 문구(15자 이상)`);
    plainText(text, `${tag} localOverrides.${region}`);
  });

  [policy.summary, policy.benefit, policy.caution, policy.overlap, policy.channel].forEach((text, idx) => {
    plainText(text, `${tag} 본문 텍스트 ${idx}`);
  });

  if (policy.table) {
    ok(Array.isArray(policy.table.head) && policy.table.head.length >= 2, `${tag} table.head`);
    ok(Array.isArray(policy.table.rows) && policy.table.rows.length >= 1, `${tag} table.rows`);
    nonEmpty(policy.table.title, `${tag} table.title`, 5);
    policy.table.rows.forEach((row, idx) => {
      eq(row.length, policy.table.head.length, `${tag} table.rows[${idx}] 열 수가 head와 같아야 함`);
      row.forEach((cell) => ok(typeof cell === 'string' && cell.length > 0, `${tag} table.rows[${idx}] 빈 셀 없음`));
    });
  }
  if (policy.table2) {
    ok(Array.isArray(policy.table2.head) && policy.table2.head.length >= 2, `${tag} table2.head`);
    policy.table2.rows.forEach((row, idx) => {
      eq(row.length, policy.table2.head.length, `${tag} table2.rows[${idx}] 열 수`);
    });
  }
});

// 필수 제도 포함 여부 — 2026년 핵심 제도가 빠지지 않았는지
const requiredIds = [
  'special_copay',
  'catastrophic_med',
  'rare_med_support',
  'cancer_med_support',
  'child_cancer_support',
  'copay_ceiling',
  'medical_aid',
  'cha_sangwi',
  'emergency_welfare',
  'hospice',
  'integrated_nursing',
  'family_care_leave',
  'tax_relief',
  'indemnity_insurance'
];
requiredIds.forEach((id) => ok(POLICY_IDS.has(id), `핵심 제도 포함: ${id}`));

// 소아암 항목은 만 18세 기준, 호스피스는 소아 포함 문구 확인
const childCancer = POLICIES.find((p) => p.id === 'child_cancer_support');
ok(childCancer && childCancer.benefit.includes('18세'), '소아암 항목에 만 18세 기준 명시');
const hospice = POLICIES.find((p) => p.id === 'hospice');
ok(hospice && hospice.summary.includes('소아'), '호스피스 항목에 소아·청소년 완화의료 언급');
const rare = POLICIES.find((p) => p.id === 'rare_med_support');
ok(rare && rare.caution.includes('1,413'), '희귀질환 의료비 2026 대상질환 수(1,413) 명시');
const copay = POLICIES.find((p) => p.id === 'special_copay');
ok(copay && copay.benefit.includes('7%'), '산정특례 2026년 12월 7% 반영');

// ── 3) 체크리스트 ──────────────────────────────────────────
for (let month = 1; month <= 12; month += 1) {
  const items = CHECKLISTS[month];
  ok(Array.isArray(items) && items.length >= 2, `${month}월 체크리스트 2개 이상`);
  (items || []).forEach((item, idx) => {
    nonEmpty(item.text, `${month}월 항목 ${idx} text`, 10);
    ok(CHECK_TYPES.includes(item.type), `${month}월 항목 ${idx} type 값(${item.type})`);
    ok(POLICY_IDS.has(item.policyId), `${month}월 항목 ${idx} policyId 연결(${item.policyId})`);
    plainText(item.text, `${month}월 항목 ${idx} text`);
  });
}
eq(Object.keys(CHECKLISTS).length, 12, '체크리스트는 12개월');

// ── 4) 분기 ────────────────────────────────────────────────
ok(QUARTERS.length >= 4, `분기 데이터 4개 이상 (현재 ${QUARTERS.length})`);
eq(new Set(QUARTERS.map((q) => q.quarter)).size, QUARTERS.length, '분기 키 중복 없음');
eq(QUARTERS.filter((q) => q.status === 'current').length, 1, '현재 분기는 정확히 1개');
const current = QUARTERS.find((q) => q.status === 'current');
eq(current.quarter, META.currentQuarter, '현재 분기가 META.currentQuarter와 일치');
QUARTERS.forEach((q) => {
  ok(/^\d{4} Q[1-4]$/.test(q.quarter), `분기 키 형식: ${q.quarter}`);
  ok(QUARTER_STATUSES.includes(q.status), `${q.quarter} status 값`);
  nonEmpty(q.title, `${q.quarter} title`, 5);
  ok(Array.isArray(q.updates) && q.updates.length >= 2, `${q.quarter} updates 2개 이상`);
  ok(Array.isArray(q.pushes) && q.pushes.length >= 1, `${q.quarter} pushes 1개 이상`);
  q.pushes.forEach((push, idx) => {
    nonEmpty(push.target, `${q.quarter} pushes[${idx}].target`, 2);
    nonEmpty(push.title, `${q.quarter} pushes[${idx}].title`, 5);
    nonEmpty(push.body, `${q.quarter} pushes[${idx}].body`, 10);
    plainText(push.body, `${q.quarter} pushes[${idx}].body`);
  });
});
ok(QUARTERS.some((q) => q.status === 'next'), '다음 분기 데이터 존재');
eq(REVIEW_LOG[0].date, META.lastReviewedAt, '검수 이력 최신 날짜가 lastReviewedAt과 일치');
REVIEW_LOG.forEach((log, idx) => {
  ok(!Number.isNaN(new Date(log.date).getTime()), `검수 이력 ${idx} 날짜 형식`);
  nonEmpty(log.version, `검수 이력 ${idx} version`, 3);
  nonEmpty(log.note, `검수 이력 ${idx} note`, 10);
});
ok(Array.isArray(NEXT_CANDIDATES) && NEXT_CANDIDATES.length >= 1, '다음 검수 후보 목록 존재');

// ── 5) 저장소 구성 ─────────────────────────────────────────
const indexHtml = readFileSync(path.join(ROOT, 'index.html'), 'utf8');
['data/meta.js', 'data/policies.js', 'data/checklists.js', 'data/quarterly.js', 'src/app.js'].forEach((file) => {
  ok(indexHtml.includes(file), `index.html이 ${file}을 불러와야 함`);
  ok(existsSync(path.join(ROOT, file)), `${file} 파일 존재`);
});
ok(indexHtml.includes('lang="ko"'), 'index.html lang="ko"');
ok(indexHtml.includes('max-width: 430px') || indexHtml.includes('styles.css'), '430px 모바일 셸 스타일 연결');
ok(indexHtml.includes('aria-live'), 'index.html에 aria-live 영역 존재');
ok(indexHtml.includes('role="dialog"'), '바텀시트가 dialog 역할 사용');
ok(!/<script[^>]+src="https?:/.test(indexHtml), '외부 CDN 스크립트 없이 동작(오프라인 file:// 대응)');

const stylesCss = readFileSync(path.join(ROOT, 'src/styles.css'), 'utf8');
ok(stylesCss.includes('max-width: 430px'), 'styles.css에 430px 셸');
ok(stylesCss.includes(':focus-visible'), 'styles.css에 키보드 포커스 스타일');
ok(stylesCss.includes('prefers-reduced-motion'), 'styles.css에 동작 줄이기 대응');
ok(stylesCss.includes('--accent: #1c6b6b'), '앱 고유색(--accent) 유지');

const appJs = readFileSync(path.join(ROOT, 'src/app.js'), 'utf8');
['ESC_MAP', 'function esc(', 'localStorage', 'aria-pressed', 'keydown', 'Escape', 'new Date()', '날짜'].forEach((token) => {
  ok(appJs.includes(token), `app.js에 ${token} 포함`);
});
ok(appJs.includes('truncate') && appJs.includes('fmtWon'), 'app.js에 표시 도우미 존재');
ok((appJs.match(/esc\(/g) || []).length > 60, 'app.js가 동적 텍스트를 esc()로 이스케이프(60회 이상)');
['esc(report.content)', 'esc(report.region)', 'esc(report.policy)', 'esc(memoOf(policy.id))', 'esc(policy.caution)'].forEach((sink) => {
  ok(appJs.includes(sink), `사용자 입력·원문 데이터가 esc()를 거쳐 출력됨: ${sink}`);
});
ok(!/\$\{[^}]*(report|memo|search)/.test(appJs), '템플릿 리터럴로 원문을 직접 넣지 않음');
ok(!appJs.includes('document.write'), 'document.write 사용 금지');
ok(appJs.includes('textContent'), '텍스트는 textContent로도 출력');

['README.md', 'QUARTERLY_UPDATE_GUIDE.md', 'docs/SOURCES.md'].forEach((file) => {
  ok(existsSync(path.join(ROOT, file)), `${file} 문서 존재`);
});

// ── 결과 ──────────────────────────────────────────────────
if (failures.length) {
  console.error(`\n✗ 실패 ${failures.length}건 / 통과 ${passed}건\n`);
  failures.forEach((msg, idx) => console.error(`  ${idx + 1}. ${msg}`));
  process.exit(1);
}
console.log(`✓ 희망메디케어 데이터 검증 통과 (${passed}개 항목)`);
console.log(`  · 정책 ${POLICIES.length}개 / 체크리스트 12개월 / 분기 ${QUARTERS.length}개 / 검수 이력 ${REVIEW_LOG.length}건`);
