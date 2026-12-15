import React from 'react';
import Constants from 'expo-constants';
import { NeulpumApp, type AppData } from '@neulpum/core';
import bundled from './assets/fallback.json';

/** app.config.ts 의 extra.remoteDataUrl — 빌드할 때 원격 주소만 바꾸면 됩니다. */
const extra = (Constants.expoConfig?.extra ?? {}) as { remoteDataUrl?: string };

export default function App() {
  return <NeulpumApp bundled={bundled as unknown as AppData} remoteDataUrl={extra.remoteDataUrl} />;
}
