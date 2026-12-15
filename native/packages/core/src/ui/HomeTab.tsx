import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import type { AppData, Policy, Profile } from '../types';
import { filterPolicies } from '../engine/filter';
import { computeHero, heroAmountText, heroNoteText, manWon } from '../engine/hero';
import { conditionText, isProfileEmpty, stageLabel } from '../engine/profile';
import { deadlineBadge, monthDayText, nearestDeadline, rowDeadlineFlag } from '../engine/deadline';
import type { NeulpumStore } from '../data/store';
import { AppText, Band, Hairline } from './AppText';
import { DuotoneIcon, Glyph } from './Icon';
import { resolveLook } from './look';
import { showToast } from './Toast';
import { colors, layout, numeric, type } from './theme';

export function HomeTab({
  store,
  onOpenDetail,
  onOpenProfile
}: {
  store: NeulpumStore;
  onOpenDetail: (policyId: string) => void;
  onOpenProfile: () => void;
}) {
  const { data, profile, savedMap, actions } = store;
  const [query, setQuery] = useState('');
  const stage = (profile.stage as string) || 'all';

  const matched = useMemo(() => filterPolicies(data, profile, { stage, query }), [data, profile, stage, query]);
  const hero = useMemo(() => computeHero(data, matched, profile), [data, matched, profile]);
  const nearest = useMemo(() => nearestDeadline(data.meta.deadlines), [data.meta.deadlines]);
  const empty = isProfileEmpty(data, profile);
  const moneyKind = hero.kind;

  return (
    <ScrollView
      contentContainerStyle={{ paddingBottom: 28 }}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {/* 히어로 */}
      <View style={{ paddingHorizontal: layout.screenPadding, paddingTop: 8 }}>
        <Pressable
          onPress={onOpenProfile}
          accessibilityRole="button"
          accessibilityLabel="조건 설정 열기"
          hitSlop={6}
          style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', opacity: pressed ? 0.6 : 1 })}
        >
          <AppText size={14} weight="bold" color={colors.sub}>
            {empty ? data.hero?.emptyCondition || '조건 넣기' : conditionText(data, profile)}
          </AppText>
          {empty ? null : (
            <AppText size={14} weight="bold" color={colors.amberDeep} style={{ marginLeft: 8 }}>
              변경
            </AppText>
          )}
          <View style={{ marginLeft: 2 }}>
            <Glyph name="chevronRight" size={12} color={colors.amberDeep} />
          </View>
        </Pressable>

        {hero.empty ? (
          <AppText size={20} weight="bold" color={colors.sub} style={{ marginTop: 12, lineHeight: 28 }}>
            {heroAmountText(data, hero)}
          </AppText>
        ) : (
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', marginTop: 10 }}>
            <AppText size={16} weight="bold" color={colors.sub} style={{ marginRight: 7, marginBottom: 4 }}>
              {moneyKind === 'limit' ? '최대' : '월 최대'}
            </AppText>
            <AppText
              size={32}
              weight="extra"
              style={[numeric, { letterSpacing: -0.03 * 32, lineHeight: 40 }]}
              numberOfLines={1}
            >
              {heroAmountText(data, hero)}
            </AppText>
          </View>
        )}

        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
          <AppText size={14} color={colors.sub}>
            {empty ? '전체 혜택' : '받을 수 있는 혜택'}{' '}
          </AppText>
          <AppText size={14} weight="bold" color={colors.sub} style={numeric}>
            {hero.count}
          </AppText>
          <AppText size={14} color={colors.sub}>
            건
          </AppText>
        </View>

        <AppText size={11.5} color={colors.mute} style={{ marginTop: 8, lineHeight: 17 }}>
          {heroNoteText(data, hero)}
        </AppText>
      </View>

      {/* 알림 바 */}
      {nearest ? (
        <View style={{ paddingHorizontal: layout.screenPadding, marginTop: 16 }}>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              if (nearest.item.policyId) onOpenDetail(nearest.item.policyId);
            }}
            style={({ pressed }) => ({
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: colors.butterSoft,
              borderRadius: 10,
              paddingHorizontal: 12,
              paddingVertical: 11,
              opacity: pressed ? 0.7 : 1
            })}
          >
            <Glyph name="clock" size={13} color={colors.amberDeep} />
            <AppText size={12.5} weight="bold" color={colors.amberDeep} style={{ marginLeft: 6 }}>
              {deadlineBadge(nearest.days)}
            </AppText>
            <AppText size={13} color={colors.ink} numberOfLines={1} style={{ flex: 1, marginLeft: 8 }}>
              {nearest.item.label}
            </AppText>
            <AppText size={12} color={colors.mute} style={[numeric, { marginLeft: 8 }]}>
              {monthDayText(nearest.at)}
            </AppText>
            <View style={{ marginLeft: 4 }}>
              <Glyph name="chevronRight" size={13} color={colors.fade} />
            </View>
          </Pressable>
        </View>
      ) : null}

      <View style={{ height: 20 }} />
      <Band />
      <View style={{ height: 14 }} />

      {/* 필터 */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: layout.screenPadding, gap: 6 }}
      >
        {[{ id: 'all', label: data.hero?.stageAllLabel || '전체' }]
          .concat((data.meta.stages || []).map((s) => ({ id: s.id, label: s.label })))
          .map((option) => {
            const on = stage === option.id;
            return (
              <Pressable
                key={option.id}
                onPress={() => void actions.setStage(option.id)}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                style={{
                  backgroundColor: on ? colors.butter : 'transparent',
                  borderRadius: 999,
                  paddingHorizontal: 13,
                  paddingVertical: 8
                }}
              >
                <AppText size={13} weight={on ? 'bold' : 'regular'} color={on ? colors.ink : colors.mute}>
                  {option.label}
                </AppText>
              </Pressable>
            );
          })}
      </ScrollView>

      {/* 검색 */}
      <View style={{ paddingHorizontal: layout.screenPadding, marginTop: 12 }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: colors.band,
            borderRadius: 12,
            height: 44,
            paddingHorizontal: 12
          }}
        >
          <Glyph name="search" size={18} color={colors.mute} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={data.hero?.searchPlaceholder || '혜택 이름, 지원금, 기관'}
            placeholderTextColor={colors.fade}
            returnKeyType="search"
            style={[type(14, 'regular', colors.ink), { flex: 1, marginLeft: 8, height: 44, padding: 0 }]}
            accessibilityLabel="혜택 검색"
          />
          {query ? (
            <Pressable onPress={() => setQuery('')} hitSlop={8} accessibilityLabel="검색어 지우기">
              <Glyph name="close" size={15} color={colors.mute} />
            </Pressable>
          ) : null}
        </View>
      </View>

      {/* 목록 헤더 */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          paddingHorizontal: layout.screenPadding,
          paddingTop: 20,
          paddingBottom: 6
        }}
      >
        <AppText size={16} weight="bold">
          {stage === 'all' ? '지금 챙길 혜택' : `${stageLabel(data, stage)}에 챙길 혜택`}
        </AppText>
        <AppText size={12.5} color={colors.mute} style={numeric}>
          {matched.length}건
        </AppText>
      </View>

      {matched.length === 0 ? (
        <View style={{ paddingHorizontal: layout.screenPadding, paddingVertical: 28 }}>
          <AppText size={14} color={colors.mute} style={{ lineHeight: 21 }}>
            조건에 맞는 혜택이 없어요.{'\n'}검색어를 지우거나 시기를 바꿔 보세요.
          </AppText>
        </View>
      ) : (
        matched.map((policy) => (
          <PolicyRow
            key={policy.id}
            data={data}
            policy={policy}
            saved={Boolean(savedMap[policy.id])}
            flag={rowDeadlineFlag(policy, nearest)}
            onOpen={() => onOpenDetail(policy.id)}
            onToggleSave={() => {
              void actions.toggleSave(policy.id);
              showToast(savedMap[policy.id] ? '관심에서 뺐어요' : '관심에 담았어요');
            }}
          />
        ))
      )}

      {moneyKind === 'limit' && hero.won > 0 ? (
        <AppText size={11.5} color={colors.mute} style={{ paddingHorizontal: layout.screenPadding, marginTop: 14 }}>
          한도는 {manWon(hero.won)}까지예요. 실제로는 일부만 겹쳐 받을 수 있어요.
        </AppText>
      ) : null}
    </ScrollView>
  );
}

