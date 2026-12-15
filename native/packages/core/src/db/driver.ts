/** SQLite 드라이버 — expo-sqlite 와 테스트(node:sqlite)가 같은 인터페이스를 씁니다. */
export type BindValue = string | number | null;

export interface SqlDriver {
  execAsync(sql: string): Promise<void>;
  runAsync(sql: string, params?: BindValue[]): Promise<{ changes: number }>;
  getFirstAsync<T>(sql: string, params?: BindValue[]): Promise<T | null>;
  getAllAsync<T>(sql: string, params?: BindValue[]): Promise<T[]>;
}

/**
 * expo-sqlite 를 열어 드라이버로 감쌉니다(네이티브 구현).
 * 코어가 expo-sqlite 를 정적 import 하면 Node 테스트가 네이티브 모듈을 끌어오므로 동적 import 를 씁니다.
 * 웹은 `driver.web.ts` 가 대신 잡혀 이 파일과 expo-sqlite(wasm)가 번들에 들어가지 않습니다.
 */
export async function openExpoDriver(name: string = 'neulpum.db'): Promise<SqlDriver> {
  const SQLite = await import('expo-sqlite');
  const db = await SQLite.openDatabaseAsync(name);
  return {
    async execAsync(sql: string) {
      await db.execAsync(sql);
    },
    async runAsync(sql: string, params: BindValue[] = []) {
      const result = await db.runAsync(sql, params);
      return { changes: result.changes };
    },
    async getFirstAsync<T>(sql: string, params: BindValue[] = []) {
      return (await db.getFirstAsync(sql, params)) as T | null;
    },
    async getAllAsync<T>(sql: string, params: BindValue[] = []) {
      return (await db.getAllAsync(sql, params)) as T[];
    }
  };
}
