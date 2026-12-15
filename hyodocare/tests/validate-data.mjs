/**
 * 효도케어 — 데이터 검증 테스트
 * 실행: node tests/validate-data.mjs
 *
 * 검사 항목
 *  1) 메타: 분기·검수일 형식, 다음 검수일 = 검수일 + 3개월
 *  2) 정책: 필수 필드, ID 중복, 단계/등급/소득/지역 키 정합성, URL 형식, 표 행 길이
 *  3) 체크리스트: 1~12월, 항목 ID 중복, 정책 ID 연결, 정책별 최소 1회 등장
 *  4) 분기: status 규칙(current 1개), 현재 분기 일치, 정렬, 알림 문구 필수값
 *  5) 전환 포인트: 정책 ID 정합성, 나이/등급 조건
 *  6) 수치: 메타 한도액 표와 정책 표의 금액 일치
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
const stageIds = new Set((META.stages || []).map((s) => s.id));
const gradeIds = new Set((META.gradeTypes || []).map((g) => g.id));
const incomeIds = new Set((META.incomeLevels || []).map((g) => g.id));
const welfareIds = new Set((META.welfareRegions || []).map((r) => r.id));
const nhisIds = new Set((META.nhisRegions || []).map((r) => r.id));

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

if (stageIds.size !== 4) fail('meta', `단계는 4개여야 합니다 (현재 ${stageIds.size}개).`);
if (stageIds.size !== (META.stages || []).length) fail('meta', '단계 ID가 중복되었습니다.');
if (gradeIds.size !== (META.gradeTypes || []).length) fail('meta', '등급 ID가 중복되었습니다.');
if (incomeIds.size !== (META.incomeLevels || []).length) fail('meta', '소득 구간 ID가 중복되었습니다.');
if (welfareIds.size !== (META.welfareRegions || []).length) fail('meta', '복지 지역 ID가 중복되었습니다.');
if (nhisIds.size !== (META.nhisRegions || []).length) fail('meta', '공단 권역 ID가 중복되었습니다.');
['ungraded', 'cognitive', 'mild', 'severe'].forEach((id) => {
  if (!gradeIds.has(id)) fail('meta', `등급 키 누락: ${id}`);
});
['basic', 'discount', 'median140', 'none'].forEach((id) => {
  if (!incomeIds.has(id)) fail('meta', `소득 키 누락: ${id}`);
});
if (!welfareIds.has('other')) warn('meta', "복지 지역에 'other'(전국 공통)가 없습니다.");
if (!META.reporting || !isNonEmptyString(META.reporting.storageHint)) {
  fail('meta', 'reporting.storageHint가 없습니다(제보 안내 문구).');
}
if (!Array.isArray(META.contacts) || META.contacts.length === 0) {
  warn('meta', 'contacts(연락처)가 비었습니다.');
}

/* ── 2) 정책 ───────────────────────────────────────── */
const TIMING_TYPES = new Set(['urgent', 'deadline', 'transition', 'always']);
const DOC_TYPES = new Set(['required', 'conditional', 'check']);
const REGION_TYPES = new Set(['nhis', 'welfare']);
const REQUIRED_STRING_FIELDS = [
  'id',
  'name',
  'stageLabel',
  'timing',
  'summary',
  'benefit',
  'channel',
  'officialUrl',
  'urlLabel',
  'caution',
  'verifiedQuarter'
];

if (POLICIES.length < 16 || POLICIES.length > 20) {
  fail('policies', `정책 수가 16~20개 범위를 벗어났습니다 (현재 ${POLICIES.length}개). 3개월 갱신 지침의 범위를 확인하세요.`);
}

const policyIdSet = new Set();
const referencedInChecklists = new Set();

