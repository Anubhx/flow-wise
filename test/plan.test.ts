import { dayPlan, limitEffect, limitToWatch, monthIncome, monthPlan } from '@/utils/plan';

const rs = (n: number) => n * 100;

describe('monthIncome', () => {
  it('counts a logged salary once, not on top of the profile figure', () => {
    expect(monthIncome(rs(42000), rs(42000), 0)).toBe(rs(42000));
  });
  it('uses the profile figure until a salary is logged', () => {
    expect(monthIncome(rs(42000), 0, 0)).toBe(rs(42000));
  });
  it('uses the salary actually received when it differs', () => {
    expect(monthIncome(rs(42000), rs(39500), 0)).toBe(rs(39500));
  });
  it('adds other income on top', () => {
    expect(monthIncome(rs(42000), rs(42000), rs(3500))).toBe(rs(45500));
    expect(monthIncome(0, 0, rs(3500))).toBe(rs(3500));
  });
});

describe('monthPlan', () => {
  it('sets unpaid and paid housing aside equally', () => {
    const limits = { housing: rs(12000), food: rs(20000) };
    expect(monthPlan(rs(42000), limits, 0)).toEqual(monthPlan(rs(42000), limits, rs(12000)));
    expect(monthPlan(rs(42000), limits, 0).everydayPaise).toBe(rs(20000));
  });
  it('takes housing over its limit out of everyday money', () => {
    expect(monthPlan(rs(42000), { housing: rs(12000), food: rs(20000) }, rs(13000)).everydayPaise).toBe(rs(19000));
  });
  it('plans on income, less housing paid, when there are no limits', () => {
    expect(monthPlan(rs(42000), {}, rs(12000))).toEqual({ planPaise: rs(42000), everydayPaise: rs(30000) });
  });
  it('never plans to spend more than income', () => {
    expect(monthPlan(rs(20000), { food: rs(30000) }, 0).everydayPaise).toBe(rs(20000));
  });
  it('leaves everyday limits alone when housing has no limit but income covers it', () => {
    expect(monthPlan(rs(42000), { food: rs(20000) }, rs(12000)).everydayPaise).toBe(rs(20000));
    expect(monthPlan(rs(25000), { food: rs(20000) }, rs(12000)).everydayPaise).toBe(rs(13000));
  });
});

describe('dayPlan', () => {
  const plan = (everyday: number, spent: number, today: number, daysLeft: number) =>
    dayPlan({ everydayPaise: rs(everyday), spentPaise: rs(spent), spentTodayPaise: rs(today), daysLeft });

  it('rounds down, so the allowance is never overstated', () => {
    expect(plan(20000, 9583, 640, 9)).toEqual({ leftTodayPaise: rs(588), tomorrowPaise: rs(1302), overMonthPaise: 0 });
  });
  it('reports the day as over', () => {
    expect(plan(20000, 15583, 6640, 9).leftTodayPaise).toBe(rs(-5412));
  });
  it('does not blame today for an already overspent month', () => {
    expect(plan(1000, 3000, 0, 5)).toEqual({ leftTodayPaise: 0, tomorrowPaise: 0, overMonthPaise: rs(2000) });
  });
  it('has no tomorrow on the last day of the month', () => {
    expect(plan(1000, 500, 100, 1).tomorrowPaise).toBeNull();
  });
});

describe('limit warnings', () => {
  it('ignores a limit used exactly, such as rent', () => {
    expect(limitToWatch({ housing: 12000 }, { housing: 12000 })).toBeNull();
  });
  it('prefers the category furthest over', () => {
    expect(limitToWatch({ a: 120, b: 300, c: 99 }, { a: 100, b: 200, c: 100 })?.category).toBe('b');
  });
  it('describes what a new expense does to its limit', () => {
    expect(limitEffect(rs(100), rs(100), rs(1000))).toBeNull();
    expect(limitEffect(rs(600), rs(200), rs(1000))).toEqual({ kind: 'near', leftPaise: rs(200) });
    expect(limitEffect(rs(900), rs(200), rs(1000))).toEqual({ kind: 'over', leftPaise: rs(-100) });
    expect(limitEffect(rs(900), rs(200), 0)).toBeNull();
  });
});
