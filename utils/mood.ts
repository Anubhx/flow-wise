import { MOOD, BUDGET } from '@/constants';
import { dayKey, parseDayKey, weekStartKey } from '@/utils/date';

export interface DaySpend {
  date: string; // ISO date YYYY-MM-DD
  totalPaise: number;
}

/**
 * Calculate the Money Mood Score for a week.
 * Max 100 points:
 *  - 70pts: share of the days so far that stayed under the daily budget
 *  - 10pts: bonus for no spike day (no day > 2x daily average)
 *  - 10pts: bonus for making a goal deposit this week
 *  - 10pts: self-report modifier (-10 to +10)
 */
export function calculateMoodScore({
  dailySpends,
  monthlyBudgetPaise,
  madeGoalDeposit,
  selfReport,
}: {
  dailySpends: DaySpend[];
  monthlyBudgetPaise: number;
  madeGoalDeposit: boolean;
  selfReport: string | null; // 'rough' | 'okay' | 'good' | 'great'
}): number {
  const dailyBudget = monthlyBudgetPaise / 30;

  // --- Days in budget (70 pts max) ---
  const daysInBudget = dailySpends.filter(d => d.totalPaise <= dailyBudget).length;
  // Judged on the days so far, so a good Wednesday is not marked down for Thursday
  const budgetScore = dailySpends.length > 0 ? Math.round((daysInBudget / dailySpends.length) * 70) : 0;

  // --- No spike day (10 pts) ---
  const totalSpend = dailySpends.reduce((s, d) => s + d.totalPaise, 0);
  const avgDaily = dailySpends.length > 0 ? totalSpend / dailySpends.length : 0;
  const hasSpike = dailySpends.some(d => d.totalPaise > avgDaily * MOOD.spikeDayMultiplier);
  const spikeScore = hasSpike ? 0 : 10;

  // --- Goal deposit bonus (10 pts) ---
  const goalScore = madeGoalDeposit ? 10 : 0;

  // --- Self-report (up to ±10) ---
  const selfReportOption = MOOD.selfReportOptions.find(o => o.id === selfReport);
  const selfScore = selfReportOption ? selfReportOption.scoreModifier : 0;

  const raw = budgetScore + spikeScore + goalScore + selfScore;
  return Math.max(0, Math.min(100, raw));
}

/**
 * Get score range label and color.
 */
export function getMoodScoreRange(score: number) {
  return MOOD.scoreRanges.find(r => score >= r.min && score <= r.max) ?? MOOD.scoreRanges[0];
}

/**
 * Get the Monday of the current week (local time, YYYY-MM-DD).
 */
export function getWeekStart(): string {
  return weekStartKey();
}

/**
 * Generate a 7-element array for the current Mon–Sun week (local time),
 * each item having a date and whether it falls in the future.
 */
export function getWeekDays(): { date: string; label: string; isFuture: boolean }[] {
  const start = parseDayKey(weekStartKey());
  const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const today = dayKey();

  return labels.map((label, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const dateStr = dayKey(d);
    return { date: dateStr, label, isFuture: dateStr > today };
  });
}
