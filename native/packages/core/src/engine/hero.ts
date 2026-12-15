import type { AppData, Policy, Profile } from '../types';
import { isProfileEmpty } from './profile';

export type MoneyKind = 'monthly' | 'limit';

export interface HeroSummary {
  /** 합계 금액(원) */
  won: number;
  /** 'monthly' = 매달 들어오는 돈, 'limit' = 제도별 최대 한도 */
  kind: MoneyKind;
  /** 받을 수 있는 혜택 수 */
  count: number;
  /** 조건이 비어 있어 계산하지 않은 상태 */
  empty: boolean;
  monthlyWon: number;
  limitWon: number;
}

export function moneyKindOf(data: AppData): MoneyKind {
  if (data.moneyKind === 'limit') return 'limit';
  if (data.moneyKind === 'monthly') return 'monthly';
  const note = String(data.meta.heroNote || data.hero?.note || '');
  return note.includes('한도') ? 'limit' : 'monthly';
}

function moneyMapOf(data: AppData): Record<string, number> {
  return data.moneyByPolicy || data.meta.moneyByPolicy || data.meta.monthlyCashWon || {};
}

/** 정책 한 건의 월 금액 또는 한도(원) */
export function policyMoney(data: AppData, policy: Policy): number {
  const map = moneyMapOf(data);
  const value = map[policy.id];
  return typeof value === 'number' && Number.isFinite(value) ? value : 0;
}

/**
 * 히어로 합계.
 * - 매달 지원(monthly): 필터된 정책들의 월 금액을 더합니다.
 * - 한도(limit): 제도별 최대 한도를 더한 참고값입니다(실제로는 일부만 겹쳐 받음).
 */
export function computeHero(data: AppData, list: Policy[], profile: Profile): HeroSummary {
  const kind = moneyKindOf(data);
  const sum = list.reduce((total, policy) => total + policyMoney(data, policy), 0);
  const empty = isProfileEmpty(data, profile);
  return {
    won: sum,
    kind,
    count: list.length,
    empty,
    monthlyWon: kind === 'monthly' ? sum : 0,
    limitWon: kind === 'limit' ? sum : 0
  };
}

/** 42만 원 / 1,200만 원 처럼 만 원 단위로 (소수 한 자리) */
export function manWon(won: number): string {
  const man = Math.round((won / 10000) * 10) / 10;
  const text = Number.isInteger(man) ? String(man) : man.toFixed(1);
  const [int, dec] = text.split('.');
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return dec ? `${grouped}.${dec}만 원` : `${grouped}만 원`;
}

/** 히어로 금액 텍스트: "42만 원" / 금액이 없으면 "—" */
export function heroAmountText(data: AppData, hero: HeroSummary): string {
  if (hero.empty) return data.hero?.emptyValue || '조건을 넣어 주세요';
  if (hero.won <= 0) return '—';
  return manWon(hero.won);
}

/** 히어로 각주: 조건이 비었으면 안내문, 금액이 있으면 참고값 설명 */
export function heroNoteText(data: AppData, hero: HeroSummary): string {
  if (hero.empty) return data.hero?.emptyNote || '조건을 넣으면 받을 수 있는 지원과 금액을 계산해요';
  if (hero.won <= 0) return '이 조건에서는 지원 금액이 잡히지 않아요';
  return data.hero?.note || '각 지원의 기준 금액을 더한 참고값이에요';
}
