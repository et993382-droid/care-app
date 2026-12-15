import { useFonts } from 'expo-font';
import { markPretendardReady } from './theme';

/**
 * Pretendard 가변 폰트를 expo-font 로 올립니다.
 * RN 은 woff2 를 읽지 못해, 웹 버전의 `PretendardVariable.woff2` 에서
 * 400·700·800 정적 인스턴스를 뽑아 `packages/core/assets/fonts/*.ttf` 에 두었습니다.
 */
export const FONT_ASSETS = {
  'Pretendard-Regular': require('../../assets/fonts/Pretendard-Regular.ttf'),
  'Pretendard-Bold': require('../../assets/fonts/Pretendard-Bold.ttf'),
  'Pretendard-ExtraBold': require('../../assets/fonts/Pretendard-ExtraBold.ttf')
};

/**
 * 폰트가 준비되면 true. 실패해도 true 를 돌려주어 시스템 폰트로 계속 그립니다.
 * 준비 전에 화면을 그리면 폰트가 바뀌며 깜빡이므로 App 이 ready 전에는 스플래시만 그립니다.
 */
export function useNeulpumFonts(): { ready: boolean; failed: boolean } {
  const [loaded, error] = useFonts(FONT_ASSETS);
  if (loaded) markPretendardReady(true);
  if (error) markPretendardReady(false);
  return { ready: loaded || Boolean(error), failed: Boolean(error) };
}
