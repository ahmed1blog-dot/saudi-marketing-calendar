import { describe, expect, it } from 'vitest';
import { formatHijri, gregorianForHijri, toHijri } from '../../src/core/hijri.ts';

// Officially announced Saudi dates (Supreme Court / Umm al-Qura) for two past years.
const KNOWN: [string, number, number, string][] = [
  ['1 Ramadan 1445', 9, 1, '2024-03-11'],
  ['1 Shawwal 1445', 10, 1, '2024-04-10'],
  ['10 Dhu al-Hijjah 1445', 12, 10, '2024-06-16'],
  ['1 Ramadan 1446', 9, 1, '2025-03-01'],
  ['1 Shawwal 1446', 10, 1, '2025-03-30'],
  ['10 Dhu al-Hijjah 1446', 12, 10, '2025-06-06'],
];

describe('hijri (Umm al-Qura)', () => {
  it.each(KNOWN)('%s → %s', (_label, month, day, iso) => {
    expect(gregorianForHijri(Number(iso.slice(0, 4)), month, day)).toContain(iso);
    const h = toHijri(iso);
    expect([h.month, h.day]).toEqual([month, day]);
  });

  it('converts and formats a Gregorian date', () => {
    expect(formatHijri(toHijri('2024-03-11'))).toBe('1445-09-01');
  });

  it('returns two dates when a Hijri date falls twice in one Gregorian year', () => {
    // 1 Muharram fell on 2008-01-10 and again on 2008-12-29.
    expect(gregorianForHijri(2008, 1, 1)).toEqual(['2008-01-10', '2008-12-29']);
  });

  it('returns nothing for a day that does not exist in the month', () => {
    expect(gregorianForHijri(2026, 9, 31)).toEqual([]);
  });
});
