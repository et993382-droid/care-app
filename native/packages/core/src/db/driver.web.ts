import type { SqlDriver } from './driver';

/**
 * 웹에서는 SQLite 를 쓰지 않습니다(브라우저 저장은 expo-sqlite 의 wasm 이 필요하고,
 * 웹은 미리보기 용도입니다). 저장소는 자동으로 메모리 구현으로 떨어집니다.
 */
export async function openExpoDriver(): Promise<SqlDriver> {
  throw new Error('web: SQLite not available — falling back to memory storage');
}
