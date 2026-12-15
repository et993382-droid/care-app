/**
 * 근로안심케어 — 데이터 검증 테스트
 * 실행: node tests/validate-data.mjs
 *
 * 검사 항목
 *  1) 메타: 분기·검수일 형식, 다음 검수일 = 검수일 + 3개월, 상황 유형
 *  2) 2026년 수치: 최저임금·실업급여 상·하한·산재 보상기준·긴급복지 75%·대지급금·융자 한도
 *  3) 정책: 필수 필드, ID 중복, 상황 키 정합성, URL 형식, 서류·주의사항, 표 열 수, 정책 수 16~18개
 *  4) 골든타임: 상황·정책 ID 정합성, 기한 규칙
 *  5) 체크리스트: 1~12월, 항목 ID 중복, 정책 ID 연결
 *  6) 분기: current 1개, 현재 분기 일치, 업데이트·알림 문구
 *  7) 공개 저장소 안전성: 개인정보로 보이는 패턴(휴대전화·주민등록번호)이 없는지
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

const situations = META.situations || [];
const situationIds = new Set(situations.map((s) => s.id));
const ageIds = new Set((META.ageBands || []).map((a) => a.id));
const householdIds = new Set((META.householdSizes || []).map((h) => h.id));
const regionIds = new Set((META.regions || []).map((r) => r.id));
const policyIds = new Set(POLICIES.map((p) => p.id));

/* ── 1) 메타 ───────────────────────────────────────── */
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
if (META.nextReviewAt !== '2027-03-15') fail('meta', `다음 검수일은 2027-03-15여야 합니다(현재 ${META.nextReviewAt}).`);
if (!isNonEmptyString(META.dataVersion)) fail('meta', 'dataVersion이 비었습니다.');
if (!/^\d{4}\.\d\.\d$/.test(META.dataVersion || '')) warn('meta', `dataVersion 형식 확인: ${META.dataVersion}`);

if (situationIds.size !== 4) fail('meta', `상황 유형은 4개여야 합니다 (현재 ${situationIds.size}개).`);
if (situationIds.size !== situations.length) fail('meta', '상황 유형 ID가 중복되었습니다.');
['unemployed', 'injury', 'unpaid', 'emergency'].forEach((id) => {
  if (!situationIds.has(id)) fail('meta', `상황 유형 ${id}가 없습니다.`);
});
situations.forEach((s, i) => {
  ['label', 'short', 'desc', 'dateLabel', 'dateHint'].forEach((field) => {
    if (!isNonEmptyString(s[field])) fail('meta', `situations[${i}].${field}가 비었습니다.`);
  });
});
if (ageIds.size !== (META.ageBands || []).length) fail('meta', '나이 구간 ID가 중복되었습니다.');
if (householdIds.size !== (META.householdSizes || []).length) fail('meta', '가구원 수 ID가 중복되었습니다.');
if (regionIds.size !== (META.regions || []).length) fail('meta', '지역 ID가 중복되었습니다.');
if ((META.regions || []).length < 6) fail('meta', '지역은 6개 이상이어야 합니다.');
if ((META.regions || []).filter((r) => r.group === 'seoul').length < 3) fail('meta', '서울 자치구 지역이 3개 이상 필요합니다.');
if (!(META.regions || []).some((r) => r.id === 'seoul_dongjak')) fail('meta', '동작구 지역이 없습니다.');

/* ── 2) 2026년 수치 ────────────────────────────────── */
const N = META.numbers2026 || {};
const wage = N.minimumWage || {};
if (wage.hourly !== 10320) fail('numbers', `2026년 최저임금 시간급은 10,320원이어야 합니다 (현재 ${wage.hourly}).`);
if (wage.daily8h !== 82560) fail('numbers', `최저임금 1일(8시간)은 82,560원이어야 합니다 (현재 ${wage.daily8h}).`);

