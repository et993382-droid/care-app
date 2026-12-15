import React from 'react';
import { Pressable, View } from 'react-native';
import { AppText } from './AppText';
import { Glyph } from './Icon';
import { colors } from './theme';

export type TabKey = 'home' | 'checklist' | 'saved' | 'info';

const TABS: { key: TabKey; label: string; glyph: string }[] = [
  { key: 'home', label: '홈', glyph: 'tabHome' },
  { key: 'checklist', label: '체크', glyph: 'tabCheck' },
  { key: 'saved', label: '관심', glyph: 'tabSaved' },
  { key: 'info', label: '안내', glyph: 'tabInfo' }
];

/** 하단 탭바 — 22px 면 아이콘 + 11px 라벨, 선택 시 리치 앰버 (디자인 시스템 §6-9) */
export function TabBar({ active, onChange }: { active: TabKey; onChange: (tab: TabKey) => void }) {
  return (
    <View
      style={{
        flexDirection: 'row',
        borderTopWidth: 1,
        borderTopColor: colors.hairline,
        backgroundColor: colors.bg,
        paddingBottom: 2
      }}
    >
      {TABS.map((tab) => {
        const on = tab.key === active;
        return (
          <Pressable
            key={tab.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            accessibilityLabel={tab.label}
            onPress={() => onChange(tab.key)}
            style={{ flex: 1, height: 55, alignItems: 'center', justifyContent: 'center' }}
          >
            <Glyph name={tab.glyph} size={22} color={on ? colors.amber : '#9AA4B0'} />
            <AppText
              size={11}
              weight={on ? 'bold' : 'regular'}
              color={on ? colors.ink : colors.mute}
              style={{ marginTop: 3 }}
            >
              {tab.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
