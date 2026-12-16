import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  StatusBar,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export interface PortalApp {
  key: string;
  name: string;
  target: string;
  policies: number;
  tone: 'butter' | 'peach' | 'mint' | 'sky' | 'lavender';
}

export const PORTAL_APPS: PortalApp[] = [
  { key: 'bomul',      name: '늘품보물',   target: '장애아동 · 발달지원',          policies: 25, tone: 'lavender' },
  { key: 'aga',        name: '늘품아가',   target: '임신 · 출산 · 영유아',          policies: 18, tone: 'peach'    },
  { key: 'ai',         name: '늘품아이',   target: '육아 · 아동 · 교육',            policies: 20, tone: 'butter'   },
  { key: 'hyo',        name: '늘품효',     target: '부모님 · 어르신 돌봄',          policies: 19, tone: 'mint'     },
  { key: 'geongang',   name: '늘품건강',   target: '의료비 · 질환 · 재활',          policies: 18, tone: 'sky'      },
  { key: 'saegil',     name: '늘품새길',   target: '자립준비청년 · 은퇴전환 5060', policies: 18, tone: 'butter'   },
  { key: 'sajangnim',  name: '늘품사장님', target: '소상공인 · 자영업자 · 폐업재기',policies: 18, tone: 'peach'    },
  { key: 'urijip',     name: '늘품우리집', target: '전세사기 예방 · 월세',          policies: 18, tone: 'mint'     },
  { key: 'nara',       name: '늘품나라',   target: '입영 · 복무 · 전역 · 보훈',     policies: 18, tone: 'sky'      },
  { key: 'ilteo',      name: '늘품일터',   target: '실직 · 산재 · 임금체불',        policies: 18, tone: 'lavender' },
  { key: 'baeum',      name: '늘품배움',   target: '교육비 · 훈련 · 평생교육',      policies: 20, tone: 'butter'   },
  { key: 'cheongchun', name: '늘품청춘',   target: '청년 취업 · 주거 · 금융',       policies: 20, tone: 'peach'    },
  { key: 'donghaeng',  name: '늘품동행',   target: '성인 장애인 · 보호자 · 돌봄가족',policies: 24, tone: 'lavender'},
];

const TONES = {
  butter:   { bg: '#FFF4D0', symbol: '#E79A00' },
  peach:    { bg: '#FFEDE4', symbol: '#E4703F' },
  mint:     { bg: '#E3F6EF', symbol: '#1E9B76' },
  sky:      { bg: '#E8F1FE', symbol: '#3676CE' },
  lavender: { bg: '#F0EBFE', symbol: '#6C4FC9' },
};

interface Props {
  onSelect: (appKey: string) => void;
  loading?: boolean;
  error?: string | null;
}

export function PortalScreen({ onSelect, loading, error }: Props) {
  return (
    <SafeAreaView edges={['top', 'bottom']} style={s.root}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <View style={s.header}>
        <Text style={s.title}>늘품</Text>
        <Text style={s.subtitle}>우리 가족을 챙기는 13개의 다정한 안내서</Text>
      </View>

      {error ? (
        <View style={s.errorBox}>
          <Text style={s.errorText}>{error}</Text>
        </View>
      ) : null}

      {loading ? (
        <View style={s.loadingBox}>
          <ActivityIndicator size="large" color="#FFD447" />
          <Text style={s.loadingText}>불러오는 중…</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={s.list} showsVerticalScrollIndicator={false}>
          {PORTAL_APPS.map((app, i) => {
            const tone = TONES[app.tone];
            return (
              <TouchableOpacity key={app.key} style={s.row} activeOpacity={0.7} onPress={() => onSelect(app.key)}>
                <View style={[s.iconBox, { backgroundColor: tone.bg }]}>
                  <Text style={[s.iconNum, { color: tone.symbol }]}>{String(i + 1).padStart(2, '0')}</Text>
                </View>
                <View style={s.rowText}>
                  <Text style={s.rowName}>{app.name}</Text>
                  <Text style={s.rowTarget}>{app.target}</Text>
                </View>
                <Text style={[s.arrow, { color: tone.symbol }]}>›</Text>
              </TouchableOpacity>
            );
          })}
          <View style={s.footer}>
            <Text style={s.footerText}>정책 254개 · 체크리스트 636개 · 2026 Q4 기준</Text>
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F2F5',
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#191F28',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 13,
    color: '#8B95A1',
    marginTop: 2,
    letterSpacing: -0.2,
  },
  list: {
    paddingTop: 8,
    paddingBottom: 32,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F2F5',
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  iconNum: {
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  rowText: {
    flex: 1,
  },
  rowName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#191F28',
    letterSpacing: -0.3,
  },
  rowTarget: {
    fontSize: 13,
    color: '#4E5968',
    marginTop: 2,
    letterSpacing: -0.2,
  },
  arrow: {
    fontSize: 20,
    fontWeight: '700',
    marginLeft: 8,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 24,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: '#8B95A1',
    letterSpacing: -0.1,
  },
  loadingBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
    color: '#8B95A1',
  },
  errorBox: {
    marginHorizontal: 20,
    marginTop: 12,
    padding: 14,
    backgroundColor: '#FFF0F0',
    borderRadius: 10,
  },
  errorText: {
    fontSize: 14,
    color: '#E03C3C',
    textAlign: 'center',
  },
});
