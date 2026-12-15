import React from 'react';
import { Text, View, type TextProps, type ViewStyle } from 'react-native';
import { colors, layout, type } from './theme';

export interface AppTextProps extends TextProps {
  /** 본문 기본 15 */
  size?: number;
  weight?: 'regular' | 'bold' | 'extra';
  color?: string;
}

/** 앱 공통 텍스트 — word-break: keep-all 대신 RN 의 textBreakStrategy 로 한국어 줄바꿈을 지킵니다. */
export function AppText({ size = 15, weight = 'regular', color = colors.ink, style, ...rest }: AppTextProps) {
  return (
    <Text
      textBreakStrategy="balanced"
      {...rest}
      style={[type(size, weight, color), { includeFontPadding: false }, style]}
    />
  );
}

/** 8px 전폭 구분띠 */
export function Band({ style }: { style?: ViewStyle }) {
  return <View style={[{ height: layout.band, backgroundColor: colors.band }, style]} />;
}

/** 1px 헤어라인 */
export function Hairline({ style }: { style?: ViewStyle }) {
  return <View style={[{ height: 1, backgroundColor: colors.hairline }, style]} />;
}

/** 화면 제목 + 보조 문장 */
export function ScreenHead({ title, sub, titleSize = 21 }: { title: string; sub?: string; titleSize?: number }) {
  return (
    <View style={{ paddingHorizontal: layout.screenPadding, paddingTop: 20, paddingBottom: 14 }}>
      <AppText size={titleSize} weight="extra" style={{ letterSpacing: -0.03 * titleSize }}>
        {title}
      </AppText>
      {sub ? (
        <AppText size={13} color={colors.mute} style={{ marginTop: 6, lineHeight: 19 }}>
          {sub}
        </AppText>
      ) : null}
    </View>
  );
}

/** 섹션 라벨(안내 탭) */
export function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <AppText size={12.5} weight="bold" color={colors.amberDeep} style={{ marginBottom: 8 }}>
      {children}
    </AppText>
  );
}

export function Divider() {
  return <View style={{ height: 1, backgroundColor: colors.hairline }} />;
}
