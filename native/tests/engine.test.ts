import { describe, expect, it } from 'vitest';
import { filterPolicies, passesAge, passesIncome, passesMatch, passesQuery, passesRegistration, passesStage, searchText } from '../packages/core/src/engine/filter';
import { computeHero, heroAmountText, heroNoteText, manWon, moneyKindOf, policyMoney } from '../packages/core/src/engine/hero';
import { conditionText, defaultProfile, incomePctOf, isProfileEmpty, localTextFor, regionShortText, stageOfAge, stageLabel } from '../packages/core/src/engine/profile';
import { deadlineBadge, monthDayText, nearestDeadline, rowDeadlineFlag } from '../packages/core/src/engine/deadline';
import { findPolicy } from '../packages/core/src/engine/filter';
import { loadApp } from './fixtures';

const bomul = loadApp('bomul');
const aga = loadApp('aga');
const geongang = loadApp('geongang');

const bomulProfile = {
  ...defaultProfile(bomul),
  age: 6,
  reg: 'registered',
  income: 'basic',
  welfare: 'seoul_dongjak',
  edu: 'dongjak_gwanak',
  stage: 'stage3'
};

describe('조건 필터 — 늘품보물(나이·등록·소득 목록)', () => {
  it('만 6세 등록 아동이면 발달재활서비스가 포함된다', () => {
    const list = filterPolicies(bomul, bomulProfile);
    expect(list.map((policy) => policy.id)).toContain('dev_rehab');
  });

  it('결과의 모든 정책이 나이·등록·소득·시기 조건을 만족한다', () => {
    const list = filterPolicies(bomul, bomulProfile);
    expect(list.length).toBeGreaterThan(3);
    for (const policy of list) {
      if (typeof policy.ageMin === 'number') expect(policy.ageMin).toBeLessThanOrEqual(6);
      if (typeof policy.ageMax === 'number') expect(policy.ageMax).toBeGreaterThanOrEqual(6);
      if (policy.regTypes?.length) expect(policy.regTypes).toContain('registered');
      if (policy.incomeTypes?.length) expect(policy.incomeTypes).toContain('basic');
      if (policy.stages?.length) expect(policy.stages).toContain('stage3');
    }
  });

  it('나이 경계: 만 18세면 ageMax 17 인 정책은 빠진다', () => {
    const list = filterPolicies(bomul, { ...bomulProfile, age: 18, stage: 'stage4' });
    expect(list.map((policy) => policy.id)).not.toContain('dev_rehab');
    expect(passesAge(findPolicy(bomul, 'dev_rehab')!, 17)).toBe(true);
    expect(passesAge(findPolicy(bomul, 'dev_rehab')!, 18)).toBe(false);
    expect(passesAge(findPolicy(bomul, 'dev_rehab')!, null)).toBe(true);
  });

  it('소득 목록이 있는 정책은 목록 밖 소득이면 빠진다', () => {
    const policy = findPolicy(bomul, 'dev_rehab')!;
    expect(passesIncome(bomul, policy, { ...bomulProfile, income: 'median180' })).toBe(true);
    expect(passesIncome(bomul, policy, { ...bomulProfile, income: 'none' })).toBe(false);
    expect(passesIncome(bomul, policy, { ...bomulProfile, income: 'all' })).toBe(true);
  });

  it('등록 조건: 미등록 선택 시 미등록을 받는 정책만 남는다', () => {
    const policy = findPolicy(bomul, 'dev_rehab')!;
    expect(passesRegistration(policy, 'unregistered')).toBe(true);
    expect(passesRegistration(policy, 'all')).toBe(true);
    const restricted = bomul.policies.find((item) => item.regTypes?.length === 1 && item.regTypes[0] === 'registered');
    if (restricted) expect(passesRegistration(restricted, 'unregistered')).toBe(false);
  });

  it('시기 필터: stage3 만 고르면 초등 시기 정책만 남는다', () => {
    const list = filterPolicies(bomul, bomulProfile, { stage: 'stage3', ignoreConditions: true });
    expect(list.length).toBeGreaterThan(0);
    for (const policy of list) {
      if (policy.stages?.length) expect(policy.stages).toContain('stage3');
    }
  });
});

