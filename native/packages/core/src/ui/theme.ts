import { Platform, type TextStyle, type ViewStyle } from 'react-native';

/**
 * 늘품 디자인 시스템 v0.4 토큰 — `care-app-neulpum/DESIGN-SYSTEM.md` 그대로.
 * 카드 박스 금지, 순백 바탕, 8px 구분띠, 헤어라인 리스트, 버터옐로우는 CTA·선택·강조에만.
 */
export const colors = {
  bg: '#FFFFFF',
  band: '#F2F4F6',
  hairline: '#F0F2F5',
  ink: '#191F28',
  sub: '#4E5968',
  mute: '#8B95A1',
  fade: '#B0B8C1',
  butter: '#FFD447',
  butterDeep: '#F7C948',
  butterSoft: '#FFF9E6',
  butterTint: '#FFF6D6',
  amber: '#B77900',
  amberDeep: '#8A5A00',
  gold: '#E09F00',
  scrim: 'rgba(25,31,40,0.42)'
} as const;

export type ToneName = 'butter' | 'peach' | 'mint' | 'sky' | 'lavender';

export const tones: Record<ToneName, { bg: string; fg: string }> = {
  butter: { bg: '#FFF4D0', fg: '#E79A00' },
  peach: { bg: '#FFEDE4', fg: '#E4703F' },
  mint: { bg: '#E3F6EF', fg: '#1E9B76' },
  sky: { bg: '#E8F1FE', fg: '#3676CE' },
  lavender: { bg: '#F0EBFE', fg: '#6C4FC9' }
};

export const toneOf = (name: string | undefined): { bg: string; fg: string } =>
  tones[(name as ToneName) ?? 'mint'] ?? tones.mint;

export const layout = {
  screenPadding: 20,
  rowPaddingV: 14,
  band: 8,
  sectionGap: 22,
  iconBox: 40,
  iconRadius: 13,
  touch: 44,
  sheetRadius: 20
} as const;

/** Pretendard 가중치 — 폰트가 준비되면 로드한 패밀리를, 아니면 시스템 폰트를 씁니다. */
const FAMILIES = {
  regular: 'Pretendard-Regular',
  bold: 'Pretendard-Bold',
  extra: 'Pretendard-ExtraBold'
} as const;

let pretendardReady = false;
export function markPretendardReady(ready = true): void {
  pretendardReady = ready;
}
export function pretendardFamily(weight: keyof typeof FAMILIES): string | undefined {
  return pretendardReady ? FAMILIES[weight] : undefined;
}

type Weight = keyof typeof FAMILIES;

/** 타이포 토큰 — 렌더 시점에 폰트 준비 상태를 읽습니다. */
export function type(size: number, weight: Weight = 'regular', color: string = colors.ink, extra?: TextStyle): TextStyle {
  const family = pretendardFamily(weight);
  return {
    fontSize: size,
    lineHeight: Math.round(size * 1.35),
    color,
    letterSpacing: -0.02 * size,
    ...(family ? { fontFamily: family } : { fontWeight: weight === 'regular' ? '400' : weight === 'bold' ? '700' : '800' }),
    ...extra
  };
}

/** 숫자는 tabular-nums 로 흔들리지 않게 */
export const numeric: TextStyle = Platform.select({
  ios: { fontVariant: ['tabular-nums'] },
  default: {}
}) as TextStyle;

export const shadow = {
  sheet: {
    shadowColor: '#191F28',
    shadowOffset: { width: 0, height: -12 },
    shadowOpacity: 0.16,
    shadowRadius: 36,
    elevation: 24
  } as ViewStyle
};

export const pressed = (on: boolean): ViewStyle => ({ opacity: on ? 0.6 : 1 });

/** 받침에 따라 조사를 고릅니다: withBatchim '은', without '는' */
export function withParticle(word: string, withBatchim: string, withoutBatchim: string): string {
  const last = word.trim().slice(-1);
  const code = last.charCodeAt(0);
  if (Number.isNaN(code) || code < 0xac00 || code > 0xd7a3) return `${word}${withoutBatchim}`;
  return `${word}${(code - 0xac00) % 28 === 0 ? withoutBatchim : withBatchim}`;
}

export function formatDate(iso?: string): string {
  if (!iso) return '-';
  return iso.replace(/-/g, '.');
}
