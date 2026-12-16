import React from 'react';
import { Pressable, View } from 'react-native';
import type { AppData } from '../types';
import { AppText } from './AppText';
import { Glyph } from './Icon';
import { colors, layout } from './theme';

/** 상단 바 — `늘품 · [보물]` 워드마크 + 오른쪽 지역 텍스트 버튼(테두리 없음) */
export function Header({
  data,
  regionText,
  onPressRegion,
  onBack,
}: {
  data: AppData;
  regionText: string;
  onPressRegion: () => void;
  onBack?: () => void;
}) {
  const brand = data.brand || (data.wordmark || '').split('·').pop()?.trim() || '';
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: layout.screenPadding,
        paddingTop: 6,
        paddingBottom: 10
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        {onBack ? (
          <Pressable onPress={onBack} hitSlop={8} accessibilityRole="button" accessibilityLabel="포털로 돌아가기"
            style={({ pressed }) => ({ opacity: pressed ? 0.55 : 1, marginRight: 8 })}>
            <Glyph name="chevronDown" size={16} color={colors.sub} />
          </Pressable>
        ) : null}
        <AppText size={17} weight="bold" style={{ letterSpacing: -0.03 * 17 }}>
          늘품
        </AppText>
        <AppText size={17} weight="bold" color={colors.fade} style={{ marginHorizontal: 5 }}>
          ·
        </AppText>
        <View style={{ backgroundColor: colors.butter, borderRadius: 7, paddingHorizontal: 7, paddingVertical: 3 }}>
          <AppText size={15} weight="extra" style={{ letterSpacing: -0.03 * 15 }}>
            {brand}
          </AppText>
        </View>
      </View>

      <Pressable
        onPress={onPressRegion}
        accessibilityRole="button"
        accessibilityLabel="조건과 지역 설정"
        hitSlop={8}
        style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', opacity: pressed ? 0.55 : 1 })}
      >
        <AppText size={13.5} color={colors.sub} weight="bold">
          {regionText}
        </AppText>
        <View style={{ marginLeft: 3 }}>
          <Glyph name="chevronDown" size={12} color={colors.mute} />
        </View>
      </Pressable>
    </View>
  );
}
