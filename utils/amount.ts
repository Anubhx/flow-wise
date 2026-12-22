/** Largest single amount accepted: ten lakh rupees, in paise. */
const MAX_PAISE = 100000000;

/**
 * Paise from what someone typed, or null when it is not an amount. Takes grouping
 * commas, and a comma as the decimal point, which some keyboards send instead.
 */
export function parseAmount(text: string): number | null {
  let t = text.replace(/[₹\s]/g, '');
  if (!t.includes('.') && /,\d{1,2}$/.test(t)) t = t.replace(/,(\d{1,2})$/, '.$1');
  t = t.replace(/,/g, '');
  if (!/^(\d+\.?\d{0,2}|\.\d{1,2})$/.test(t)) return null;
  const paise = Math.round(parseFloat(t) * 100);
  return paise > 0 && paise <= MAX_PAISE ? paise : null;
}

/** One person's share of a bill, to the paisa, rounded up so the bill is covered. */
export const shareOf = (paise: number, people: number) => Math.ceil(paise / people);
