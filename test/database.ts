import type { SQLiteDatabase } from 'expo-sqlite';
import { DemoDb } from '@/demo/db';
import { migrateDb } from '@/db/migrations';
// @ts-ignore - no types for the asm build
import initSqlJs from 'sql.js/dist/sql-asm.js';

/** A fresh, empty, migrated SQLite database, so tests run the app's real SQL. */
export async function createTestDb(): Promise<SQLiteDatabase> {
  const SQL = await initSqlJs();
  const db = new DemoDb(new SQL.Database()) as unknown as SQLiteDatabase;
  await migrateDb(db);
  return db;
}

export async function addTx(
  db: SQLiteDatabase, rupees: number, category: string, date: string, type: 'expense' | 'income' = 'expense',
) {
  await db.runAsync(
    'INSERT INTO transactions (amount, category, note, transaction_date, type) VALUES (?, ?, ?, ?, ?)',
    [rupees * 100, category, '', new Date(date).toISOString(), type],
  );
}

export async function setLimits(db: SQLiteDatabase, limits: Record<string, number>) {
  for (const [category, rupees] of Object.entries(limits)) {
    await db.runAsync('INSERT INTO budget_categories (category, monthly_limit) VALUES (?, ?)', [category, rupees * 100]);
  }
}
