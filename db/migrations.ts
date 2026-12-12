import type { SQLiteDatabase } from 'expo-sqlite';
import { SCHEMA } from './schema';

/**
 * Single source of truth for DB setup. Called from SQLiteProvider's onInit.
 * Add new versions to MIGRATIONS (never edit an applied one).
 */
const MIGRATIONS: { version: number; sql: string }[] = [
  {
    version: 1,
    sql: `
      ${SCHEMA.profile}
      ${SCHEMA.transactions}
      ${SCHEMA.budget_categories}
      ${SCHEMA.goals}
      ${SCHEMA.mood_entries}
    `,
  },
  {
    version: 2,
    sql: `
      CREATE INDEX IF NOT EXISTS idx_tx_date ON transactions(transaction_date);
      CREATE INDEX IF NOT EXISTS idx_tx_cat_type ON transactions(category, type);
      CREATE UNIQUE INDEX IF NOT EXISTS idx_mood_week ON mood_entries(week_start);
    `,
  },
  {
    version: 3,
    sql: `
      ${SCHEMA.goal_contributions}
      CREATE INDEX IF NOT EXISTS idx_contrib_goal ON goal_contributions(goal_id);
    `,
  },
];

export async function migrateDb(db: SQLiteDatabase) {
  await db.execAsync(SCHEMA.schema_version);

  const row = await db.getFirstAsync<{ version: number | null }>(
    'SELECT MAX(version) AS version FROM schema_version'
  );
  const current = row?.version ?? 0;

  for (const m of MIGRATIONS) {
    if (m.version <= current) continue;
    await db.withTransactionAsync(async () => {
      if (m.version === 2) {
        // keep only the latest check-in per week before enforcing uniqueness
        await db.execAsync(
          `DELETE FROM mood_entries WHERE id NOT IN (SELECT MAX(id) FROM mood_entries GROUP BY week_start);`
        );
      }
      await db.execAsync(m.sql);
      await db.runAsync('INSERT INTO schema_version (version) VALUES (?)', [m.version]);
    });
  }
}

/** Wipe every user table. Used on sign-out so the next account starts clean. */
export async function wipeAllData(db: SQLiteDatabase) {
  await db.withTransactionAsync(async () => {
    for (const t of ['transactions', 'budget_categories', 'goal_contributions', 'goals', 'mood_entries', 'profile']) {
      await db.runAsync(`DELETE FROM ${t}`);
    }
  });
}
