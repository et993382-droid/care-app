import React, { useEffect, useRef } from 'react';
import { Linking, Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { AppData, Policy, PolicyTable } from '../types';
import type { NeulpumStore } from '../data/store';
import { localTextFor, regionLabelFor } from '../engine/profile';
import { deadlineBadge, nearestDeadline, rowDeadlineFlag } from '../engine/deadline';
import { AppText } from './AppText';
import { Glyph } from './Icon';
import { showToast } from './Toast';
import { colors, layout, numeric, shadow } from './theme';

const DOC_LABEL: Record<string, string> = {
  required: '필수',
  conditional: '해당 시',
  check: '기관 확인'
};

const DOC_TONE: Record<string, { bg: string; fg: string }> = {
  required: { bg: colors.butterTint, fg: colors.amberDeep },
  conditional: { bg: colors.band, fg: colors.mute },
  check: { bg: colors.band, fg: colors.fade }
};

export function DetailSheet({
  visible,
  policy,
  store,
  onClose
}: {
  visible: boolean;
  policy: Policy | null;
  store: NeulpumStore;
  onClose: () => void;
}) {
  const { data, profile, savedMap, docChecks, actions } = store;
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView> | null>(null);
  // 안드로이드 edge-to-edge 에서는 Modal 창이 시스템 내비게이션 바(3버튼) 뒤까지 내려옵니다.
  // 하단 액션 바가 바에 가리지 않도록 내비게이션 바 높이만큼 아래 여백을 더합니다.
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (visible && policy) {
      void actions.loadDocChecks(policy.id);
      scrollRef.current?.scrollTo({ y: 0, animated: false });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, policy?.id]);

  if (!policy) return null;

  const nearest = nearestDeadline(data.meta.deadlines);
  const flag = rowDeadlineFlag(policy, nearest);
  const saved = Boolean(savedMap[policy.id]);
  const done = docChecks[policy.id] ?? [];
  const local = localTextFor(data, policy, profile);
  const ctaLabel = data.meta.ctaLabel || '공식 페이지에서 확인하기';
  const openUrl = (url?: string) => {
    if (!url) return;
    Linking.openURL(url).catch(() => showToast('링크를 열 수 없어요'));
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, justifyContent: 'flex-end' }}>
        <Pressable style={[StyleSheet.absoluteFill, { backgroundColor: colors.scrim }]} onPress={onClose} accessibilityLabel="닫기" />
        <View style={[styles.panel, shadow.sheet]}>
          <View style={{ alignItems: 'center', paddingTop: 8 }}>
            <View style={{ width: 36, height: 4, borderRadius: 999, backgroundColor: '#DDE2E8' }} />
          </View>

          <View style={{ paddingHorizontal: layout.screenPadding, paddingTop: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', flexShrink: 1 }}>
                <AppText size={12} weight="bold" color={colors.amberDeep} numberOfLines={1}>
                  {(policy.categories || []).join(' · ')}
                </AppText>
                {flag ? (
                  <View style={{ backgroundColor: colors.butter, borderRadius: 5, paddingHorizontal: 5, paddingVertical: 1.5, marginLeft: 8 }}>
                    <AppText size={10.5} weight="bold" style={numeric}>
                      {flag === 'D-DAY' ? deadlineBadge(0) : `${flag} 마감`}
                    </AppText>
                  </View>
                ) : null}
              </View>
              <Pressable onPress={onClose} hitSlop={10} accessibilityRole="button" accessibilityLabel="닫기">
                <Glyph name="close" size={16} color={colors.mute} />
              </Pressable>
            </View>

            <AppText size={22} weight="extra" style={{ marginTop: 8, letterSpacing: -0.03 * 22 }}>
              {policy.name}
            </AppText>
            <AppText size={13} color={colors.mute} style={{ marginTop: 5, lineHeight: 19 }}>
              {[policy.stageLabel, policy.summary].filter(Boolean).join(' · ')}
            </AppText>
          </View>

          <ScrollView
            ref={scrollRef}
            style={{ flex: 1, marginTop: 6 }}
            contentContainerStyle={{ paddingBottom: 18 }}
            showsVerticalScrollIndicator={false}
          >
            <Section label="받는 혜택">
              <AppText size={17} weight="bold" color={colors.amber} style={numeric}>
                {policy.highlights?.[0] || policy.amount || policy.lead || ''}
              </AppText>
              <AppText size={13.5} color={colors.sub} style={{ marginTop: 8, lineHeight: 21 }}>
                {policy.benefit}
              </AppText>
              {policy.table ? <PolicyTableView table={policy.table} /> : null}
            </Section>

            {policy.ageRules?.length ? (
              <Section label="신청 대상">
                {policy.ageRules.map((rule) => (
                  <Bullet key={rule}>{rule}</Bullet>
                ))}
              </Section>
            ) : null}

            {policy.docs?.length ? (
              <Section label="준비 서류 · 체크해 두세요">
                {policy.docs.map((doc, index) => {
                  const on = done.includes(index);
                  const tone = DOC_TONE[doc.type] || DOC_TONE.check;
                  return (
                    <Pressable
                      key={`${doc.label}-${index}`}
                      onPress={() => void actions.toggleDoc(policy.id, index)}
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: on }}
                      accessibilityLabel={doc.label}
                      style={({ pressed }) => ({
                        flexDirection: 'row',
                        alignItems: 'flex-start',
                        paddingVertical: 9,
                        opacity: pressed ? 0.65 : 1
                      })}
                    >
                      <View
                        style={{
                          width: 20,
                          height: 20,
                          borderRadius: 6,
                          marginTop: 1,
                          alignItems: 'center',
                          justifyContent: 'center',
                          backgroundColor: on ? colors.butter : colors.bg,
                          borderWidth: on ? 0 : 1.5,
                          borderColor: '#DDE2E8'
                        }}
                      >
                        {on ? <Glyph name="check" size={11} color={colors.ink} /> : null}
                      </View>
                      <View style={{ flex: 1, marginLeft: 10 }}>
                        <AppText size={13.5} color={on ? colors.mute : colors.ink} style={{ lineHeight: 20 }}>
                          {doc.label}
                        </AppText>
                        {doc.note ? (
                          <AppText size={11.5} color={colors.mute} style={{ marginTop: 3, lineHeight: 17 }}>
                            {doc.note}
                          </AppText>
                        ) : null}
                      </View>
                      <View style={{ backgroundColor: tone.bg, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2.5, marginLeft: 8 }}>
                        <AppText size={10.5} weight="bold" color={tone.fg}>
                          {DOC_LABEL[doc.type] || ''}
                        </AppText>
                      </View>
                    </Pressable>
                  );
                })}
              </Section>
            ) : null}

            {local ? (
              <Section label={`${regionLabelFor(data, policy, profile)} 기준`}>
                <View style={{ backgroundColor: colors.butterSoft, borderRadius: 10, padding: 12 }}>
                  <AppText size={13} color="#6B5200" style={{ lineHeight: 20 }}>
                    {local}
                  </AppText>
                </View>
              </Section>
            ) : null}

            {policy.caution ? (
              <Section label="놓치면 아쉬워요">
                <View style={{ backgroundColor: colors.band, borderRadius: 10, padding: 12 }}>
                  <AppText size={13} color={colors.sub} style={{ lineHeight: 20 }}>
                    {policy.caution}
                  </AppText>
                </View>
              </Section>
            ) : null}

            {policy.overlapTags?.length ? (
              <Section label="겹쳐 받을 때">
                {policy.overlapTags.map((tag) => (
                  <Bullet key={tag}>{tag}</Bullet>
                ))}
              </Section>
            ) : null}

            {policy.table2 ? (
              <Section label={policy.table2.title || '참고 표'}>
                <PolicyTableView table={policy.table2} />
              </Section>
            ) : null}

            <Section label="신청 창구 · 문의">
              <InfoRow label="접수" value={policy.channel} />
              {policy.timing ? <InfoRow label="시기" value={policy.timing} /> : null}
              {policy.phone ? (
                <Pressable
                  onPress={() => Linking.openURL(`tel:${String(policy.phone).replace(/[^0-9+]/g, '')}`)}
                  accessibilityRole="link"
                  hitSlop={6}
                  style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 5 }}
                >
                  <AppText size={12.5} color={colors.mute}>
                    전화
                  </AppText>
                  <AppText size={12.5} weight="bold" color={colors.amberDeep} style={numeric}>
                    {policy.phone}
                  </AppText>
                </Pressable>
              ) : null}
              {policy.verifiedQuarter ? <InfoRow label="검수" value={`${policy.verifiedQuarter} 기준`} /> : null}
            </Section>

            {policy.guideUrl ? (
              <Section label="더 자세히">
                <Pressable
                  onPress={() => openUrl(policy.guideUrl)}
                  accessibilityRole="link"
                  style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1, paddingVertical: 6 })}
                >
                  <AppText size={13.5} weight="bold" color={colors.sub}>
                    상세 가이드 보기
                  </AppText>
                </Pressable>
              </Section>
            ) : null}

            {policy.links?.length ? (
              <Section label="공식 링크">
                {policy.links.map((link) => (
                  <Pressable
                    key={link.url}
                    onPress={() => openUrl(link.url)}
                    accessibilityRole="link"
                    style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1, paddingVertical: 6 })}
                  >
                    <AppText size={13} color={colors.sub} numberOfLines={2}>
                      {link.label}
                    </AppText>
                  </Pressable>
                ))}
              </Section>
            ) : null}
          </ScrollView>

          <View
            style={{
              flexDirection: 'row',
              gap: 8,
              paddingHorizontal: layout.screenPadding,
              paddingTop: 10,
              paddingBottom: Math.max(22, insets.bottom + 12),
              borderTopWidth: 1,
              borderTopColor: colors.hairline,
              backgroundColor: colors.bg
            }}
          >
            <Pressable
              onPress={() => {
                void actions.toggleSave(policy.id);
                showToast(saved ? '관심에서 뺐어요' : '관심에 담았어요');
              }}
              accessibilityRole="button"
              accessibilityState={{ selected: saved }}
              style={({ pressed }) => ({
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: 12,
                paddingHorizontal: 16,
                paddingVertical: 14,
                backgroundColor: saved ? colors.butterTint : colors.band,
                opacity: pressed ? 0.75 : 1
              })}
            >
              <Glyph name="bookmark" size={18} color={saved ? colors.amber : colors.fade} />
              <AppText size={13.5} weight="bold" color={saved ? colors.amberDeep : colors.sub} style={{ marginLeft: 6 }}>
                {saved ? '담았어요' : '담기'}
              </AppText>
            </Pressable>
            <Pressable
              onPress={() => openUrl(policy.officialUrl)}
              accessibilityRole="link"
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
              <AppText size={14} weight="bold" numberOfLines={1}>
                {ctaLabel}
              </AppText>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={{ paddingHorizontal: layout.screenPadding, paddingTop: 16 }}>
      <View style={{ borderTopWidth: 1, borderTopColor: colors.hairline, paddingTop: 14 }}>
        <AppText size={12.5} weight="bold" color={colors.amberDeep} style={{ marginBottom: 8 }}>
          {label}
        </AppText>
        {children}
      </View>
    </View>
  );
}

