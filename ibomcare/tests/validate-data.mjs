/**
 * 아이봄케어 — 데이터 검증 테스트
 * 실행: node tests/validate-data.mjs
 *
 * 검사 항목
 *  1) 메타: 분기·검수일 형식, 다음 검수일 = 검수일 + 3개월, 단계·조건 키
 *  2) 정책: 필수 필드, ID 중복, 단계/가구/보육/소득/지역 키 정합성, URL 형식, 표 행 길이
 *  3) 체크리스트: 1~12월, 항목 ID 중복, 정책 ID 연결, 정책별 최소 1회 등장
 *  4) 분기: status 규칙(current 1개), 현재 분기 일치, 정렬, 알림 문구 필수값
 *  5) D-Day 규칙: 정책 ID 정합성, 조건 종류, 기준값
 *  6) 수치: 메타 금액과 정책 본문·표의 금액 일치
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
const workIds = new Set((META.workTypes || []).map((w) => w.id));
const careIds = new Set((META.careTypes || []).map((c) => c.id));
const incomeIds = new Set((META.incomeLevels || []).map((i) => i.id));
const regionIds = new Set((META.regions || []).map((r) => r.id));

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
if (workIds.size !== 2) fail('meta', `가구 형태는 2개여야 합니다 (현재 ${workIds.size}개).`);
if (!workIds.has('dual') || !workIds.has('single')) fail('meta', "가구 형태 키는 'dual'·'single'이어야 합니다.");
if (!careIds.has('home') || !careIds.has('facility')) fail('meta', "보육 형태 키는 'home'·'facility'이어야 합니다.");
['basic', 'median150', 'general'].forEach((id) => {
  if (!incomeIds.has(id)) fail('meta', `소득 키 누락: ${id}`);
});
['seoul', 'gyeonggi', 'nonmetro', 'depop'].forEach((id) => {
  if (!regionIds.has(id)) fail('meta', `지역 키 누락: ${id}`);
});
if (!Array.isArray(META.birthOrders) || META.birthOrders.length !== 3) {
  fail('meta', 'birthOrders(첫째·둘째·셋째 이상)가 3개여야 합니다.');
}
if (!META.reporting || !isNonEmptyString(META.reporting.storageHint)) {
  fail('meta', 'reporting.storageHint가 없습니다(제보 안내 문구).');
}
if (!Array.isArray(META.contacts) || META.contacts.length === 0) {
  warn('meta', 'contacts(연락처)가 비었습니다.');
}

/* ── 2) 정책 ───────────────────────────────────────── */
const TIMING_TYPES = new Set(['urgent', 'deadline', 'transition', 'always']);
const DOC_TYPES = new Set(['required', 'conditional', 'check']);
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

  ['stageIds', 'workTypes', 'careTypes', 'incomeTypes'].forEach((field) => {
    if (!Array.isArray(policy[field]) || policy[field].length === 0) {
      fail('policies', `${label}: ${field}가 비었습니다.`);
    }
  });
  (policy.stageIds || []).forEach((id) => {
    if (!stageIds.has(id)) fail('policies', `${label}: 알 수 없는 단계 키 ${id}`);
  });
  (policy.workTypes || []).forEach((id) => {
    if (!workIds.has(id)) fail('policies', `${label}: 알 수 없는 가구 키 ${id}`);
  });
  (policy.careTypes || []).forEach((id) => {
    if (!careIds.has(id)) fail('policies', `${label}: 알 수 없는 보육 키 ${id}`);
  });
  (policy.incomeTypes || []).forEach((id) => {
    if (!incomeIds.has(id)) fail('policies', `${label}: 알 수 없는 소득 키 ${id}`);
  });

  if (!TIMING_TYPES.has(policy.timingType)) {
    fail('policies', `${label}: timingType이 잘못되었습니다 (${policy.timingType}).`);
  }
  if (!Array.isArray(policy.highlights) || policy.highlights.length === 0) {
    warn('policies', `${label}: highlights가 비었습니다(카드 요약 표시가 빕니다).`);
  } else if (policy.highlights.length > 3) {
    warn('policies', `${label}: highlights가 4개 이상입니다(카드에는 3개만 표시).`);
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
  regionIds.forEach((regionId) => {
    if (!isNonEmptyString(overrides[regionId])) {
      fail('policies', `${label}: localOverrides.${regionId}가 비었습니다.`);
    }
  });
  Object.keys(overrides).forEach((key) => {
    if (key === 'default') return;
    if (!regionIds.has(key)) {
      warn('policies', `${label}: localOverrides에 쓰이지 않는 지역 키가 있습니다 (${key}).`);
    }
  });

  if (typeof policy.summary === 'string' && policy.summary.length > 70) {
    warn('policies', `${label}: summary가 70자를 넘습니다(카드 4줄 이상).`);
  }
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
    if (typeof item.text === 'string' && item.text.length > 60) {
      warn('checklists', `${label}: 문장이 60자를 넘습니다(카드에서 3줄 이상).`);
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
    fail('quarterly', `분기가 오래된 순으로 정렬되지 않았습니다 (${previousCode} → ${q.quarter})`);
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
if (currentQuarter && currentQuarter.reviewedAt !== META.lastReviewedAt) {
  warn('quarterly', `current 분기 검수일(${currentQuarter.reviewedAt})이 lastReviewedAt(${META.lastReviewedAt})과 다릅니다.`);
}

/* ── 5) D-Day 규칙 ─────────────────────────────────── */
const deadlineIds = new Set();
const deadlines = META.deadlines || [];
if (deadlines.length === 0) fail('deadlines', 'deadlines(D-Day 규칙)가 비었습니다.');
const WHEN_TYPES = new Set(['week', 'dueMinus', 'duePlus', 'birthPlusMonths', 'childYears']);
const NEEDS = new Set(['pregnancy', 'child', 'any']);

deadlines.forEach((rule, index) => {
  const label = rule.id || `#${index}`;
  if (!isNonEmptyString(rule.id)) fail('deadlines', `${label}: id가 비었습니다.`);
  if (deadlineIds.has(rule.id)) fail('deadlines', `D-Day 규칙 ID 중복: ${rule.id}`);
  deadlineIds.add(rule.id);
  if (!isNonEmptyString(rule.title)) fail('deadlines', `${label}: title이 비었습니다.`);
  if (!isNonEmptyString(rule.detail)) fail('deadlines', `${label}: detail이 비었습니다.`);
  if (!NEEDS.has(rule.need)) fail('deadlines', `${label}: need가 잘못되었습니다 (${rule.need}).`);
  if (!rule.when || !WHEN_TYPES.has(rule.when.type)) {
    fail('deadlines', `${label}: when.type이 잘못되었습니다.`);
  } else if (typeof rule.when.value !== 'number' || rule.when.value < 0) {
    fail('deadlines', `${label}: when.value가 숫자가 아닙니다.`);
  }
  if (!Array.isArray(rule.policyIds) || rule.policyIds.length === 0) {
    fail('deadlines', `${label}: policyIds가 비었습니다.`);
  } else {
    rule.policyIds.forEach((pid) => {
      if (!policyIdSet.has(pid)) fail('deadlines', `${label}: 없는 정책 ID ${pid}`);
    });
    if (new Set(rule.policyIds).size !== rule.policyIds.length) {
      fail('deadlines', `${label}: policyIds에 중복이 있습니다.`);
    }
  }
});

if (!deadlines.some((r) => r.need === 'pregnancy')) warn('deadlines', '임신 중에만 뜨는 D-Day 규칙이 없습니다.');
if (!deadlines.some((r) => r.when && r.when.type === 'duePlus')) warn('deadlines', '출생 후 기한(duePlus) 규칙이 없습니다.');

/* ── 6) 수치 정합성 ────────────────────────────────── */
const caps = META.caps || {};

if (caps.parentBenefit?.age0 !== 1000000 || caps.parentBenefit?.age1 !== 500000) {
  fail('numbers', '부모급여 금액(0세 100만·1세 50만)이 2026년 기준과 다릅니다.');
}
if (caps.daycareFee?.age0 !== 584000 || caps.daycareFee?.age1 !== 515000 || caps.daycareFee?.age2 !== 426000) {
  fail('numbers', '2026년 보육료 단가(0세 584,000·1세 515,000·2세 426,000)와 meta 값이 다릅니다.');
}
if (caps.childAllowance !== 100000) fail('numbers', '아동수당 기본 금액이 100,000원이 아닙니다.');
if (caps.firstMeeting?.first !== 2000000 || caps.firstMeeting?.second !== 3000000) {
  fail('numbers', '첫만남이용권 금액(200만·300만)이 다릅니다.');
}
if (caps.voucherSingle !== 1000000 || caps.voucherMulti !== 1400000) {
  fail('numbers', '임신·출산 진료비 바우처(100만·140만)가 다릅니다.');
}
if (caps.parentalLeave?.m1to3 !== 2500000) fail('numbers', '육아휴직 첫 3개월 상한(250만)이 다릅니다.');
if (caps.sixPlusSix?.length !== 6 || caps.sixPlusSix[5] !== 4500000) {
  fail('numbers', '6+6 부모육아휴직제 상한 배열(6개월, 마지막 450만)이 다릅니다.');
}
if (caps.birthLeave?.d90 !== 6600000) fail('numbers', '출산전후휴가 상한(90일 660만)이 다릅니다.');
if (caps.spouseLeave !== 1684210) fail('numbers', '배우자 출산휴가 급여 상한(1,684,210)이 다릅니다.');

// 정책 본문·표에 대표 금액이 실제로 들어 있는지
function policyText(id) {
  const p = POLICIES.find((x) => x.id === id);
  if (!p) {
    fail('numbers', `정책을 찾을 수 없습니다: ${id}`);
    return '';
  }
  return [
    p.summary,
    p.benefit,
    p.caution,
    ...(p.highlights || []),
    ...(p.table && p.table.rows ? p.table.rows.flat() : [])
  ].join(' ');
}

const checks = [
  ['parent_benefit', '41만 6천 원', '만 0세 어린이집 차액'],
  ['parent_benefit', '100만 원', '부모급여 0세'],
  ['first_meeting', '300만 원', '둘째 이상 첫만남'],
  ['child_allowance', '10만 5천 원', '비수도권 아동수당'],
  ['child_allowance', '12만 원', '인구감소 특별지역'],
  ['postpartum_care', '100만 2천 원', '산모신생아 표준형 정부지원'],
  ['premature', '2,000만 원', '미숙아 1kg 미만'],
  ['seoul_preg_postpartum', '150만 원', '셋째 산후조리경비'],
  ['parental_leave', '450만 원', '6+6 6개월째'],
  ['work_reduction', '250만 원', '단축 급여 최초 10시간'],
  ['childcare_fee', '58만 4천 원', '0세 보육료'],
  ['multi_child', '1만 6천 원', '전기요금 월 한도'],
  ['idolbom', '12,790원', '아이돌봄 시간당 요금'],
  ['diaper_formula', '11만 원', '조제분유 월 지원'],
  ['birth_leave', '168만 4,210원', '배우자 출산휴가 상한'],
  ['maternity_voucher', '140만 원', '다태아 진료비'],
  ['infertility', '110만 원', '신선배아 상한'],
  ['high_risk', '300만 원', '고위험 임산부 한도'],
  ['preg_work', '336,840원', '난임휴가 4일 상한'],
  ['preg_supplement', '5개월분', '철분제 지원량']
];

checks.forEach(([id, needle, note]) => {
  const text = policyText(id);
  if (text && text.indexOf(needle) === -1) {
    fail('numbers', `${id} 본문에 ${note}(${needle})가 보이지 않습니다.`);
  }
});


/* ── 결과 ─────────────────────────────────────────── */
const summary = [
  `정책 ${POLICIES.length}개 · 체크리스트 ${checklistIds.size}항목 · 분기 ${QUARTERS.length}개 · D-Day 규칙 ${deadlines.length}개`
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
