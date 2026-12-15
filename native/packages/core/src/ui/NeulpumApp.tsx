import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import { SafeAreaProvider, SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import type { AppData } from '../types';
import { useNeulpumStore } from '../data/store';
import { findPolicy } from '../engine/filter';
import { regionShortText } from '../engine/profile';
import { useNeulpumFonts } from './fonts';
import { Header } from './Header';
import { HomeTab } from './HomeTab';
import { ChecklistTab } from './ChecklistTab';
import { SavedTab } from './SavedTab';
import { InfoTab } from './InfoTab';
import { DetailSheet } from './DetailSheet';
import { ProfileSheet } from './ProfileSheet';
import { TabBar, type TabKey } from './TabBar';
import { ToastHost } from './Toast';
import { colors } from './theme';
import { AppText } from './AppText';

export interface NeulpumAppProps {
  /** 앱에 번들된 기본 데이터(`assets/fallback.json`) */
  bundled: AppData;
  /** 원격 JSON 위치 (없으면 번들 데이터만으로 동작) */
  remoteDataUrl?: string;
  autoSync?: boolean;
}

/** 세 앱이 공유하는 껍데기 — 늘품 네이티브 앱의 유일한 진입 컴포넌트입니다. */
export function NeulpumApp(props: NeulpumAppProps) {
  return (
    <SafeAreaProvider>
      <NeulpumShell {...props} />
    </SafeAreaProvider>
  );
}

function NeulpumShell({ bundled, remoteDataUrl, autoSync }: NeulpumAppProps) {
  const fonts = useNeulpumFonts();
  const store = useNeulpumStore({ bundled, remoteDataUrl, autoSync });
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<TabKey>('home');
  const [detailId, setDetailId] = useState<string | null>(null);
  const [profileOpen, setProfileOpen] = useState(false);

  if (!fonts.ready || !store.ready) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' }}>
        <StatusBar style="dark" />
        <AppText size={16} weight="extra" color={colors.mute}>
          늘품
        </AppText>
      </View>
    );
  }

  const { data, profile, actions } = store;
  const detailPolicy = detailId ? findPolicy(data, detailId) || null : null;

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: colors.bg }}>
      <StatusBar style="dark" />
      <Header
        data={data}
        regionText={regionShortText(data, profile)}
        onPressRegion={() => setProfileOpen(true)}
      />

      <View style={{ flex: 1 }}>
        {tab === 'home' ? (
          <HomeTab store={store} onOpenDetail={setDetailId} onOpenProfile={() => setProfileOpen(true)} />
        ) : null}
        {tab === 'checklist' ? <ChecklistTab store={store} /> : null}
        {tab === 'saved' ? <SavedTab store={store} onOpenDetail={setDetailId} /> : null}
        {tab === 'info' ? <InfoTab store={store} onOpenProfile={() => setProfileOpen(true)} /> : null}
      </View>

      <View style={{ paddingBottom: Math.max(insets.bottom - 2, 0) }}>
        <TabBar active={tab} onChange={setTab} />
      </View>

      <DetailSheet
        visible={Boolean(detailPolicy)}
        policy={detailPolicy}
        store={store}
        onClose={() => setDetailId(null)}
      />
      <ProfileSheet
        visible={profileOpen}
        data={data}
        profile={profile}
        onApply={(next) => void actions.applyProfile(next)}
        onClear={() => void actions.clearProfile()}
        onClose={() => setProfileOpen(false)}
      />
      <ToastHost />
    </SafeAreaView>
  );
}
