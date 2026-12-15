import React from 'react';
import { View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { GLYPH_ART, ICON_ART } from './icons';
import { colors, layout, toneOf, type ToneName } from './theme';

function wrap(paths: string, color: string): string {
  const painted = paths.replace(/currentColor/g, color);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="${color}" color="${color}">${painted}</svg>`;
}

const xmlCache = new Map<string, string>();
function xmlFor(paths: string, color: string): string {
  const key = color + '|' + paths;
  const hit = xmlCache.get(key);
  if (hit) return hit;
  const xml = wrap(paths, color);
  xmlCache.set(key, xml);
  return xml;
}

export interface GlyphProps {
  /** ICON_ART(면 아이콘) 또는 GLYPH_ART(조작 글리프) 이름 */
  name: string;
  size?: number;
  color?: string;
}

/** 24 그리드 아이콘 하나 — 색만 바꿔 그립니다. */
export function Glyph({ name, size = 20, color = colors.ink }: GlyphProps): React.ReactElement {
  const paths = ICON_ART[name] ?? GLYPH_ART[name as keyof typeof GLYPH_ART] ?? ICON_ART.voucher;
  return <SvgXml xml={xmlFor(paths, color)} width={size} height={size} />;
}

export interface DuotoneIconProps {
  name: string;
  tone?: string;
  size?: number;
  /** 아이콘 박스 크기(기본 40) */
  box?: number;
}

/** 40px 스퀴클 박스 + 24px 면 아이콘 (리스트 행 좌측) */
export function DuotoneIcon({ name, tone, size = 24, box = layout.iconBox }: DuotoneIconProps): React.ReactElement {
  const palette = toneOf(tone as ToneName | undefined);
  return (
    <View
      style={{
        width: box,
        height: box,
        borderRadius: layout.iconRadius,
        backgroundColor: palette.bg,
        alignItems: 'center',
        justifyContent: 'center'
      }}
    >
      <Glyph name={name} size={size} color={palette.fg} />
    </View>
  );
}