function Bullet({ children }: { children: React.ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', paddingVertical: 3 }}>
      <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: colors.gold, marginTop: 7, marginRight: 8 }} />
      <AppText size={13.5} color={colors.sub} style={{ flex: 1, lineHeight: 21 }}>
        {children}
      </AppText>
    </View>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 5, gap: 12 }}>
      <AppText size={12.5} color={colors.mute}>
        {label}
      </AppText>
      <AppText size={12.5} color={colors.sub} style={{ flex: 1, textAlign: 'right', lineHeight: 18 }}>
        {value}
      </AppText>
    </View>
  );
}

function PolicyTableView({ table }: { table: PolicyTable }) {
  // 열이 4개 이상이면 좁은 화면에서 글자가 뭉개져 가로 스크롤로 보여 줍니다.
  const wide = table.head.length >= 4;
  const body = (
    <View>
      <View style={{ borderRadius: 10, overflow: 'hidden', backgroundColor: colors.band }}>
        <View style={{ flexDirection: 'row', paddingVertical: 7, paddingHorizontal: 8 }}>
          {table.head.map((cell) => (
            <AppText key={cell} size={10.5} weight="bold" color={colors.mute} style={{ flex: 1 }}>
              {cell}
            </AppText>
          ))}
        </View>
        {table.rows.map((row, index) => (
          <View
            key={`${index}-${row[0]}`}
            style={{
              flexDirection: 'row',
              backgroundColor: colors.bg,
              paddingVertical: 8,
              paddingHorizontal: 8,
              borderTopWidth: 1,
              borderTopColor: colors.hairline
            }}
          >
            {row.map((cell, cellIndex) => (
              <AppText
                key={`${cellIndex}-${cell}`}
                size={11.5}
                weight={cellIndex === 0 ? 'bold' : 'regular'}
                color={cellIndex === 0 ? colors.ink : colors.sub}
                style={{ flex: 1, minWidth: wide ? 62 : 0, lineHeight: 17, paddingRight: 4 }}
              >
                {cell}
              </AppText>
            ))}
          </View>
        ))}
      </View>
    </View>
  );

  return (
    <View style={{ marginTop: 12 }}>
      {table.title ? (
        <AppText size={11.5} color={colors.mute} style={{ marginBottom: 6 }}>
          {table.title}
        </AppText>
      ) : null}
      {wide ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ minWidth: 0 }}>
          <View style={{ width: 520 }}>{body}</View>
        </ScrollView>
      ) : (
        body
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    backgroundColor: colors.bg,
    borderTopLeftRadius: layout.sheetRadius,
    borderTopRightRadius: layout.sheetRadius,
    maxHeight: '90%',
    paddingTop: 4
  }
});