const ui = N.unemployment || {};
if (ui.upperDaily !== 68100) fail('numbers', '실업급여 1일 상한은 68,100원이어야 합니다.');
if (ui.lowerDaily !== 66048) fail('numbers', '실업급여 1일 하한은 66,048원이어야 합니다.');
if (ui.baseCap !== 113500) fail('numbers', '급여기초임금일액 상한은 113,500원이어야 합니다.');
if (Math.round(ui.baseCap * ui.rate) !== ui.upperDaily) fail('numbers', '상한(기초일액×60%) 계산이 맞지 않습니다.');
if (Math.round(wage.hourly * 8 * 0.8) !== ui.lowerDaily) fail('numbers', '하한(최저임금×8시간×80%) 계산이 맞지 않습니다.');
if (ui.periodMonths !== 12) fail('numbers', '실업급여 수급기간은 12개월이어야 합니다.');
if (!Array.isArray(ui.days?.under50) || ui.days.under50[0] !== 120 || ui.days.under50[4] !== 240) {
  fail('numbers', '50세 미만 소정급여일수(120~240일)가 다릅니다.');
}
if (!Array.isArray(ui.days?.over50) || ui.days.over50[4] !== 270) fail('numbers', '50세 이상 소정급여일수 최대는 270일이어야 합니다.');

const kk = N.kukchwi || {};
if (kk.monthly !== 600000) fail('numbers', '구직촉진수당은 2026년 월 600,000원이어야 합니다.');
if (kk.months !== 6 || kk.monthly * kk.months !== 3600000) fail('numbers', '구직촉진수당 총액(360만원) 계산이 맞지 않습니다.');
if (kk.familyPerPerson !== 100000 || kk.familyCap !== 400000) fail('numbers', '부양가족 수당(1인당 10만·최대 40만)이 다릅니다.');

const naeil = N.naeil || {};
if (naeil.base !== 3000000 || naeil.cap !== 5000000) fail('numbers', '내일배움카드 한도(300~500만원)가 다릅니다.');
if (naeil.allowanceDayHigh !== 5800 || naeil.allowanceMonthCapHigh !== 116000) {
  fail('numbers', '훈련장려금(5시간 이상 1일 5,800원·월 11.6만원)이 다릅니다.');
}

const inj = N.injury || {};
if (inj.highStandard !== 268299) fail('numbers', '2026년 산재 최고보상기준은 1일 268,299원이어야 합니다.');
if (inj.lowStandard !== 82560 || inj.lowStandard !== wage.daily8h) {
  fail('numbers', '산재 최저보상기준은 1일 82,560원(최저임금 1일)이어야 합니다.');
}
if (inj.leaveRate !== 70 || inj.lowIncomeRate !== 90) fail('numbers', '휴업급여 지급률(70%·저소득 90%)이 다릅니다.');
if (Math.round(inj.highStandard * 0.7) !== 187809) fail('numbers', `휴업급여 상한(268,299×70%=187,809) 계산이 맞지 않습니다 (현재 ${Math.round(inj.highStandard * 0.7)}).`);
if (inj.nursingAlwaysPro !== 53060 || inj.nursingOftenPro !== 35370) fail('numbers', '2026년 간병급여(전문간병인) 단액이 다릅니다.');
if (inj.nursingAlwaysFamily !== 46250 || inj.nursingOftenFamily !== 30830) fail('numbers', '2026년 간병급여(가족·기타) 단액이 다릅니다.');
const ddays = inj.disabilityDays || {};
if (ddays[1]?.[1] !== 1474 || ddays[14]?.[1] !== 55) fail('numbers', '장해급여 지급일수(1급 1,474·14급 55)가 다릅니다.');

const em = N.emergency || {};
const median = em.median || {};
if (median[4] !== 6494738) fail('numbers', `2026년 기준중위소득 4인 값이 6,494,738원이어야 합니다 (현재 ${median[4]}).`);
for (let i = 2; i <= 6; i += 1) {
  if (!(median[i] > median[i - 1])) fail('numbers', `기준중위소득 ${i}인 값이 ${i - 1}인보다 크지 않습니다.`);
}
for (const [size, value] of Object.entries(em.p75 || {})) {
  const expected = Math.floor((median[Number(size)] * 0.75) / 10) * 10;
  if (Math.abs(expected - value) > 10) {
    fail('numbers', `긴급복지 75% ${size}인 값(${value})이 기준중위소득 75%(${expected})와 다릅니다.`);
  }
}
const living = em.living || {};
if (living[1] !== 783000 || living[4] !== 1994600) fail('numbers', '긴급복지 생계지원금(1인 78.3만·4인 199.46만)이 다릅니다.');
if (em.medical !== 3000000) fail('numbers', '긴급복지 의료지원 한도는 300만원이어야 합니다.');

