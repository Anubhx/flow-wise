/**
 * Demo database (web only). An in-memory SQLite (sql.js, pure-JS build) that
 * implements the slice of the expo-sqlite API the app uses, so every real SQL
 * query in the app runs unchanged in the browser.
 */
// @ts-ignore - no types for the asm build
import initSqlJs from 'sql.js/dist/sql-asm.js';

type Params = any[] | Record<string, any> | undefined;

let sqlPromise: Promise<any> | null = null;
let raw: any = null;
let wrapped: DemoDb | null = null;

const bind = (p: Params) => (p === undefined ? undefined : Array.isArray(p) ? p : Object.values(p));

export class DemoDb {
  constructor(private d: any) {}
  async execAsync(sql: string) { this.d.exec(sql); }
  async runAsync(sql: string, params?: Params) {
    this.d.run(sql, bind(params));
    const r = this.d.exec('SELECT last_insert_rowid() AS id, changes() AS c');
    return { lastInsertRowId: r[0].values[0][0] as number, changes: r[0].values[0][1] as number };
  }
  async getAllAsync<T = any>(sql: string, params?: Params): Promise<T[]> {
    const stmt = this.d.prepare(sql);
    try {
      const b = bind(params);
      if (b) stmt.bind(b);
      const rows: T[] = [];
      while (stmt.step()) rows.push(stmt.getAsObject() as T);
      return rows;
    } finally { stmt.free(); }
  }
  async getFirstAsync<T = any>(sql: string, params?: Params): Promise<T | null> {
    return (await this.getAllAsync<T>(sql, params))[0] ?? null;
  }
  async withTransactionAsync(fn: () => Promise<void>) {
    this.d.run('BEGIN');
    try { await fn(); this.d.run('COMMIT'); } catch (e) { this.d.run('ROLLBACK'); throw e; }
  }
}

export async function getDemoDb(): Promise<DemoDb> {
  if (wrapped) return wrapped;
  if (!sqlPromise) sqlPromise = initSqlJs();
  const SQL = await sqlPromise;
  raw = new SQL.Database();
  wrapped = new DemoDb(raw);
  return wrapped;
}
