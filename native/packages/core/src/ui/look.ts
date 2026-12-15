import type { AppData, Policy } from '../types';
import type { ToneName } from './theme';

/** 늘품보물 12개 카테고리 → [아이콘, 틴트] (웹 `bomul/app.js` CAT_LOOK) */
export const CATEGORY_LOOK: Record<string, [string, ToneName]> = {
  바우처: ['voucher', 'mint'],
  보육: ['blocks', 'butter'],
  현금지원: ['cash', 'peach'],
  의료: ['medical', 'mint'],
  심리상담: ['counsel', 'lavender'],
  성인전환: ['transition', 'sky'],
  생활지원: ['living', 'butter'],
  보조기기: ['device', 'sky'],
  돌봄: ['care', 'peach'],
  교육: ['education', 'butter'],
  감면: ['discount', 'lavender'],
  가족지원: ['family', 'mint'],
  // 다른 앱에서도 같은 뜻으로 쓰이는 카테고리
  재활치료: ['medical', 'mint'],
  행정: ['document', 'sky'],
  휴식: ['care', 'butter'],
  언어: ['counsel', 'mint'],
  활동보조: ['care', 'sky'],
  방과후: ['blocks', 'butter'],
  치료: ['medical', 'sky'],
  긴급: ['care', 'peach'],
  조기발견: ['seedling', 'mint'],
  지자체: ['house', 'sky'],
  세제: ['document', 'lavender'],
  권리보장: ['shield', 'sky'],
  건강: ['medical', 'mint'],
  현금: ['cash', 'peach'],
  주거: ['house', 'sky'],
  일자리: ['briefcase', 'lavender'],
  창업: ['briefcase', 'sky'],
  자립: ['seedling', 'mint']
};

const TONE_NAMES = ['butter', 'peach', 'mint', 'sky', 'lavender'];

function asTone(value: unknown): ToneName | undefined {
  return typeof value === 'string' && (TONE_NAMES as string[]).includes(value) ? (value as ToneName) : undefined;
}

/**
 * 정책 아이콘·틴트:
 * 1) 정책에 icon/tone 이 있으면 그대로 (늘품아가·늘품건강)
 * 2) 앱 메타의 catLook (카테고리 → [아이콘, 틴트])
 * 3) 공통 카테고리 표
 * 4) 기본 티켓/민트
 */
export function resolveLook(data: AppData, policy: Policy): { icon: string; tone: ToneName } {
  const tone = asTone(policy.tone);
  if (policy.icon && tone) return { icon: policy.icon, tone };

  const catLook = (data.meta.catLook || {}) as Record<string, [string, string]>;
  const categories = policy.categories || [];
  for (const category of categories) {
    const hit = catLook[category];
    if (hit && hit[0]) return { icon: hit[0], tone: asTone(hit[1]) ?? 'mint' };
  }
  for (const category of categories) {
    const hit = CATEGORY_LOOK[category];
    if (hit) return { icon: hit[0], tone: hit[1] };
  }
  return { icon: 'voucher', tone: 'mint' };
}