const dg = N.daejigeup || {};
if (dg.simpleTotal !== 10000000) fail('numbers', '간이대지급금 총 한도는 1,000만원이어야 합니다.');
if (dg.dissolvedTotal !== 31500000) fail('numbers', '도산대지급금 상한은 3,150만원이어야 합니다.');
if (dg.simpleWage !== 7000000 || dg.simpleRetire !== 7000000) fail('numbers', '간이대지급금 항목 한도(임금 700만·퇴직급여 700만)가 다릅니다.');
if (dg.simpleWage > dg.simpleTotal || dg.simpleRetire > dg.simpleTotal) {
  fail('numbers', '간이대지급금 항목 한도가 총 한도(1,000만원)를 넘습니다.');
}

const loan = N.loan || {};
if (loan.cap !== 20000000 || loan.rate !== 1.5) fail('numbers', '생활안정자금(2,000만원·연 1.5%)이 다릅니다.');
if (loan.incomeLimit !== 2680000) fail('numbers', '생활안정자금 소득기준(월 268만원)이 다릅니다.');
const ul = N.unpaidLoan || {};
if (ul.cap !== 10000000 || ul.rate !== 1.5) fail('numbers', '체불 생계비 융자(1,000만원·연 1.5%)가 다릅니다.');

const nhis = N.nhis || {};
if (nhis.months !== 36 || nhis.discount !== 50) fail('numbers', '건강보험 임의계속가입(36개월·50% 경감)이 다릅니다.');
if (nhis.priorNeedMonths !== 12 || nhis.priorWindowMonths !== 18) fail('numbers', '임의계속가입 요건(18개월 중 통산 12개월)이 다릅니다.');
const pen = N.pension || {};
if (pen.supportRate !== 75 || pen.months !== 12) fail('numbers', '실업크레딧(75%·12개월)이 다릅니다.');

/* ── 3) 정책 ───────────────────────────────────────── */
if (POLICIES.length < 16 || POLICIES.length > 18) {
  fail('policy', `정책은 16~18개여야 합니다 (현재 ${POLICIES.length}개).`);
}
const ids = new Set();
const names = new Set();
const localKeys = ['seoul', 'gyeonggi', 'metro', 'nonmetro', 'declining', 'default'];
const estimateUnits = new Set(['dailyRange', 'fixedMonthly', 'householdMonthly', 'once', 'loan', 'voucher', 'none']);
const docTypes = new Set(['required', 'conditional', 'check']);
const timingTypes = new Set(['always', 'urgent', 'deadline', 'transition']);

