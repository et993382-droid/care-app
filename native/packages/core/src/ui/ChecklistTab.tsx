import React, { useEffect, useMemo, useRef } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import type { AppData } from '../types';
import type { NeulpumStore } from '../data/store';
import { AppText, Hairline, ScreenHead } from './AppText';
import { Glyph } from './Icon';
import { showToast } from './Toast';
import { colors, layout, numeric } from './theme';

export function ChecklistTab({ store }: { store: NeulpumStore }) {
  const { data, month, monthChecks, actions } = store;
  const monthRef = useRef<React.ComponentRef<typeof ScrollView> | null>(null);

  // 이번 달 칩이 화면 가운데 오도록 스크롤합니다(12월이면 오른쪽 끝).
  useEffect(() => {
    monthRef.current?.scrollTo({ x: Math.max(0, (month - 1) * 54 - 90), animated: false });
  }, [month]);
  const items = useMemo(() => data.checklists[String(month)] || [], [data.checklists, month]);
  const done = monthChecks;
  const percent = items.length ? Math.round((done.length / items.length) * 100) : 0;

  const completedMonths = useMemo(() => {
    const set = new Set<number>();
    for (let m = 1; m <= 12; m += 1) {
      const total = (data.checklists[String(m)] || []).length;
      if (total) set.add(m);
    }
    return set;
  }, [data.checklists]);

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 28 }} showsVerticalScrollIndicator={false}>
      <ScreenHead
        title="이번 달 챙길 일"
        sub={
          items.length
            ? `${items.length}개 중 ${done.length}개를 챙겼어요. 체크한 내용은 이 기기에 저장됩니다.`
            : '이번 달에 챙길 일이 없어요. 다른 달을 눌러 보세요.'
        }
      />

      {/* 진행률 */}
      <View style={{ paddingHorizontal: layout.screenPadding }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <AppText size={13} color={colors.sub}>
            {month}월 진행률
          </AppText>
          <AppText size={13} weight="bold" color={colors.amberDeep} style={numeric}>
            {percent}%
          </AppText>
        </View>
        <View style={{ height: 6, backgroundColor: colors.band, borderRadius: 999, marginTop: 7 }}>
          <View
            style={{
              width: `${percent}%`,
              height: 6,
              backgroundColor: colors.butter,
              borderRadius: 999
            }}
          />
        </View>
      </View>

      {/* 월 선택 */}
      <ScrollView
        ref={monthRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: layout.screenPadding, gap: 6, paddingVertical: 16 }}
      >
        {Array.from({ length: 12 }, (_, index) => index + 1).map((m) => {
          const on = m === month;
          const hasItems = completedMonths.has(m);
          return (
            <Pressable
              key={m}
              onPress={() => void actions.selectMonth(m)}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              style={{
                width: 48,
                paddingVertical: 8,
                borderRadius: 999,
                backgroundColor: on ? colors.butter : colors.band,
                alignItems: 'center'
              }}
            >
              <AppText size={12.5} weight={on ? 'bold' : 'regular'} color={on ? colors.ink : hasItems ? colors.sub : colors.fade}>
                {m}월
              </AppText>
            </Pressable>
          );
        })}
      </ScrollView>

      {items.length === 0 ? (
        <View style={{ paddingHorizontal: layout.screenPadding, paddingVertical: 18 }}>
          <AppText size={14} color={colors.mute}>
            이번 달은 체크할 일정이 없어요.
          </AppText>
        </View>
      ) : (
        items.map((item, index) => {
          const on = done.includes(item.id);
          return (
            <View key={item.id}>
              <Pressable
                onPress={() => {
                  void actions.toggleMonthItem(item.id);
                  if (!on) showToast('하나 챙겼어요');
                }}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: on }}
                accessibilityLabel={item.text}
                style={({ pressed }) => ({
                  flexDirection: 'row',
                  paddingHorizontal: layout.screenPadding,
                  paddingVertical: 14,
                  opacity: pressed ? 0.65 : 1
                })}
              >
                <View
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: 7,
                    marginTop: 1,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: on ? colors.butter : colors.bg,
                    borderWidth: on ? 0 : 1.5,
                    borderColor: '#DDE2E8'
                  }}
                >
                  {on ? <Glyph name="check" size={12} color={colors.ink} /> : null}
                </View>
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <AppText size={14.5} color={on ? colors.mute : colors.ink} style={{ lineHeight: 21 }}>
                    {item.text}
                  </AppText>
                  <View
                    style={{
                      alignSelf: 'flex-start',
                      marginTop: 6,
                      backgroundColor: colors.band,
                      borderRadius: 6,
                      paddingHorizontal: 7,
                      paddingVertical: 2.5
                    }}
                  >
                    <AppText size={10.5} color={colors.mute} weight="bold">
                      {item.type}
                    </AppText>
                  </View>
                </View>
              </Pressable>
              {index < items.length - 1 ? <Hairline /> : null}
            </View>
          );
        })
      )}

      <AppText size={11.5} color={colors.mute} style={{ paddingHorizontal: layout.screenPadding, marginTop: 16, lineHeight: 17 }}>
        {data.quarterLabel || data.meta.currentQuarterLabel || ''} 기준 체크리스트예요. 항목은 분기마다 새로 검수합니다.
      </AppText>
    </ScrollView>
  );
}
