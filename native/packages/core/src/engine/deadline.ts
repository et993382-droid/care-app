import type { Deadline, Policy } from '../types';

export interface NearestDeadline {
  item: Deadline;
  /** 다음 도래일 */
  at: Date;
  /** 오늘부터 남은 일수 */
  days: number;
}

/**
 * 가장 가까운 마감. 오늘 이후(같은 날 포함) 가장 먼저 오는 monthDay 를 찾습니다.
 * 연말이면 내년 같은 날짜로 넘어갑니다.
 */
export function nearestDeadline(deadlines: Deadline[] | undefined, today: Date = new Date()): NearestDeadline | null {
  const list = deadlines || [];
  if (!list.length) return null;
  const base = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  let best: NearestDeadline | null = null;
  for (const item of list) {
    const bits = String(item.monthDay).split('-');
    const month = Number(bits[0]);
    const day = Number(bits[1]);
    if (!month || !day) continue;
    let at = new Date(base.getFullYear(), month - 1, day);
    if (at.getTime() < base.getTime()) at = new Date(base.getFullYear() + 1, month - 1, day);
    const days = Math.round((at.getTime() - base.getTime()) / 86400000);
    if (!best || days < best.days) best = { item, at, days };
  }
  return best;
}

/** "D-5" / "D-DAY" */
export function deadlineBadge(days: number): string {
  return days === 0 ? 'D-DAY' : `D-${days}`;
}

/** 행에 붙는 마감 배지 — 30일 이내일 때만 */
export function rowDeadlineFlag(policy: Policy, nearest: NearestDeadline | null): string {
  if (!nearest) return '';
  if (nearest.item.policyId !== policy.id) return '';
  if (nearest.days > 30) return '';
  return deadlineBadge(nearest.days);
}

/** "12/20" */
export function monthDayText(at: Date): string {
  return `${at.getMonth() + 1}/${at.getDate()}`;
}
