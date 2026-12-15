import React from 'react';
import { Linking, Pressable, ScrollView, View } from 'react-native';
import type { NeulpumStore } from '../data/store';
import { profileSummaryText } from '../engine/profile';
import { AppText, Band, Hairline, ScreenHead, SectionLabel } from './AppText';
import { showToast } from './Toast';
import { colors, formatDate, layout, numeric, withParticle } from './theme';

export function InfoTab({ store, onOpenProfile }: { store: NeulpumStore; onOpenProfile: () => void }) {
  const { data, profile, sync, source, storageKind, actions } = store;
  const meta = data.meta;
  const contacts = meta.contacts || [];

  const syncLabel =
    sync.status === 'checking'
      ? '확인 중…'
      : sync.status === 'updated'
        ? '새 데이터로 바꿨어요'
        : sync.status === 'up-to-date'
          ? '최신 데이터예요'
          : sync.status === 'failed'
            ? '오프라인 · 저장된 데이터를 보고 있어요'
            : '아직 확인하지 않았어요';

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 36 }} showsVerticalScrollIndicator={false}>
      <ScreenHead title={`${data.appName} 안내`} sub={`${data.quarterLabel || ''} 기준으로 검수했어요.`} />

      <View style={{ paddingHorizontal: layout.screenPadding, paddingBottom: 18 }}>
        <SectionLabel>검수 주기</SectionLabel>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <ReviewCell label="마지막 검수" value={formatDate(data.reviewedAt)} />
          <ReviewCell label="다음 검수" value={formatDate(data.nextReviewAt)} />
        </View>
        <AppText size={13} color={colors.sub} style={{ marginTop: 12, lineHeight: 20 }}>
          정부 사업안내와 공식 공고가 바뀌면 금액·일정이 달라져요. {withParticle(data.appName, '은', '는')} 3개월마다 다시
          확인해 문구를 고칩니다.
        </AppText>
      </View>

      <Band />

      <View style={{ paddingHorizontal: layout.screenPadding, paddingVertical: 18 }}>
        <SectionLabel>내 조건</SectionLabel>
        <AppText size={14} color={colors.sub} style={{ lineHeight: 21 }}>
          {profileSummaryText(data, profile)}
        </AppText>
        <Pressable
          onPress={onOpenProfile}
          accessibilityRole="button"
          style={({ pressed }) => ({
            alignSelf: 'flex-start',
            marginTop: 12,
            borderRadius: 10,
            backgroundColor: colors.band,
            paddingHorizontal: 14,
            paddingVertical: 10,
            opacity: pressed ? 0.7 : 1
          })}
        >
          <AppText size={13} weight="bold" color={colors.ink}>
            조건 설정
          </AppText>
        </Pressable>
      </View>

      <Band />

      <View style={{ paddingHorizontal: layout.screenPadding, paddingVertical: 18 }}>
        <SectionLabel>전화로 물어보기</SectionLabel>
        {contacts.map((contact, index) => (
          <View key={`${contact.name}-${contact.phone}`}>
            <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 11 }}>
              <View style={{ flex: 1, paddingRight: 10 }}>
                <AppText size={14} weight="bold">
                  {contact.name}
                </AppText>
                {contact.note ? (
                  <AppText size={12} color={colors.mute} style={{ marginTop: 2 }}>
                    {contact.note}
                  </AppText>
                ) : null}
              </View>
              <Pressable
                onPress={() => {
                  const digits = String(contact.phone).replace(/[^0-9+]/g, '');
                  Linking.openURL(`tel:${digits}`).catch(() => showToast('전화 앱을 열 수 없어요'));
                }}
                accessibilityRole="link"
                accessibilityLabel={`${contact.name} ${contact.phone}로 전화`}
                hitSlop={8}
              >
                <AppText size={13.5} weight="bold" color={colors.amberDeep} style={numeric}>
                  {contact.phone}
                </AppText>
              </Pressable>
            </View>
            {index < contacts.length - 1 ? <Hairline /> : null}
          </View>
        ))}
      </View>

      <Band />

      <View style={{ paddingHorizontal: layout.screenPadding, paddingVertical: 18 }}>
        <SectionLabel>알아두세요</SectionLabel>
        <AppText size={13} color={colors.sub} style={{ lineHeight: 21 }}>
          금액은 소득 구간과 선정 결과에 따라 달라지고, 지역마다 접수 일정이 다릅니다. 신청 전에 꼭 공식 페이지에서
          확인해 주세요. 이 앱은 정부·지자체 공식 앱이 아닙니다.
        </AppText>
        <AppText size={12} color={colors.mute} style={{ marginTop: 10, lineHeight: 18 }}>
          {data.quarterLabel || ''} 검수 · {meta.reporting?.storageHint || '체크한 내용은 이 기기에만 저장됩니다.'}
        </AppText>
      </View>

      <Band />

      <View style={{ paddingHorizontal: layout.screenPadding, paddingVertical: 18 }}>
        <SectionLabel>데이터</SectionLabel>
        <InfoLine label="데이터 버전" value={data.version} />
        <InfoLine label="정책·체크" value={`${data.policies.length}건 · ${countChecklist(data.checklists)}항목`} />
        <InfoLine label="지금 쓰는 데이터" value={source === 'cache' ? '내려받은 최신본' : '앱에 들어 있는 기본본'} />
        <InfoLine label="저장 방식" value={storageKind === 'sqlite' ? '이 기기 SQLite' : '임시 메모리'} />
        <InfoLine label="원격 확인" value={syncLabel} />
        <Pressable
          onPress={() => {
            void actions.syncNow().then(() => showToast('데이터를 확인했어요'));
          }}
          accessibilityRole="button"
          style={({ pressed }) => ({
            alignSelf: 'flex-start',
            marginTop: 12,
            borderRadius: 10,
            backgroundColor: colors.butter,
            paddingHorizontal: 14,
            paddingVertical: 10,
            opacity: pressed ? 0.75 : 1
          })}
        >
          <AppText size={13} weight="bold">
            새 데이터 확인
          </AppText>
        </Pressable>
        {sync.error ? (
          <AppText size={11.5} color={colors.mute} style={{ marginTop: 8 }}>
            {sync.error}
          </AppText>
        ) : null}
      </View>
    </ScrollView>
  );
}

function ReviewCell({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flex: 1, backgroundColor: colors.band, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 11 }}>
      <AppText size={11.5} color={colors.mute}>
        {label}
      </AppText>
      <AppText size={14} weight="bold" style={[numeric, { marginTop: 3 }]}>
        {value}
      </AppText>
    </View>
  );
}

function InfoLine({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 }}>
      <AppText size={12.5} color={colors.mute}>
        {label}
      </AppText>
      <AppText size={12.5} color={colors.sub} weight="bold" style={{ flexShrink: 1, textAlign: 'right' }}>
        {value}
      </AppText>
    </View>
  );
}

function countChecklist(checklists: Record<string, { id: string }[]>): number {
  return Object.keys(checklists).reduce((sum, month) => sum + (checklists[month]?.length || 0), 0);
}
