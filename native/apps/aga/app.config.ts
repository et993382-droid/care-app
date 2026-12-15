import type { ExpoConfig } from 'expo/config';

/**
 * 늘품아가 — 늘품 시리즈 네이티브 앱 설정
 *
 * remoteDataUrl: 원격 JSON(manifest.json + aga.json)이 놓인 곳.
 *   배포할 때는 EXPO_PUBLIC_NEULPUM_REMOTE_DATA_URL 또는 NEULPUM_REMOTE_DATA_URL 로 바꿉니다.
 *   (예: GitHub Pages 의 care-app/remote-data 폴더 — https://et993382-droid.github.io/care-app/remote-data)
 */
const remoteDataUrl =
  process.env.EXPO_PUBLIC_NEULPUM_REMOTE_DATA_URL ||
  process.env.NEULPUM_REMOTE_DATA_URL ||
  'https://et993382-droid.github.io/care-app/remote-data';

const config: ExpoConfig = {
  name: '늘품아가',
  slug: 'neulpum-aga',
  version: '1.0.0',
  orientation: 'portrait',
  scheme: 'neulpumaga',
  userInterfaceStyle: 'light',
  icon: './assets/icon.png',
  assetBundlePatterns: ['**/*'],
  ios: {
    supportsTablet: false,
    bundleIdentifier: 'com.neulpum.aga',
    infoPlist: {
      ITSAppUsesNonExemptEncryption: false
    }
  },
  android: {
    package: 'com.neulpum.aga',
    adaptiveIcon: {
      foregroundImage: './assets/adaptive-icon.png',
      backgroundColor: '#FFD447'
    }
  },
  web: {
    bundler: 'metro',
    output: 'single',
    favicon: './assets/favicon.png'
  },
  plugins: [
    'expo-font',
    'expo-sqlite',
    ['expo-splash-screen', {
      image: './assets/splash.png',
      resizeMode: 'contain',
      backgroundColor: '#FFFFFF',
      imageWidth: 200
    }]
  ],
  extra: {
    app: 'aga',
    brand: '아가',
    description: '임신·출산·영유아 가족이 지금 받을 수 있는 지원을 시기별로 안내합니다.',
    remoteDataUrl,
    schemaVersion: 1
  }
};

export default config;