describe('조건 필터 — 늘품아가(소득 상한·match)', () => {
  const base = { ...defaultProfile(aga), stage: 'stage3', birth: 'first', work: 'dual', care: 'home', income: 'basic', region: 'seoul_dongjak' };

  it('incomeCeil 이 있는 정책은 내 소득 % 가 상한 이하일 때만 남는다', () => {
    const withCeil = aga.policies.find((policy) => typeof policy.incomeCeil === 'number' && policy.incomeCeil < 999);
    expect(withCeil).toBeTruthy();
    const policy = withCeil!;
    const lowIncome = passesIncome(aga, policy, { ...base, income: 'basic' }); // 40%
    const highIncome = passesIncome(aga, policy, { ...base, income: 'general' }); // 999%
    expect(lowIncome).toBe(true);
    expect(highIncome).toBe(false);
    expect(incomePctOf(aga, { ...base, income: 'basic' })).toBe(40);
    expect(incomePctOf(aga, { ...base, income: 'all' })).toBeNull();
  });

  it('match 축(출생 순위 등)이 있으면 선택 값과 맞아야 한다', () => {
    const matched = aga.policies.find((policy) => policy.match && Object.keys(policy.match).length > 0);
    if (!matched) return;
    const [key, allowed] = Object.entries(matched.match!)[0];
    expect(passesMatch(matched, { ...base, [key]: allowed[0] })).toBe(true);
    const other = ['first', 'second', 'third', 'dual', 'single', 'home', 'facility'].find((value) => !allowed.includes(value));
    if (other) expect(passesMatch(matched, { ...base, [key]: other })).toBe(false);
    expect(passesMatch(matched, { ...base, [key]: 'all' })).toBe(true);
  });

  it('시기 선택이 없으면 전체가 나온다', () => {
    const all = filterPolicies(aga, { ...base, stage: 'all' }, { ignoreConditions: true });
    expect(all.length).toBe(aga.policies.length);
  });
});

describe('조건 필터 — 늘품건강(질환 match)', () => {
  const base = { ...defaultProfile(geongang), stage: 'stage1', disease: 'rare', income: 'all', region: 'seoul_dongjak' };

  it('희귀질환을 고르면 암 전용 정책은 빠진다', () => {
    const list = filterPolicies(geongang, base);
    const cancerOnly = geongang.policies.find((policy) => {
      const allowed = policy.match?.disease || [];
      return allowed.length > 0 && allowed.includes('cancer_adult') && !allowed.includes('rare');
    });
    expect(cancerOnly).toBeTruthy();
    expect(list.map((policy) => policy.id)).not.toContain(cancerOnly!.id);
    expect(list.map((policy) => policy.id)).toContain('rare_med_support');
  });

  it('질환 전체(all) + 시기 전체면 모든 정책이 남는다', () => {
    const all = filterPolicies(geongang, { ...base, disease: 'all', stage: 'all' });
    expect(all.length).toBe(geongang.policies.length);
  });

  it('의료급여(40%)는 소아암 지원(incomeCeil 200)을 통과한다', () => {
    const policy = findPolicy(geongang, 'child_cancer_support')!;
    expect(passesIncome(geongang, policy, { ...base, income: 'medical_aid' })).toBe(true);
  });
});

describe('검색·시기·조건 텍스트', () => {
  it('검색어는 이름·요약·카테고리를 모두 본다', () => {
    const list = filterPolicies(bomul, defaultProfile(bomul), { query: '바우처', ignoreConditions: true });
    expect(list.length).toBeGreaterThan(0);
    expect(list.every((policy) => searchText(policy).includes('바우처'))).toBe(true);
    expect(passesQuery(findPolicy(bomul, 'dev_rehab')!, 'zxcvbn')).toBe(false);
  });

  it('나이 → 시기 계산', () => {
    expect(stageOfAge(0, bomul)).toBe('stage1');
    expect(stageOfAge(6, bomul)).toBe('stage3');
    expect(stageOfAge(15, bomul)).toBe('stage4');
    expect(stageLabel(bomul, 'stage3')).toBe('초등');
    expect(stageLabel(bomul, 'all')).toBe('전체');
  });

  it('조건 한 줄과 지역 요약', () => {
    expect(conditionText(bomul, bomulProfile)).toBe('초등 · 만 6세 · 등록 완료');
    expect(regionShortText(bomul, bomulProfile)).toBe('동작구');
    expect(regionShortText(aga, { ...defaultProfile(aga), region: 'gyeonggi_suwon' })).toBe('수원시');
  });

  it('조건이 비었는지 판단', () => {
    expect(isProfileEmpty(bomul, defaultProfile(bomul))).toBe(true);
    expect(isProfileEmpty(bomul, bomulProfile)).toBe(false);
    expect(isProfileEmpty(aga, defaultProfile(aga))).toBe(true);
    expect(isProfileEmpty(geongang, { ...defaultProfile(geongang), disease: 'rare' })).toBe(false);
  });

  it('지역 보충 설명은 선택 지역 → default 순서', () => {
    const policy = findPolicy(geongang, 'special_copay')!;
    const dongjak = localTextFor(geongang, policy, { ...defaultProfile(geongang), region: 'seoul_dongjak' });
    const other = localTextFor(geongang, policy, { ...defaultProfile(geongang), region: 'default' });
    expect(dongjak).toContain('서울');
    expect(other).toContain('The건강보험');
    const noOverride = bomul.policies.find((item) => !item.localOverrides);
    if (noOverride) expect(localTextFor(bomul, noOverride, bomulProfile)).toBe('');
  });
});