POLICIES.forEach((p, index) => {
  const where = `정책[${index}] ${p.id || '(id 없음)'}`;
  if (!isNonEmptyString(p.id)) fail('policy', `${where}: id가 비었습니다.`);
  if (ids.has(p.id)) fail('policy', `${where}: id가 중복되었습니다.`);
  ids.add(p.id);
  if (!isNonEmptyString(p.name)) fail('policy', `${where}: name이 비었습니다.`);
  if (names.has(p.name)) fail('policy', `${where}: name이 중복되었습니다.`);
  names.add(p.name);
  if (!Array.isArray(p.situations) || !p.situations.length) {
    fail('policy', `${where}: situations가 비었습니다.`);
  } else {
    p.situations.forEach((s) => {
      if (!situationIds.has(s)) fail('policy', `${where}: 알 수 없는 상황 ${s}`);
    });
  }
  if (!Array.isArray(p.categories) || !p.categories.length) fail('policy', `${where}: categories가 비었습니다.`);
  if (!isNonEmptyString(p.summary) || p.summary.length < 20) fail('policy', `${where}: summary가 너무 짧습니다.`);
  if (!isNonEmptyString(p.benefit) || p.benefit.length < 60) fail('policy', `${where}: benefit이 너무 짧습니다.`);
  if (!Array.isArray(p.highlights) || p.highlights.length < 2 || p.highlights.length > 3) {
    fail('policy', `${where}: highlights는 2~3개여야 합니다.`);
  }
  if (!isNonEmptyString(p.timing)) fail('policy', `${where}: timing이 비었습니다.`);
  if (!timingTypes.has(p.timingType)) fail('policy', `${where}: timingType(${p.timingType})이 잘못되었습니다.`);
  if (!isNonEmptyString(p.channel)) fail('policy', `${where}: channel이 비었습니다.`);
  if (!/^https:\/\//.test(p.officialUrl || '')) fail('policy', `${where}: officialUrl이 https가 아닙니다.`);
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
  if (!isNonEmptyString(p.caution) || p.caution.length < 40) fail('policy', `${where}: caution이 너무 짧습니다.`);
  if (!p.localOverrides || typeof p.localOverrides !== 'object') {
    fail('policy', `${where}: localOverrides가 없습니다.`);
  } else {
    localKeys.forEach((key) => {
      if (!isNonEmptyString(p.localOverrides[key])) fail('policy', `${where}: localOverrides.${key}가 비었습니다.`);
    });
  }
  if (!p.estimate || !estimateUnits.has(p.estimate.unit)) {
    fail('policy', `${where}: estimate.unit이 잘못되었습니다.`);
  } else if (['dailyRange', 'fixedMonthly', 'householdMonthly', 'once', 'loan', 'voucher'].includes(p.estimate.unit)) {
    if (p.estimate.unit === 'dailyRange') {
      if (!(p.estimate.min > 0) || !(p.estimate.max >= p.estimate.min)) fail('policy', `${where}: dailyRange 값이 잘못되었습니다.`);
    } else if (p.estimate.unit === 'householdMonthly') {
      Object.keys(p.estimate.table || {}).forEach((k) => {
        if (!householdIds.has(String(k))) fail('policy', `${where}: householdMonthly 키 ${k}가 가구원 수에 없습니다.`);
      });
    } else if (typeof p.estimate.amount !== 'number' || p.estimate.amount <= 0) {
      fail('policy', `${where}: estimate.amount가 없습니다.`);
    }
  }
  if (p.estimate && p.estimate.conditional != null && typeof p.estimate.conditional !== 'boolean') {
    fail('policy', `${where}: estimate.conditional은 boolean이어야 합니다.`);
  }
  if (p.estimate && p.estimate.exclusiveGroup != null && !isNonEmptyString(p.estimate.exclusiveGroup)) {
    fail('policy', `${where}: estimate.exclusiveGroup이 비었습니다.`);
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

// 상황별 최소 정책 수
[...situationIds].forEach((s) => {
  const count = POLICIES.filter((p) => p.situations.includes(s)).length;
  if (count < 3) fail('policy', `상황 ${s}에 연결된 정책이 3개 미만입니다.`);
});

// 분야별 필수 제도 존재 확인
const required = [
  ['unemployment_benefit', '실업급여'],
  ['early_reemployment', '조기재취업수당'],
  ['kukchwi_1', '국민취업지원제도 Ⅰ유형'],
  ['naeil_card', '국민내일배움카드'],
  ['injury_medical', '산재 요양급여'],
  ['injury_leave', '산재 휴업급여'],
  ['injury_disability', '산재 장해급여'],
  ['injury_nursing', '산재 간병급여'],
  ['injury_rehab', '산재 재활지원'],
  ['living_loan', '생활안정자금 융자'],
  ['unpaid_guarantee', '대지급금'],
  ['emergency_welfare', '긴급복지'],
  ['nhis_continue', '건강보험 임의계속가입'],
  ['pension_credit', '실업크레딧'],
  ['legal_aid', '무료법률구조'],
  ['unfair_dismissal', '부당해고 구제신청']
];
required.forEach(([id, label]) => {
  if (!policyIds.has(id)) fail('policy', `${label}(${id}) 정책이 없습니다.`);
});

/* ── 4) 골든타임 ───────────────────────────────────── */
const golden = META.goldenTimes || [];
if (golden.length < 8) fail('golden', '골든타임 규칙이 8개 미만입니다.');
const goldenIds = new Set();
golden.forEach((g, i) => {
  const where = `골든타임[${i}] ${g.id || ''}`;
  if (!isNonEmptyString(g.id)) fail('golden', `${where}: id가 비었습니다.`);
  if (goldenIds.has(g.id)) fail('golden', `${where}: id 중복`);
  goldenIds.add(g.id);
  if (!situationIds.has(g.situation)) fail('golden', `${where}: 알 수 없는 상황 ${g.situation}`);
  if (!['days', 'months'].includes(g.kind)) fail('golden', `${where}: kind(${g.kind})가 잘못되었습니다.`);
  if (typeof g.offset !== 'number' || g.offset < 0) fail('golden', `${where}: offset이 잘못되었습니다.`);
  if (!['urgent', 'soon', 'info'].includes(g.tone)) fail('golden', `${where}: tone(${g.tone})이 잘못되었습니다.`);
  if (!isNonEmptyString(g.title)) fail('golden', `${where}: title이 비었습니다.`);
  if (!isNonEmptyString(g.detail) || g.detail.length < 30) fail('golden', `${where}: detail이 너무 짧습니다.`);
  if (!Array.isArray(g.policyIds) || !g.policyIds.length) fail('golden', `${where}: policyIds가 비었습니다.`);
  else g.policyIds.forEach((id) => { if (!policyIds.has(id)) fail('golden', `${where}: 알 수 없는 정책 ${id}`); });
});
[...situationIds].forEach((s) => {
  if (!golden.some((g) => g.situation === s)) fail('golden', `상황 ${s}의 골든타임 규칙이 없습니다.`);
});
// 핵심 기한이 규칙으로 존재하는지
const mustHave = [
  ['unemployed', 12, '실업급여 12개월'],
  ['unemployed', 2, '건강보험 2개월'],
  ['unpaid', 3, '부당해고 3개월'],
  ['unpaid', 12, '진정 1년'],
  ['injury', 36, '산재 요양·휴업 3년'],
  ['injury', 60, '산재 장해 5년']
];
mustHave.forEach(([situation, offset, label]) => {
  if (!golden.some((g) => g.situation === situation && g.offset === offset)) {
    fail('golden', `${label} 기한 규칙(${situation} ${offset})이 없습니다.`);
  }
});

/* ── 5) 체크리스트 ─────────────────────────────────── */
const checklistIds = new Set();
let checklistTotal = 0;
for (let m = 1; m <= 12; m += 1) {
  const items = CHECKLISTS[m];
  if (!Array.isArray(items) || items.length < 2) {
    fail('checklist', `${m}월 항목이 2개 미만입니다.`);
    continue;
  }
  items.forEach((item, i) => {
    const where = `${m}월[${i}]`;
    checklistTotal += 1;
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
if (checklistTotal < 30) fail('checklist', `체크리스트 항목이 너무 적습니다(${checklistTotal}개).`);

/* ── 6) 분기 ───────────────────────────────────────── */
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
  if (q.status === 'current' && q.reviewedAt !== META.lastReviewedAt) {
    warn('quarter', `현재 분기 검수일(${q.reviewedAt})이 lastReviewedAt(${META.lastReviewedAt})와 다릅니다.`);
  }
  if (i > 0 && QUARTERS[i - 1].quarter >= q.quarter) {
    fail('quarter', `분기 정렬이 잘못되었습니다: ${QUARTERS[i - 1].quarter} → ${q.quarter}`);
  }
});
if (currentCount !== 1) fail('quarter', `status:current는 1개여야 합니다 (현재 ${currentCount}개).`);
if (!quarterCodes.has(META.currentQuarter)) fail('quarter', `현재 분기(${META.currentQuarter}) 항목이 없습니다.`);
if (QUARTERS.length < 4) fail('quarter', '분기 항목이 4개 미만입니다.');

/* ── 7) 연락처 ─────────────────────────────────────── */
(META.contacts || []).forEach((c, i) => {
  if (!isNonEmptyString(c.name)) fail('contacts', `contacts[${i}].name이 비었습니다.`);
  if (!/^[0-9-]{3,}$/.test(c.phone || '')) fail('contacts', `contacts[${i}].phone 형식 오류: ${c.phone}`);
  if (!isNonEmptyString(c.note)) fail('contacts', `contacts[${i}].note가 비었습니다.`);
});
if (!(META.contacts || []).some((c) => c.phone === '1350')) fail('contacts', '고용노동부 1350 연락처가 없습니다.');

/* ── 8) 공개 저장소 안전성(개인정보) ───────────────── */
const serialized = JSON.stringify({ META, POLICIES, CHECKLISTS, QUARTERS });
const privacyPatterns = [
  [/01[016789][-\s]?\d{3,4}[-\s]?\d{4}/, '휴대전화 번호로 보이는 값'],
  [/\b\d{6}[-\s]?[1-4]\d{6}\b/, '주민등록번호로 보이는 값'],
  [/[\w.+-]+@[\w-]+\.[\w.]+/, '이메일 주소로 보이는 값']
];
privacyPatterns.forEach(([pattern, label]) => {
  const hit = serialized.match(pattern);
  if (hit) fail('privacy', `${label}이 포함되어 있습니다: ${hit[0]}`);
});
if (/김은선|정준형|정현호|kimeunseon|et993382-dddd|상도동/.test(serialized)) {
  fail('privacy', '개인 식별 정보(이름·주소·계정)로 보이는 문자열이 데이터에 있습니다.');
}

/* ── 결과 ─────────────────────────────────────────── */
const summary = `정책 ${POLICIES.length}개 · 체크리스트 ${checklistTotal}항목 · 분기 ${QUARTERS.length}개 · 골든타임 ${golden.length}개`;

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