export function PolicyRow({
  data,
  policy,
  saved,
  flag,
  onOpen,
  onToggleSave
}: {
  data: AppData;
  policy: Policy;
  saved: boolean;
  flag: string;
  onOpen: () => void;
  onToggleSave: () => void;
}) {
  const look = resolveLook(data, policy);
  const amount = policy.highlights?.[0] || policy.amount || policy.lead || '';
  return (
    <View>
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingLeft: layout.screenPadding }}>
        <Pressable
          onPress={onOpen}
          accessibilityRole="button"
          accessibilityLabel={`${policy.name} 자세히 보기`}
          style={({ pressed }) => ({
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center',
            paddingVertical: layout.rowPaddingV,
            opacity: pressed ? 0.65 : 1
          })}
        >
          <DuotoneIcon name={look.icon} tone={look.tone} />
          <View style={{ flex: 1, marginLeft: 12, paddingRight: 8 }}>
            <AppText size={16} weight="bold" numberOfLines={1}>
              {policy.name}
            </AppText>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 3, flexWrap: 'wrap' }}>
              {flag ? (
                <View
                  style={{
                    backgroundColor: colors.butter,
                    borderRadius: 5,
                    paddingHorizontal: 5,
                    paddingVertical: 1.5,
                    marginRight: 6
                  }}
                >
                  <AppText size={10.5} weight="bold" style={numeric}>
                    {flag}
                  </AppText>
                </View>
              ) : null}
              <AppText size={13.5} weight="bold" color={colors.amber} numberOfLines={1} style={[{ flexShrink: 1 }, numeric]}>
                {amount}
              </AppText>
            </View>
            <AppText size={12.5} color={colors.mute} numberOfLines={1} style={{ marginTop: 3 }}>
              {policy.targetLine || `${policy.stageLabel}${policy.regTypes?.length ? ' · ' + policy.regTypes.map((r) => (r === 'registered' ? '등록' : '미등록')).join('·') : ''}`}
            </AppText>
          </View>
        </Pressable>
        <Pressable
          onPress={onToggleSave}
          accessibilityRole="button"
          accessibilityState={{ selected: saved }}
          accessibilityLabel={`${policy.name} 관심에 담기`}
          hitSlop={6}
          style={{ width: layout.touch, height: 52, alignItems: 'center', justifyContent: 'center' }}
        >
          <Glyph name="bookmark" size={20} color={saved ? colors.amber : colors.fade} />
        </Pressable>
        <View style={{ width: 6 }} />
      </View>
      <View style={{ marginLeft: layout.screenPadding + layout.iconBox + 12 }}>
        <Hairline />
      </View>
    </View>
  );
}
