import { addDays, isoFromParts, toUTC } from './dates.ts';

// Umm al-Qura is the official calendar in Saudi Arabia; the platform's Intl supplies it, no library needed.
const formatter = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', {
  timeZone: 'UTC',
  day: 'numeric',
  month: 'numeric',
  year: 'numeric',
});

export interface HijriDate {
  year: number;
  month: number;
  day: number;
}

export function toHijri(iso: string): HijriDate {
  const parts = formatter.formatToParts(toUTC(iso));
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return { year: get('year'), month: get('month'), day: get('day') };
}

export function formatHijri(h: HijriDate): string {
  return `${h.year}-${String(h.month).padStart(2, '0')}-${String(h.day).padStart(2, '0')}`;
}

/**
 * Every Gregorian date in `gYear` that matches the Hijri month/day.
 * A Hijri year is ~11 days shorter, so the same Hijri date can fall twice in one Gregorian year.
 */
export function gregorianForHijri(gYear: number, month: number, day: number): string[] {
  const out: string[] = [];
  const end = isoFromParts(gYear + 1, 1, 1);
  for (let iso = isoFromParts(gYear, 1, 1); iso < end; iso = addDays(iso, 1)) {
    const h = toHijri(iso);
    if (h.month === month && h.day === day) out.push(iso);
  }
  return out;
}
