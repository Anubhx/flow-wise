import type { SQLiteDatabase } from 'expo-sqlite';
import { getCategoryBudgets, getMonthSummary, setMonthlyIncome } from '@/db/queries';
import { addTx, createTestDb, setLimits } from './database';

const rs = (n: number) => n * 100;
let db: SQLiteDatabase;

beforeEach(async () => {
  jest.useFakeTimers({ now: new Date('2026-12-23T14:00:00+05:30'), doNotFake: ['nextTick', 'setImmediate', 'queueMicrotask'] });
  db = await createTestDb();
});
afterEach(() => jest.useRealTimers());

describe('getMonthSummary', () => {
  it('regression: counts salary once when it is both set in the profile and logged', async () => {
    await setMonthlyIncome(db, rs(42000));
    await addTx(db, 42000, 'salary', '2026-12-01T10:00:00+05:30', 'income');
    await addTx(db, 3500, 'freelance', '2026-12-13T10:00:00+05:30', 'income');
    expect((await getMonthSummary(db)).incomePaise).toBe(rs(45500));
  });

  it('has no plan when there is no income and no limits', async () => {
    expect(await getMonthSummary(db)).toMatchObject({ planPaise: 0, incomePaise: 0, expensePaise: 0, alert: null });
  });

  it('is on plan', async () => {
    await setMonthlyIncome(db, rs(42000));
    await setLimits(db, { housing: 12000, food: 20000 });
    await addTx(db, 12000, 'housing', '2026-12-01T10:00:00+05:30');
    await addTx(db, 8943, 'food', '2026-12-10T10:00:00+05:30');
    await addTx(db, 640, 'food', '2026-12-23T13:00:00+05:30');
    expect(await getMonthSummary(db)).toMatchObject({ leftTodayPaise: rs(588), tomorrowPaise: rs(1302), overMonthPaise: 0 });
  });

  it('is over budget', async () => {
    await setMonthlyIncome(db, rs(42000));
    await setLimits(db, { food: 10000 });
    await addTx(db, 9100, 'food', '2026-12-10T10:00:00+05:30');
    await addTx(db, 2000, 'food', '2026-12-23T13:00:00+05:30');
    const s = await getMonthSummary(db);
    expect(s).toMatchObject({ leftTodayPaise: rs(-1900), tomorrowPaise: 0, overMonthPaise: rs(1100) });
    expect(s.alert).toEqual({ category: 'food', limitPaise: rs(10000), leftPaise: rs(-1100) });
  });

  it('does not count rent paid today as everyday spending', async () => {
    await setMonthlyIncome(db, rs(42000));
    await setLimits(db, { housing: 12000, food: 9000 });
    const before = await getMonthSummary(db);
    await addTx(db, 12000, 'housing', '2026-12-23T09:00:00+05:30');
    expect((await getMonthSummary(db)).leftTodayPaise).toBe(before.leftTodayPaise);
  });

  it('uses local calendar days at the month and day edges', async () => {
    await setMonthlyIncome(db, rs(9000));
    await addTx(db, 100, 'food', '2026-11-30T23:59:00+05:30'); // last month
    await addTx(db, 100, 'food', '2026-12-01T00:01:00+05:30'); // still 30 Nov in UTC
    await addTx(db, 100, 'food', '2026-12-23T00:01:00+05:30'); // still 22 Dec in UTC
    const s = await getMonthSummary(db);
    expect(s.expensePaise).toBe(rs(200));
    expect(s.leftTodayPaise).toBe(Math.floor((9000 - 100) / 9 - 100) * 100);
  });
});

describe('getCategoryBudgets', () => {
  it('reports this month only and can leave out the expense being edited', async () => {
    await setLimits(db, { food: 6000 });
    await addTx(db, 500, 'food', '2026-11-20T10:00:00+05:30');
    await addTx(db, 300, 'food', '2026-12-20T10:00:00+05:30');
    await addTx(db, 200, 'food', '2026-12-21T10:00:00+05:30');
    expect(await getCategoryBudgets(db)).toEqual({ spent: { food: rs(500) }, limits: { food: rs(6000) } });
    expect((await getCategoryBudgets(db, 3)).spent).toEqual({ food: rs(300) });
  });
});