POLICIES.forEach((policy, index) => {
  const label = policy && policy.id ? policy.id : `#${index}`;

  REQUIRED_STRING_FIELDS.forEach((field) => {
    if (!isNonEmptyString(policy[field])) fail('policies', `${label}: ${field} 값이 비었습니다.`);
  });

  if (policy.id && !/^[a-z0-9_]+$/.test(policy.id)) {
    fail('policies', `${label}: id는 소문자·숫자·밑줄만 사용하세요.`);
  }
  if (policyIdSet.has(policy.id)) fail('policies', `정책 ID 중복: ${policy.id}`);
  policyIdSet.add(policy.id);

  if (!Array.isArray(policy.stageIds) || policy.stageIds.length === 0) {
    fail('policies', `${label}: stageIds가 비었습니다.`);
  } else {
    policy.stageIds.forEach((id) => {
      if (!stageIds.has(id)) fail('policies', `${label}: 알 수 없는 단계 키 ${id}`);
    });
  }

  if (!Array.isArray(policy.gradeTypes) || policy.gradeTypes.length === 0) {
    fail('policies', `${label}: gradeTypes가 비었습니다.`);
  } else {
    policy.gradeTypes.forEach((id) => {
      if (!gradeIds.has(id)) fail('policies', `${label}: 알 수 없는 등급 키 ${id}`);
    });
  }

  if (!Array.isArray(policy.incomeTypes) || policy.incomeTypes.length === 0) {
    fail('policies', `${label}: incomeTypes가 비었습니다.`);
  } else {
    policy.incomeTypes.forEach((id) => {
      if (!incomeIds.has(id)) fail('policies', `${label}: 알 수 없는 소득 키 ${id}`);
    });
  }

  if (!REGION_TYPES.has(policy.regionType)) {
    fail('policies', `${label}: regionType은 nhis 또는 welfare여야 합니다 (현재 ${policy.regionType}).`);
  }
  if (!TIMING_TYPES.has(policy.timingType)) {
    fail('policies', `${label}: timingType이 잘못되었습니다 (${policy.timingType}).`);
  }
  if (!Array.isArray(policy.highlights) || policy.highlights.length === 0) {
    warn('policies', `${label}: highlights가 비었습니다(카드 요약 표시가 빕니다).`);
  }

  if (isNonEmptyString(policy.officialUrl)) {
    if (!policy.officialUrl.startsWith('https://')) {
      fail('policies', `${label}: officialUrl은 https여야 합니다.`);
    } else {
      try {
        const url = new URL(policy.officialUrl);
        if (!url.hostname) fail('policies', `${label}: officialUrl 호스트가 없습니다.`);
      } catch (e) {
        fail('policies', `${label}: officialUrl 형식 오류 (${policy.officialUrl})`);
      }
    }
  }

  if (!Array.isArray(policy.docs) || policy.docs.length === 0) {
    fail('policies', `${label}: 준비 서류(docs)가 비었습니다.`);
  } else {
    policy.docs.forEach((doc, i) => {
      if (!isNonEmptyString(doc.label)) fail('policies', `${label}: docs[${i}].label이 비었습니다.`);
      if (!DOC_TYPES.has(doc.type)) fail('policies', `${label}: docs[${i}].type이 잘못되었습니다 (${doc.type}).`);
    });
    if (!policy.docs.some((doc) => doc.type === 'required')) {
      warn('policies', `${label}: 필수(required) 서류가 하나도 없습니다.`);
    }
  }

  if (!Array.isArray(policy.overlapTags) || policy.overlapTags.length === 0) {
    warn('policies', `${label}: 중복·제한 태그(overlapTags)가 비었습니다.`);
  }

  if (policy.table) {
    if (!isNonEmptyString(policy.table.title)) fail('policies', `${label}: table.title이 비었습니다.`);
    if (!Array.isArray(policy.table.head) || policy.table.head.length === 0) {
      fail('policies', `${label}: table.head가 비었습니다.`);
    }
    if (!Array.isArray(policy.table.rows) || policy.table.rows.length === 0) {
      fail('policies', `${label}: table.rows가 비었습니다.`);
    } else {
      policy.table.rows.forEach((row, r) => {
        if (!Array.isArray(row) || row.length !== policy.table.head.length) {
          fail('policies', `${label}: table.rows[${r}]의 열 수가 head와 다릅니다.`);
        }
        row.forEach((cell) => {
          if (!isNonEmptyString(String(cell))) fail('policies', `${label}: table.rows[${r}]에 빈 칸이 있습니다.`);
        });
      });
    }
  }

  if (policy.verifiedQuarter !== META.currentQuarter) {
    fail('policies', `${label}: verifiedQuarter(${policy.verifiedQuarter})가 현재 분기(${META.currentQuarter})와 다릅니다.`);
  }

  const overrides = policy.localOverrides || {};
  if (!isNonEmptyString(overrides.default)) {
    fail('policies', `${label}: localOverrides.default가 필요합니다.`);
  }
  const expectedRegions = policy.regionType === 'nhis' ? nhisIds : welfareIds;
  expectedRegions.forEach((regionId) => {
    if (!isNonEmptyString(overrides[regionId])) {
      fail('policies', `${label}: localOverrides.${regionId}가 비었습니다.`);
    }
  });
  Object.keys(overrides).forEach((key) => {
    if (key === 'default') return;
    if (!expectedRegions.has(key)) {
      warn('policies', `${label}: localOverrides에 쓰이지 않는 지역 키가 있습니다 (${key}).`);
    }
  });
});

