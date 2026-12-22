import { parseAmount, shareOf } from '@/utils/amount';
import { monthGrid } from '@/utils/date';

describe('parseAmount', () => {
  it.each([['250', 25000], ['1,20,000', 12000000], ['99.5', 9950], ['.75', 75], ['12,50', 1250], ['₹ 40', 4000], ['5.', 500]])(
    'reads %s', (text, paise) => expect(parseAmount(text)).toBe(paise));
  it.each(['', '0', '0.00', 'abc', '1.234', '1.2.3', '-5', '1000001'])('refuses "%s"', text => expect(parseAmount(text)).toBeNull());
  it('accepts exactly ten lakh', () => expect(parseAmount('10,00,000')).toBe(100000000));
});

it('rounds a share up so the bill is covered', () => {
  expect(shareOf(100000, 3)).toBe(33334);
  expect(shareOf(100000, 4)).toBe(25000);
});

describe('monthGrid', () => {
  it('starts weeks on Monday and holds every day once', () => {
    const weeks = monthGrid(new Date(2026, 11, 1)); // 1 December 2026 is a Tuesday
    expect(weeks[0].map(d => d?.getDate() ?? null)).toEqual([null, 1, 2, 3, 4, 5, 6]);
    expect(weeks.flat().filter(Boolean)).toHaveLength(31);
    expect(weeks.every(w => w.length === 7)).toBe(true);
  });
});
