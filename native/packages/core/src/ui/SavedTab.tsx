import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, TextInput, View } from 'react-native';
import type { SavedStatus } from '../types';
import { SAVED_STATUSES } from '../types';
import type { NeulpumStore } from '../data/store';
import { findPolicy } from '../engine/filter';
import { AppText, Hairline, ScreenHead } from './AppText';
import { showToast } from './Toast';
import { colors, layout, type } from './theme';

export function SavedTab({ store, onOpenDetail }: { store: NeulpumStore; onOpenDetail: (policyId: string) => void }) {
  const { data, saved, actions } = store;
  const [drafts, setDrafts] = useState<Record<string, string>>({});

  const rows = useMemo(
    () =>
      saved.flatMap((entry) => {
        const policy = findPolicy(data, entry.policyId);
        return policy ? [{ entry, policy }] : [];
      }),
    [data, saved]
  );

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 32 }} keyboardShouldPersistTaps="handled">
      <ScreenHead title="내가 담은 혜택" sub="신청 상태와 메모를 남겨 두면 다음 신청 때 바로 이어져요." />

      {rows.length === 0 ? (
        <View style={{ paddingHorizontal: layout.screenPadding, paddingVertical: 26 }}>
          <AppText size={14} color={colors.mute} style={{ lineHeight: 22 }}>
            아직 담은 혜택이 없어요.{'\n'}혜택 목록의 북마크를 누르면 여기에 모여요.
          </AppText>
        </View>
      ) : (
        rows.map(({ entry, policy }, index) => {
          const memo = drafts[policy.id] ?? entry.memo;
          return (
            <View key={policy.id}>
              <View style={{ paddingHorizontal: layout.screenPadding, paddingVertical: 16 }}>
                <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
                  <Pressable
                    onPress={() => onOpenDetail(policy.id)}
                    style={({ pressed }) => ({ flex: 1, opacity: pressed ? 0.6 : 1 })}
                    accessibilityRole="button"
                    accessibilityLabel={`${policy.name} 자세히 보기`}
                  >
                    <AppText size={16} weight="bold">
                      {policy.name}
                    </AppText>
                    <AppText size={13} weight="bold" color={colors.amber} style={{ marginTop: 3 }} numberOfLines={1}>
                      {policy.highlights?.[0] || policy.amount || policy.lead || ''}
                    </AppText>
                  </Pressable>
                  <Pressable
                    onPress={() => {
                      void actions.removeSaved(policy.id);
                      showToast('관심에서 뺐어요');
                    }}
                    hitSlop={8}
                    accessibilityLabel={`${policy.name} 관심에서 빼기`}
                  >
                    <AppText size={12.5} color={colors.mute}>
                      빼기
                    </AppText>
                  </Pressable>
                </View>

                <View style={{ flexDirection: 'row', marginTop: 12, gap: 6 }}>
                  {SAVED_STATUSES.map((status) => {
                    const on = entry.status === status;
                    return (
                      <Pressable
                        key={status}
                        onPress={() => void actions.setStatus(policy.id, status as SavedStatus)}
                        accessibilityRole="button"
                        accessibilityState={{ selected: on }}
                        style={{
                          paddingHorizontal: 12,
                          paddingVertical: 7,
                          borderRadius: 999,
                          backgroundColor: on ? colors.butter : colors.band
                        }}
                      >
                        <AppText size={12} weight={on ? 'bold' : 'regular'} color={on ? colors.ink : colors.mute}>
                          {status}
                        </AppText>
                      </Pressable>
                    );
                  })}
                </View>

                <TextInput
                  value={memo}
                  onChangeText={(text) => setDrafts((prev) => ({ ...prev, [policy.id]: text }))}
                  onEndEditing={() => {
                    const next = drafts[policy.id];
                    if (next !== undefined && next !== entry.memo) {
                      void actions.setMemo(policy.id, next);
                      showToast('메모를 저장했어요');
                    }
                  }}
                  placeholder="메모 (예: 12/20 주민센터 방문)"
                  placeholderTextColor={colors.fade}
                  maxLength={60}
                  style={[
                    type(13.5, 'regular', colors.ink),
                    {
                      marginTop: 10,
                      backgroundColor: colors.band,
                      borderRadius: 10,
                      paddingHorizontal: 12,
                      paddingVertical: 10
                    }
                  ]}
                  accessibilityLabel="메모"
                />
              </View>
              {index < rows.length - 1 ? <Hairline /> : null}
            </View>
          );
        })
      )}
    </ScrollView>
  );
}
