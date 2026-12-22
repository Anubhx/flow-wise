import { calculateMoodScore } from '@/utils/mood';

const week = (...rupees: number[]) => rupees.map((r, i) => ({ date: `2026-12-2${i}`, totalPaise: r * 100 }));
const score = (days: ReturnType<typeof week>) =>
  calculateMoodScore({ dailySpends: days, monthlyBudgetPaise: 3000000, madeGoalDeposit: false, selfReport: null });

describe('calculateMoodScore', () => {
  it('judges a part week on the days so far', () => {
    expect(score(week(500, 500, 500))).toBe(80); // 70 for budget, 10 for no spike
    expect(score(week(500, 500, 500, 500, 500, 500, 500))).toBe(80);
  });
  it('drops with days over the daily budget', () => {
    expect(score(week(1200, 1200, 500, 500))).toBe(45);
  });
});
