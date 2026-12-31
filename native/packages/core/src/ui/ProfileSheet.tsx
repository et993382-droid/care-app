import React, { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { AppData, Profile, ProfileField } from '../types';
import { defaultProfile, stageLabel, stageOfAge } from '../engine/profile';
import { AppText } from './AppText';
import { Glyph } from './Icon';
import { showToast } from './Toast';
import { colors, layout, shadow, type } from './theme';

/** 조건 설정 시트 — 필드 정의(profileFields)를 그대로 그립니다. */
export function ProfileSheet({
  visible,
  data,
  profile,
  onApply,
  onClear,
  onClose
}: {
  visible: boolean;
  data: AppData;
  profile: Profile;
  onApply: (next: Profile) => void;
  onClear: () => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState<Profile>(profile);
  // 안드로이드 edge-to-edge 에서는 Modal 창이 시스템 내비게이션 바(3버튼) 뒤까지 내려옵니다.
  // 하단 액션 바가 바에 가리지 않도록 내비게이션 바 높이만큼 아래 여백을 더합니다.
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (visible) setDraft(profile);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  const setValue = (field: ProfileField, value: string | number | string[] | null) => {
    setDraft((prev) => {
      const next: Profile = { ...prev, [field.key]: value };
      if (field.kind === 'number' && field.key === 'age' && typeof value === 'number') {
        next.stage = stageOfAge(value, data);
      }
      return next;
    });
  };

  const apply = () => {
    const ageField = data.profileFields.find((field) => field.key === 'age');
    if (ageField) {
      const raw = draft.age;
      if (raw !== null && raw !== undefined && raw !== '') {
        const age = Number(raw);
        const min = ageField.min ?? 0;
        const max = ageField.max ?? 19;
        if (Number.isNaN(age) || age < min || age > max) {
          showToast(`나이는 ${min}~${max}세로 넣어 주세요`);
          return;
        }
        draft.age = age;
      } else {
        draft.age = null;
      }
    }
    onApply(draft);
    onClose();
  };

  const ageHint = (() => {
    const ageField = data.profileFields.find((field) => field.key === 'age');
    if (!ageField) return null;
    const raw = draft.age;
    if (raw === null || raw === undefined || raw === '') return ageField.hint || '만 나이는 생일이 지난 기준이에요.';
    const age = Number(raw);
    if (Number.isNaN(age)) return ageField.hint || '';
    return `만 ${age}세 → ${stageLabel(data, stageOfAge(age, data))} 단계로 골라 드려요.`;
  })();

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, justifyContent: 'flex-end' }}>
        <Pressable style={[StyleSheet.absoluteFill, { backgroundColor: colors.scrim }]} onPress={onClose} accessibilityLabel="닫기" />
        <View style={[styles.panel, shadow.sheet]}>
          <View style={{ alignItems: 'center', paddingTop: 8 }}>
            <View style={{ width: 36, height: 4, borderRadius: 999, backgroundColor: '#DDE2E8' }} />
          </View>

          <View style={{ paddingHorizontal: layout.screenPadding, paddingTop: 12, paddingBottom: 6 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <View style={{ flex: 1, paddingRight: 12 }}>
                <AppText size={20} weight="extra" style={{ letterSpacing: -0.03 * 20 }}>
                  {data.app === 'aga' ? '시기와 조건' : data.app === 'geongang' ? '질환과 조건' : '아이 조건'}
                </AppText>
                <AppText size={12.5} color={colors.mute} style={{ marginTop: 5, lineHeight: 18 }}>
                  조건을 넣으면 지금 챙길 혜택만 골라 드려요.
                </AppText>
              </View>
              <Pressable onPress={onClose} hitSlop={10} accessibilityRole="button" accessibilityLabel="닫기">
                <Glyph name="close" size={16} color={colors.mute} />
              </Pressable>
            </View>
          </View>

          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={{ paddingHorizontal: layout.screenPadding, paddingBottom: 16 }}
            keyboardShouldPersistTaps="handled"
          >
            {data.profileFields.map((field) => (
              <View key={field.key} style={{ paddingTop: 16 }}>
                <AppText size={12.5} weight="bold" color={colors.ink} style={{ marginBottom: 8 }}>
                  {field.label}
                </AppText>

                {field.kind === 'number' ? (
                  <>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <TextInput
                        value={draft[field.key] == null ? '' : String(draft[field.key])}
                        onChangeText={(text) => setValue(field, text === '' ? null : Number(text.replace(/[^0-9]/g, '')))}
                        keyboardType="number-pad"
                        placeholder="예: 7"
                        placeholderTextColor={colors.fade}
                        maxLength={2}
                        style={[
                          type(15, 'bold', colors.ink),
                          {
                            flex: 1,
                            backgroundColor: colors.band,
                            borderRadius: 12,
                            paddingHorizontal: 14,
                            paddingVertical: 12
                          }
                        ]}
                        accessibilityLabel={field.label}
                      />
                      {field.unit ? (
                        <AppText size={14} color={colors.sub} style={{ marginLeft: 8 }}>
                          {field.unit}
                        </AppText>
                      ) : null}
                    </View>
                    {ageHint ? (
                      <AppText size={11.5} color={colors.mute} style={{ marginTop: 7 }}>
                        {ageHint}
                      </AppText>
                    ) : null}
                  </>
                ) : field.kind === 'multi' ? (
                  <Chips
                    multiple
                    options={(field.options || []).map((option) => ({ id: option.id, label: option.label }))}
                    values={Array.isArray(draft[field.key]) ? (draft[field.key] as string[]) : []}
                    onSelect={(id) => {
                      const current = Array.isArray(draft[field.key]) ? (draft[field.key] as string[]) : [];
                      const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
                      setValue(field, next);
                    }}
                  />
                ) : field.key === 'stage' ? (
                  <Chips
                    options={[{ id: 'all', label: data.hero?.stageAllLabel || '전체' }].concat(
                      (data.meta.stages || []).map((stage) => ({ id: stage.id, label: stage.label }))
                    )}
                    values={[String(draft[field.key] ?? 'all')]}
                    onSelect={(id) => setValue(field, id)}
                  />
                ) : (
                  <>
                    <Chips
                      options={(field.options || []).map((option) => ({ id: option.id, label: option.label }))}
                      values={[String(draft[field.key] ?? '')]}
                      onSelect={(id) => {
                        setValue(field, id);
                        if (field.hint) showToast(field.hint);
                      }}
                    />
                    {field.hint ? (
                      <AppText size={11.5} color={colors.mute} style={{ marginTop: 7 }}>
                        {field.hint}
                      </AppText>
                    ) : null}
                  </>
                )}
              </View>
            ))}
          </ScrollView>

          <View
            style={{
              flexDirection: 'row',
              gap: 8,
              paddingHorizontal: layout.screenPadding,
              paddingTop: 10,
              paddingBottom: Math.max(22, insets.bottom + 12),
              borderTopWidth: 1,
              borderTopColor: colors.hairline
            }}
          >
            <Pressable
              onPress={() => {
                onClear();
                setDraft(defaultProfile(data));
                showToast('조건을 지웠어요');
              }}
              accessibilityRole="button"
              style={({ pressed }) => ({
                paddingHorizontal: 18,
                paddingVertical: 14,
                borderRadius: 12,
                backgroundColor: colors.band,
                opacity: pressed ? 0.7 : 1
              })}
            >
              <AppText size={13.5} weight="bold" color={colors.sub}>
                지우기
              </AppText>
            </Pressable>
            <Pressable
              onPress={apply}
              accessibilityRole="button"
              style={({ pressed }) => ({
                flex: 1,
                minWidth: 0,
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: 12,
                paddingVertical: 14,
                backgroundColor: colors.butter,
                opacity: pressed ? 0.8 : 1
              })}
            >
              <AppText size={14} weight="bold">
                이 조건으로 보기
              </AppText>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

function Chips({
  options,
  values,
  onSelect,
  multiple = false
}: {
  options: { id: string; label: string }[];
  values: string[];
  onSelect: (id: string) => void;
  multiple?: boolean;
}) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
      {options.map((option) => {
        const on = values.includes(option.id);
        return (
          <Pressable
            key={option.id}
            onPress={() => onSelect(option.id)}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            accessibilityLabel={`${option.label}${multiple ? ' (여러 개 선택 가능)' : ''}`}
            style={{
              paddingHorizontal: 12,
              paddingVertical: 9,
              borderRadius: 999,
              backgroundColor: on ? colors.butter : colors.band
            }}
          >
            <AppText size={12.5} weight={on ? 'bold' : 'regular'} color={on ? colors.ink : colors.sub}>
              {option.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    backgroundColor: colors.bg,
    borderTopLeftRadius: layout.sheetRadius,
    borderTopRightRadius: layout.sheetRadius,
    maxHeight: '88%',
    paddingTop: 4
  }
});
