import type { DemoDb } from './db';

/** Local-time ISO at `daysAgo` days back, at the given hour. */
const at = (daysAgo: number, hour = 13) => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, 15, 0, 0);
  return d.toISOString();
};

/** ISO to the format SQLite's datetime('now') stores. */
const sqlTime = (iso: string) => iso.slice(0, 19).replace('T', ' ');

/** Realistic month for "Aarav", a first-jobber in Pune. Amounts in paise. */
export async function seedIfEmpty(db: DemoDb) {
  const row = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM transactions');
  if (row && row.n > 0) return;

  const day = new Date().getDate();
  const startOfMonth = (hr = 10) => {
    const d = new Date(); d.setDate(1); d.setHours(hr, 0, 0, 0); return d.toISOString();
  };

  await db.runAsync(
    `INSERT INTO profile (id, name, email, persona, monthly_income) VALUES (1, 'Aarav Mehta', 'aarav@example.com', 'first_jobber', ?)
     ON CONFLICT(id) DO UPDATE SET monthly_income = excluded.monthly_income`,
    [4200000]
  );

  const tx: [number, string, string, string, string, string][] = [
    [4200000, 'salary', 'October salary', startOfMonth(), 'income', 'bank'],
    [1200000, 'housing', 'Rent · PG', startOfMonth(11), 'expense', 'upi'],
    [64000, 'food', 'Biryani with team', at(0, 13), 'expense', 'upi'],
    [18000, 'transport', 'Metro card top-up', at(1, 9), 'expense', 'upi'],
    [245000, 'groceries', 'Weekly groceries', at(2, 18), 'expense', 'card'],
    [79900, 'leisure', 'Movie + popcorn', at(3, 20), 'expense', 'upi'],
    [31000, 'food', 'Cafe', at(4, 16), 'expense', 'upi'],
    [149900, 'learning', 'Design course', at(5, 12), 'expense', 'card'],
    [52000, 'bills', 'Mobile recharge', at(6, 10), 'expense', 'upi'],
    [120000, 'health', 'Gym membership', at(7, 8), 'expense', 'upi'],
    [42000, 'fuel', 'Petrol', at(8, 17), 'expense', 'cash'],
    [27500, 'food', 'Dinner out', at(9, 21), 'expense', 'upi'],
    [350000, 'freelance', 'Logo project', at(10, 15), 'income', 'bank'],
    [38000, 'leisure', 'Concert ticket', at(11, 19), 'expense', 'upi'],
    [91000, 'groceries', 'Fruits & veggies', at(12, 11), 'expense', 'card'],
  ];
  for (const t of tx) {
    // keep everything inside the current month so the dashboard looks populated
    await db.runAsync(
      `INSERT INTO transactions (amount, category, note, transaction_date, type, payment_mode) VALUES (?, ?, ?, ?, ?, ?)`,
      t
    );
  }
  void day;

  const limits: [string, number][] = [
    ['housing', 1200000], ['food', 600000], ['transport', 150000], ['leisure', 300000],
    ['health', 200000], ['learning', 200000], ['groceries', 400000], ['bills', 150000],
  ];
  for (const [c, l] of limits)
    await db.runAsync(
      `INSERT INTO budget_categories (category, monthly_limit) VALUES (?, ?) ON CONFLICT(category) DO UPDATE SET monthly_limit = excluded.monthly_limit`,
      [c, l]
    );

  const goals: [string, number, number, string, string][] = [
    ['MacBook Air', 9000000, 3150000, 'laptop', '#5B9BFF'],
    ['Goa trip', 2500000, 2100000, 'trip', '#2AFFD6'],
    ['Emergency fund', 12600000, 1260000, 'safety', '#FFB547'],
  ];
  for (const [name, target, saved, icon, color] of goals) {
    const r = await db.runAsync(
      `INSERT INTO goals (name, target_amount, saved_amount, icon, color) VALUES (?, ?, ?, ?, ?)`,
      [name, target, saved, icon, color]
    );
    await db.runAsync(`INSERT INTO goal_contributions (goal_id, amount, created_at) VALUES (?, ?, ?)`, [
      r.lastInsertRowId, Math.round(saved / 2), sqlTime(at(14)),
    ]);
    await db.runAsync(`INSERT INTO goal_contributions (goal_id, amount, created_at) VALUES (?, ?, ?)`, [
      r.lastInsertRowId, saved - Math.round(saved / 2), sqlTime(at(5)),
    ]);
  }
}
