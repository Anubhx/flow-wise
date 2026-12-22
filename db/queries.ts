import type { SQLiteDatabase } from 'expo-sqlite';
import { monthStartISO, nextMonthStartISO, daysLeftInMonth, dayKey, parseDayKey } from '@/utils/date';
import {
  FIXED_CATEGORY, dayPlan, limitToWatch, monthIncome, monthPlan, type DayPlan, type LimitAlert,
} from '@/utils/plan';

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

export interface MonthSummary extends DayPlan {
  /** Logged salary (or the profile figure until one is logged) + other income this month */
  incomePaise: number;
  expensePaise: number;
  /** Category limits (capped at income), else income. 0 means nothing to plan against yet. */
  planPaise: number;
  /** The one category near or over its limit, if any */
  alert: LimitAlert | null;
}

export async function getMonthSummary(db: SQLiteDatabase): Promise<MonthSummary> {
  const from = monthStartISO();
  const to = nextMonthStartISO();
  const todayStart = parseDayKey(dayKey()).toISOString();

  const [profileIncome, rows, today, limitRows] = await Promise.all([
    getMonthlyIncome(db),
    db.getAllAsync<{ type: string; category: string; total: number }>(
      `SELECT type, category, SUM(amount) AS total FROM transactions
       WHERE transaction_date >= ? AND transaction_date < ? GROUP BY type, category`,
      [from, to]
    ),
    db.getFirstAsync<{ total: number | null }>(
      `SELECT SUM(amount) AS total FROM transactions
       WHERE type = 'expense' AND category != ? AND transaction_date >= ? AND transaction_date < ?`,
      [FIXED_CATEGORY, todayStart, to]
    ),
    db.getAllAsync<{ category: string; monthly_limit: number }>(
      'SELECT category, monthly_limit FROM budget_categories'
    ),
  ]);

  const spend: Record<string, number> = {};
  let expensePaise = 0;
  let loggedSalary = 0;
  let otherIncome = 0;
  rows.forEach(r => {
    if (r.type === 'expense') {
      spend[r.category] = r.total;
      expensePaise += r.total;
    } else if (r.category === 'salary') loggedSalary += r.total;
    else otherIncome += r.total;
  });

  const limits: Record<string, number> = {};
  limitRows.forEach(r => (limits[r.category] = r.monthly_limit));

  const incomePaise = monthIncome(profileIncome, loggedSalary, otherIncome);
  const housingPaise = spend[FIXED_CATEGORY] ?? 0;
  const { planPaise, everydayPaise } = monthPlan(incomePaise, limits, housingPaise);

  return {
    incomePaise,
    expensePaise,
    planPaise,
    alert: limitToWatch(spend, limits),
    ...dayPlan({
      everydayPaise,
      spentPaise: expensePaise - housingPaise,
      spentTodayPaise: today?.total ?? 0,
      daysLeft: daysLeftInMonth(),
    }),
  };
}

/** Limits and this month's spending per category, for the expense sheet. */
export async function getCategoryBudgets(db: SQLiteDatabase, excludeTxId = -1) {
  const [spendRows, limitRows] = await Promise.all([
    db.getAllAsync<{ category: string; total: number }>(
      `SELECT category, SUM(amount) AS total FROM transactions
       WHERE type = 'expense' AND transaction_date >= ? AND transaction_date < ? AND id != ? GROUP BY category`,
      [monthStartISO(), nextMonthStartISO(), excludeTxId]
    ),
    db.getAllAsync<{ category: string; monthly_limit: number }>('SELECT category, monthly_limit FROM budget_categories'),
  ]);
  return {
    spent: Object.fromEntries(spendRows.map(r => [r.category, r.total])) as Record<string, number>,
    limits: Object.fromEntries(limitRows.map(r => [r.category, r.monthly_limit])) as Record<string, number>,
  };
}
