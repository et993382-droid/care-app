import React, { useState, useCallback } from 'react';
import Constants from 'expo-constants';
import { NeulpumApp, type AppData } from '@neulpum/core';
import { PortalScreen } from './PortalScreen';

const extra = (Constants.expoConfig?.extra ?? {}) as { remoteDataUrl?: string };
const BASE_URL = extra.remoteDataUrl ?? 'https://d172syiy7pnzc5.cloudfront.net/remote-data';

export default function App() {
  const [selectedApp, setSelectedApp] = useState<string | null>(null);
  const [appData, setAppData] = useState<AppData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSelect = useCallback(async (appKey: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${BASE_URL}/${appKey}.json`);
      if (!res.ok) throw new Error(`${res.status}`);
      const data: AppData = await res.json();
      setAppData(data);
      setSelectedApp(appKey);
    } catch {
      setError('데이터를 불러오지 못했어요. 인터넷 연결을 확인해주세요.');
    } finally {
      setLoading(false);
    }
  }, []);

  const handleBack = useCallback(() => {
    setSelectedApp(null);
    setAppData(null);
  }, []);

  if (selectedApp && appData) {
    return (
      <NeulpumApp
        bundled={appData}
        remoteDataUrl={`${BASE_URL}/${selectedApp}.json`}
        onBack={handleBack}
      />
    );
  }

  return (
    <PortalScreen
      onSelect={handleSelect}
      loading={loading}
      error={error}
    />
  );
}
