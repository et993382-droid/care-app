import type { ExpoConfig } from 'expo/config';

const remoteDataUrl =
  process.env.EXPO_PUBLIC_NEULPUM_REMOTE_DATA_URL ||
  process.env.NEULPUM_REMOTE_DATA_URL ||
  'https://d172syiy7pnzc5.cloudfront.net/remote-data';

const config: ExpoConfig = {
  name: '늘품',
  slug: 'neulpum',
  version: '1.0.0',
  orientation: 'portrait',
  scheme: 'neulpum',
  userInterfaceStyle: 'light',
  icon: './assets/icon.png',
  assetBundlePatterns: ['**/*'],
  ios: {
    supportsTablet: false,
    bundleIdentifier: 'com.neulpum.app',
    infoPlist: {
      ITSAppUsesNonExemptEncryption: false,
    },
  },
  android: {
    package: 'com.neulpum.app',
    adaptiveIcon: {
      foregroundImage: './assets/adaptive-icon.png',
      backgroundColor: '#FFD447',
    },
  },
  web: {
    bundler: 'metro',
    output: 'single',
    favicon: './assets/favicon.png',
  },
  plugins: [
    'expo-font',
    'expo-sqlite',
    [
      'expo-splash-screen',
      {
        image: './assets/splash.png',
        resizeMode: 'contain',
        backgroundColor: '#FFFFFF',
        imageWidth: 200,
      },
    ],
  ],
  extra: {
    remoteDataUrl,
    eas: {
      projectId: '0e9647ac-f516-4435-b438-dd7036f87287',
    },
  },
};

export default config;