/* ── 3) 체크리스트 ─────────────────────────────────── */
const CHECK_TYPES = new Set(['신청', '서류', '점검', '갱신', '연계']);
const checklistIds = new Set();
const months = Object.keys(CHECKLISTS).map(Number).sort((a, b) => a - b);

if (months.length !== 12) fail('checklists', `1~12월 12개가 모두 있어야 합니다 (현재 ${months.length}개).`);
months.forEach((month, i) => {
  if (month !== i + 1) fail('checklists', `월 키가 1~12 연속이 아닙니다: ${months.join(',')}`);
});

months.forEach((month) => {
  const items = CHECKLISTS[month] || CHECKLISTS[String(month)] || [];
  if (!Array.isArray(items)) {
    fail('checklists', `${month}월 항목이 배열이 아닙니다.`);
    return;
  }
  if (items.length < 3 || items.length > 6) {
    fail('checklists', `${month}월 항목 수가 3~6개를 벗어났습니다 (현재 ${items.length}개).`);
  }
  items.forEach((item, idx) => {
    const label = `${month}월 #${idx + 1}`;
    if (!isNonEmptyString(item.id)) fail('checklists', `${label}: id가 비었습니다.`);
    if (checklistIds.has(item.id)) fail('checklists', `체크리스트 ID 중복: ${item.id}`);
    checklistIds.add(item.id);
    if (!isNonEmptyString(item.text)) fail('checklists', `${label}: text가 비었습니다.`);
    if (typeof item.text === 'string' && item.text.length > 90) {
      warn('checklists', `${label}: 문장이 90자를 넘습니다(카드에서 3줄 이상).`);
    }
    if (!CHECK_TYPES.has(item.type)) fail('checklists', `${label}: type이 잘못되었습니다 (${item.type}).`);
    if (!Array.isArray(item.policyIds) || item.policyIds.length === 0) {
      fail('checklists', `${label}: policyIds가 비었습니다.`);
    } else {
      item.policyIds.forEach((pid) => {
        if (!policyIdSet.has(pid)) fail('checklists', `${label}: 없는 정책 ID ${pid}`);
        referencedInChecklists.add(pid);
      });
    }
  });
});

POLICIES.forEach((policy) => {
  if (!referencedInChecklists.has(policy.id)) {
    warn('policies', `${policy.id}: 월별 체크리스트에서 한 번도 연결되지 않았습니다.`);
  }
});

/* ── 4) 분기 ───────────────────────────────────────── */
const STATUSES = new Set(['past', 'current', 'next']);
const quarterCodes = new Set();
let currentCount = 0;
let previousCode = '';

function quarterSortValue(code) {
  const m = /^(\d{4}) Q([1-4])$/.exec(code || '');
  return m ? Number(m[1]) * 10 + Number(m[2]) : NaN;
}

