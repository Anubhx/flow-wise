/**
 * Month-plan arithmetic. Pure functions, all amounts in paise.
 * Definitions live in DESIGN.md, section 2.
 */

/** Percent of a category limit at which it is worth a heads-up. */
const NEAR_LIMIT = 0.75;

/** Round down to a whole rupee, so a shown allowance is never overstated. */
const floorToRupee = (paise: number) => Math.floor(paise / 100) * 100;

/**
 * Income for the month. The profile figure is what the user expects to earn;
 * once they log a real salary, that replaces it instead of being added to it.
 */
export function monthIncome(profilePaise: number, loggedSalaryPaise: number, otherIncomePaise: number): number {
  return (loggedSalaryPaise > 0 ? loggedSalaryPaise : profilePaise) + otherIncomePaise;
}

/** Rent and the like: paid once a month, so it is set aside instead of spread over days. */
export const FIXED_CATEGORY = 'housing';

const sum = (values: Record<string, number>) => Object.values(values).reduce((a, b) => a + b, 0);

export interface MonthPlan {
  /** Total the month is planned around. 0 means there is nothing to plan against yet. */
  planPaise: number;
  /** The part of the plan for everyday spending, after housing is set aside. */
  everydayPaise: number;
}

/**
 * The plan is the category limits, or income when there are none. Limits above
 * income are capped at income: the app must not call money safe that is not there.
 *
 * Housing is set aside in full from the 1st, paid or not. Otherwise unpaid rent
 * inflates every day until it leaves, and the day it leaves reads as wildly over.
 */
export function monthPlan(
  incomePaise: number,
  limits: Record<string, number>,
  housingSpentPaise: number,
): MonthPlan {
  const limitTotal = sum(limits);
  const housingLimit = limits[FIXED_CATEGORY] ?? 0;

  if (limitTotal === 0) {
    return { planPaise: incomePaise, everydayPaise: incomePaise - housingSpentPaise };
  }
  const planPaise = incomePaise > 0 ? Math.min(limitTotal, incomePaise) : limitTotal;
  // Housing with no limit of its own was never in the limits, but it still uses up income.
  const everydayPaise = housingLimit > 0
    ? planPaise - Math.max(housingLimit, housingSpentPaise)
    : incomePaise > 0 ? Math.min(planPaise, incomePaise - housingSpentPaise) : planPaise;
  return { planPaise, everydayPaise };
}

export interface DayPlan {
  /** Today's allowance minus today's everyday spending. Negative means over. */
  leftTodayPaise: number;
  /** Tomorrow's allowance if nothing more is spent today. Null on the last day of the month. */
  tomorrowPaise: number | null;
  /** How far everyday spending has gone past the whole month's plan. 0 when it has not. */
  overMonthPaise: number;
}

/** All amounts are everyday spending: housing is already out of both sides. */
export function dayPlan({ everydayPaise, spentPaise, spentTodayPaise, daysLeft }: {
  everydayPaise: number;
  /** Spent this month, today included */
  spentPaise: number;
  spentTodayPaise: number;
  /** Days left in the month, today included */
  daysLeft: number;
}): DayPlan {
  const spentBefore = spentPaise - spentTodayPaise;
  // An already overspent month leaves an allowance of zero, not a negative one:
  // earlier days should not count as money spent today.
  const allowance = Math.max(0, (everydayPaise - spentBefore) / daysLeft);
  return {
    leftTodayPaise: floorToRupee(allowance - spentTodayPaise),
    tomorrowPaise: daysLeft > 1 ? Math.max(0, floorToRupee((everydayPaise - spentPaise) / (daysLeft - 1))) : null,
    overMonthPaise: Math.max(0, spentPaise - everydayPaise),
  };
}

/** What a new expense does to its category limit, or null when it is comfortably inside. */
export function limitEffect(spentBeforePaise: number, amountPaise: number, limitPaise: number):
  { kind: 'near' | 'over'; leftPaise: number } | null {
  if (limitPaise <= 0 || amountPaise <= 0) return null;
  const leftPaise = limitPaise - spentBeforePaise - amountPaise;
  if (leftPaise < 0) return { kind: 'over', leftPaise };
  return leftPaise <= limitPaise * (1 - NEAR_LIMIT) ? { kind: 'near', leftPaise } : null;
}

export interface LimitAlert {
  category: string;
  /** Limit minus spending. Negative means over. */
  leftPaise: number;
  limitPaise: number;
}

/**
 * The one category worth mentioning: the furthest over its limit, else the
 * closest to it. A limit used exactly (rent, usually) is not a problem.
 */
export function limitToWatch(spend: Record<string, number>, limits: Record<string, number>): LimitAlert | null {
  const all = Object.entries(limits)
    .filter(([, limit]) => limit > 0)
    .map(([category, limitPaise]) => ({ category, limitPaise, leftPaise: limitPaise - (spend[category] ?? 0) }));

  const over = all.filter(a => a.leftPaise < 0).sort((a, b) => a.leftPaise - b.leftPaise);
  if (over.length > 0) return over[0];

  const near = all
    .filter(a => a.leftPaise > 0 && a.leftPaise <= a.limitPaise * (1 - NEAR_LIMIT))
    .sort((a, b) => a.leftPaise / a.limitPaise - b.leftPaise / b.limitPaise);
  return near[0] ?? null;
}
