import type { SQLiteDatabase } from 'expo-sqlite';
import { monthStartISO, nextMonthStartISO, daysLeftInMonth } from '@/utils/date';

/** Monthly income (paise) set during onboarding / budget edit. 0 if unset. */
export async function getMonthlyIncome(db: SQLiteDatabase): Promise<number> {
  const row = await db.getFirstAsync<{ monthly_income: number | null }>(
    'SELECT monthly_income FROM profile WHERE id = 1'
  );
  return row?.monthly_income ?? 0;
}

export async function setMonthlyIncome(db: SQLiteDatabase, paise: number) {
  await db.runAsync(
    `INSERT INTO profile (id, name, monthly_income) VALUES (1, '', ?)
     ON CONFLICT(id) DO UPDATE SET monthly_income = excluded.monthly_income`,
    [paise]
  );
}

export interface MonthSummary {
  /** Salary from profile + any income transactions logged this month */
  incomePaise: number;
  extraIncomePaise: number;
  expensePaise: number;
  /** incomePaise - expensePaise */
  leftPaise: number;
  /** Sum of all category limits (0 if none set) */
  budgetPaise: number;
  /** % of budget (or of income if no budget) spent, uncapped */
  percentSpent: number;
  safeToSpendTodayPaise: number;
  spendByCategory: Record<string, number>;
  limitByCategory: Record<string, number>;
}

export async function getMonthSummary(db: SQLiteDatabase): Promise<MonthSummary> {
  const from = monthStartISO();
  const to = nextMonthStartISO();

  const [salary, sums, spendRows, limitRows] = await Promise.all([
    getMonthlyIncome(db),
    db.getAllAsync<{ type: string; total: number }>(
      `SELECT type, SUM(amount) AS total FROM transactions
       WHERE transaction_date >= ? AND transaction_date < ? GROUP BY type`,
      [from, to]
    ),
    db.getAllAsync<{ category: string; total: number }>(
      `SELECT category, SUM(amount) AS total FROM transactions
       WHERE type = 'expense' AND transaction_date >= ? AND transaction_date < ? GROUP BY category`,
      [from, to]
    ),
    db.getAllAsync<{ category: string; monthly_limit: number }>(
      'SELECT category, monthly_limit FROM budget_categories'
    ),
  ]);

  const expensePaise = sums.find(s => s.type === 'expense')?.total ?? 0;
  const extraIncomePaise = sums.find(s => s.type === 'income')?.total ?? 0;
  const incomePaise = salary + extraIncomePaise;
  const leftPaise = incomePaise - expensePaise;

  const spendByCategory: Record<string, number> = {};
  spendRows.forEach(r => (spendByCategory[r.category] = r.total));
  const limitByCategory: Record<string, number> = {};
  limitRows.forEach(r => (limitByCategory[r.category] = r.monthly_limit));
  const budgetPaise = limitRows.reduce((s, r) => s + r.monthly_limit, 0);

  const denom = budgetPaise > 0 ? budgetPaise : incomePaise;
  const percentSpent = denom > 0 ? (expensePaise / denom) * 100 : 0;

  return {
    incomePaise,
    extraIncomePaise,
    expensePaise,
    leftPaise,
    budgetPaise,
    percentSpent,
    safeToSpendTodayPaise: Math.max(0, Math.round(leftPaise / daysLeftInMonth())),
    spendByCategory,
    limitByCategory,
  };
}