QUARTERS.forEach((q, index) => {
  const label = q.quarter || `#${index}`;
  if (!/^\d{4} Q[1-4]$/.test(q.quarter || '')) fail('quarterly', `${label}: quarter 형식 오류`);
  if (quarterCodes.has(q.quarter)) fail('quarterly', `분기 코드 중복: ${q.quarter}`);
  quarterCodes.add(q.quarter);
  if (!STATUSES.has(q.status)) fail('quarterly', `${label}: status가 잘못되었습니다 (${q.status}).`);
  if (q.status === 'current') currentCount += 1;
  if (!isNonEmptyString(q.label)) fail('quarterly', `${label}: label이 비었습니다.`);
  if (!isNonEmptyString(q.title)) fail('quarterly', `${label}: title이 비었습니다.`);

  if (q.status === 'next') {
    if (q.reviewedAt !== null && !isIsoDate(q.reviewedAt)) {
      fail('quarterly', `${label}: next 분기의 reviewedAt은 null 또는 날짜여야 합니다.`);
    }
  } else if (!isIsoDate(q.reviewedAt)) {
    fail('quarterly', `${label}: reviewedAt 형식 오류 (${q.reviewedAt}).`);
  }

  if (!Array.isArray(q.updates) || q.updates.length === 0) {
    fail('quarterly', `${label}: updates가 비었습니다.`);
  } else {
    q.updates.forEach((u, i) => {
      if (!isNonEmptyString(u.text)) fail('quarterly', `${label}: updates[${i}].text가 비었습니다.`);
      if (!Array.isArray(u.policyIds) || u.policyIds.length === 0) {
        fail('quarterly', `${label}: updates[${i}].policyIds가 비었습니다.`);
      } else {
        u.policyIds.forEach((pid) => {
          if (!policyIdSet.has(pid)) fail('quarterly', `${label}: updates[${i}]에 없는 정책 ID ${pid}`);
        });
      }
    });
  }

  if (!Array.isArray(q.pushes) || q.pushes.length === 0) {
    fail('quarterly', `${label}: pushes가 비었습니다.`);
  } else {
    q.pushes.forEach((p, i) => {
      ['target', 'title', 'body'].forEach((field) => {
        if (!isNonEmptyString(p[field])) fail('quarterly', `${label}: pushes[${i}].${field}가 비었습니다.`);
      });
      if (typeof p.body === 'string' && p.body.length > 90) {
        warn('quarterly', `${label}: pushes[${i}].body가 90자를 넘습니다(알림 미리보기가 길어집니다).`);
      }
    });
  }

  const value = quarterSortValue(q.quarter);
  if (previousCode && value <= quarterSortValue(previousCode)) {
    fail('quarterly', `분기가 오래된 순으로 정렬되지 않았습니다 (${previousCode} → ${q.quarter}).`);
  }
  previousCode = q.quarter;
});

if (currentCount !== 1) fail('quarterly', `status가 'current'인 분기는 정확히 1개여야 합니다 (현재 ${currentCount}개).`);
const currentQuarter = QUARTERS.find((q) => q.status === 'current');
if (currentQuarter && currentQuarter.quarter !== META.currentQuarter) {
  fail('quarterly', `current 분기(${currentQuarter.quarter})가 META.currentQuarter(${META.currentQuarter})와 다릅니다.`);
}
const lastQuarter = QUARTERS[QUARTERS.length - 1];
if (lastQuarter && lastQuarter.status === 'current') {
  fail('quarterly', '다음 분기(next) 항목이 없습니다. 3개월 갱신 대비 항목을 추가하세요.');
}

/* ── 5) 전환 포인트 ───────────────────────────────── */
const transitionIds = new Set();
const transitions = META.transitionPoints || [];
if (transitions.length === 0) fail('transitions', 'transitionPoints가 비었습니다.');