describe('히어로 합계', () => {
  it('늘품보물은 매달 금액을 더한다(월 기준)', () => {
    const list = filterPolicies(bomul, bomulProfile);
    const hero = computeHero(bomul, list, bomulProfile);
    expect(hero.kind).toBe('monthly');
    expect(hero.count).toBe(list.length);
    const expected = list.reduce((sum, policy) => sum + policyMoney(bomul, policy), 0);
    expect(hero.won).toBe(expected);
    expect(hero.monthlyWon).toBe(expected);
    expect(hero.limitWon).toBe(0);
    expect(hero.empty).toBe(false);
  });

  it('늘품건강은 제도별 최대 한도를 더한다(limit)', () => {
    const list = filterPolicies(geongang, { ...defaultProfile(geongang), disease: 'cancer_child', income: 'all' });
    const hero = computeHero(geongang, list, { ...defaultProfile(geongang), disease: 'cancer_child' });
    expect(moneyKindOf(geongang)).toBe('limit');
    expect(hero.kind).toBe('limit');
    expect(hero.limitWon).toBeGreaterThan(0);
    expect(hero.monthlyWon).toBe(0);
  });

  it('조건이 비면 금액 대신 안내 문구', () => {
    const hero = computeHero(bomul, filterPolicies(bomul, defaultProfile(bomul)), defaultProfile(bomul));
    expect(hero.empty).toBe(true);
    // 늘품보물 메타에는 emptyValue/emptyNote 가 없어 공통 기본 문구로 떨어집니다.
    expect(heroAmountText(bomul, hero)).toBe(bomul.hero?.emptyValue || '조건을 넣어 주세요');
    expect(heroNoteText(bomul, hero)).toBe(bomul.hero?.emptyNote || '조건을 넣으면 받을 수 있는 지원과 금액을 계산해요');
  });

  it('만 원 표기', () => {
    expect(manWon(420000)).toBe('42만 원');
    expect(manWon(260000)).toBe('26만 원');
    expect(manWon(155000)).toBe('15.5만 원');
    expect(manWon(12000000)).toBe('1,200만 원');
  });
});

describe('마감(D-day)', () => {
  const today = new Date(2026, 11, 15); // 2026-12-15

  it('가장 가까운 마감을 찾고 연말을 넘긴다', () => {
    const near = nearestDeadline(bomul.meta.deadlines, today)!;
    expect(near).toBeTruthy();
    expect(near.item.monthDay).toBe('12-20');
    expect(near.days).toBe(5);
    expect(deadlineBadge(near.days)).toBe('D-5');
    expect(monthDayText(near.at)).toBe('12/20');

    // 연말을 넘기면 내년 같은 날짜로 계산합니다. 1/5 에는 2/28 이 54일 뒤입니다.
    const later = nearestDeadline(bomul.meta.deadlines, new Date(2027, 0, 5))!;
    expect(later.item.monthDay).toBe('02-28');
    expect(later.days).toBe(54);

    // 마감일 당일은 D-DAY(0일)
    const sameDay = nearestDeadline(bomul.meta.deadlines, new Date(2026, 11, 31))!;
    expect(sameDay.days).toBe(0);
    expect(deadlineBadge(sameDay.days)).toBe('D-DAY');
  });

  it('30일 이내일 때만 행 배지가 붙는다', () => {
    const near = nearestDeadline(bomul.meta.deadlines, today)!;
    const policy = findPolicy(bomul, near.item.policyId!)!;
    expect(rowDeadlineFlag(policy, near)).toBe('D-5');
    // 6/15 에는 다음 마감(12/20)이 188일 뒤라 배지가 붙지 않습니다.
    const far = nearestDeadline(bomul.meta.deadlines, new Date(2026, 5, 15))!;
    const farPolicy = findPolicy(bomul, far.item.policyId!)!;
    expect(far.days).toBeGreaterThan(30);
    expect(rowDeadlineFlag(farPolicy, far)).toBe('');
    expect(nearestDeadline(undefined, today)).toBeNull();
  });
});