transitions.forEach((point, index) => {
  const label = point.id || `#${index}`;
  if (!isNonEmptyString(point.id)) fail('transitions', `${label}: id가 비었습니다.`);
  if (transitionIds.has(point.id)) fail('transitions', `전환 포인트 ID 중복: ${point.id}`);
  transitionIds.add(point.id);
  if (!isNonEmptyString(point.title)) fail('transitions', `${label}: title이 비었습니다.`);
  if (!isNonEmptyString(point.detail)) fail('transitions', `${label}: detail이 비었습니다.`);
  if (!Array.isArray(point.policyIds) || point.policyIds.length === 0) {
    fail('transitions', `${label}: policyIds가 비었습니다.`);
  } else {
    point.policyIds.forEach((pid) => {
      if (!policyIdSet.has(pid)) fail('transitions', `${label}: 없는 정책 ID ${pid}`);
    });
    if (new Set(point.policyIds).size !== point.policyIds.length) {
      fail('transitions', `${label}: policyIds에 중복이 있습니다.`);
    }
  }
  if (point.kind === 'age') {
    if (typeof point.atAge !== 'number' || point.atAge <= 0) fail('transitions', `${label}: atAge가 필요합니다.`);
  } else if (point.kind === 'grade') {
    if (!Array.isArray(point.gradeIds) || point.gradeIds.length === 0) {
      fail('transitions', `${label}: gradeIds가 필요합니다.`);
    } else {
      point.gradeIds.forEach((gid) => {
        if (!gradeIds.has(gid)) fail('transitions', `${label}: 알 수 없는 등급 키 ${gid}`);
      });
    }
  } else {
    fail('transitions', `${label}: kind는 age 또는 grade여야 합니다.`);
  }
});

/* ── 6) 수치 정합성 ────────────────────────────────── */
const limits = META.ltc2026 && META.ltc2026.homeMonthlyLimit;
if (!limits) {
  fail('numbers', 'META.ltc2026.homeMonthlyLimit이 없습니다.');
} else {
  const rows = (META.ltc2026.homeLimitRows || []).map((row) => Number(String(row[1]).replace(/[^\d]/g, '')));
  const expected = [limits.grade1, limits.grade2, limits.grade3, limits.grade4, limits.grade5, limits.cognitive];
  if (rows.length !== expected.length) {
    fail('numbers', 'homeLimitRows 행 수가 등급 수와 다릅니다.');
  } else {
    expected.forEach((value, i) => {
      if (rows[i] !== value) fail('numbers', `homeLimitRows[${i}] 금액(${rows[i]})이 homeMonthlyLimit(${value})과 다릅니다.`);
    });
  }
  const ltcHome = POLICIES.find((p) => p.id === 'ltc_home');
  if (ltcHome) {
    const text = `${ltcHome.benefit} ${(ltcHome.table && ltcHome.table.rows ? ltcHome.table.rows.flat().join(' ') : '')}`;
    if (!text.includes('2,512,900')) fail('numbers', 'ltc_home 정책 본문에 1등급 한도(2,512,900)가 보이지 않습니다.');
    if (!text.includes('676,320')) fail('numbers', 'ltc_home 정책 본문에 인지지원등급 한도(676,320)가 보이지 않습니다.');
  }
}

if (!META.ltc2026 || !META.ltc2026.welfareEquipYearLimit) {
  fail('numbers', '복지용구 연 한도(welfareEquipYearLimit)가 없습니다.');
}
if (!META.copay2026 || !META.copay2026.normal || META.copay2026.normal.home !== 15) {
  fail('numbers', 'copay2026.normal.home은 15여야 합니다.');
}
const median = META.medianIncome && META.medianIncome.households;
if (!median || median[1] !== 2564238) {
  warn('numbers', '2026년 기준중위소득 1인 가구 값이 예상(2,564,238)과 다릅니다. 새해 고시 반영 여부를 확인하세요.');
}

/* ── 결과 ─────────────────────────────────────────── */
const summary = [
  `정책 ${POLICIES.length}개 · 체크리스트 ${checklistIds.size}항목 · 분기 ${QUARTERS.length}개 · 전환 포인트 ${transitions.length}개`
];

if (warnings.length) {
  console.log(`\n⚠ 경고 ${warnings.length}건`);
  warnings.forEach((w) => console.log(`  - ${w}`));
}

if (errors.length) {
  console.log(`\n✗ 검증 실패: 오류 ${errors.length}건`);
  errors.forEach((e) => console.log(`  - ${e}`));
  console.log(`\n${summary.join('\n')}`);
  process.exit(1);
}

console.log('\n✓ 데이터 검증 통과');
console.log(`  ${summary[0]}`);
console.log(`  현재 분기 ${META.currentQuarter} · 검수 ${META.lastReviewedAt} · 다음 검수 ${META.nextReviewAt}`);
process.exit(0);
