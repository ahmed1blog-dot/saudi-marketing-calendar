import { describe, expect, it } from 'vitest';
import { buildCsv, csvCell } from '../../src/core/csv.ts';
import { daysUntil, nextOccurrence, statusOf, upcoming } from '../../src/core/countdown.ts';
import { buildCalendar, escapeText, foldLine } from '../../src/core/ics.ts';
import type { Occurrence } from '../../src/core/rules.ts';

const bytes = (s: string) => new TextEncoder().encode(s).length;

const occ = (over: Partial<Occurrence> = {}): Occurrence => ({
  uid: 'ramadan-start-2027',
  event_id: 'ramadan-start',
  name_ar: 'بداية رمضان',
  name_en: 'Ramadan begins',
  category: 'religious',
  start: '2027-02-08',
  end: '2027-03-09',
  hijri: '1448-09-01',
  prep_start: '2027-01-09',
  prep_window_days: 30,
  approximate: true,
  ideas_ar: ['باقات سحور وإفطار', 'عروض العشر الأواخر', 'هدايا العيد المبكرة'],
  ideas_en: ['a', 'b', 'c'],
  source_url: 'https://www.ummulqura.org.sa/',
  ...over,
});

describe('foldLine (RFC 5545 §3.1)', () => {
  it('keeps every physical line ≤ 75 octets and never splits an Arabic character', () => {
    const line = `SUMMARY:${'التقويم التسويقي السعودي '.repeat(12)}`;
    const folded = foldLine(line);
    const physical = folded.split('\r\n');
    expect(physical.length).toBeGreaterThan(1);
    for (const p of physical) {
      expect(bytes(p)).toBeLessThanOrEqual(75);
      expect(p).not.toContain('�');
    }
    // Unfolding restores the original exactly.
    expect(folded.replace(/\r\n /g, '')).toBe(line);
  });

  it('leaves short lines alone', () => {
    expect(foldLine('VERSION:2.0')).toBe('VERSION:2.0');
  });
});

describe('buildCalendar', () => {
  const ics = buildCalendar([occ(), occ({ uid: 'founding-day-2027', name_ar: 'يوم التأسيس', category: 'national', start: '2027-02-22', end: '2027-02-22', approximate: false, prep_window_days: 0, source_url: undefined })], {
    name: 'التقويم التسويقي السعودي',
    description: 'وصف، مع فاصلة',
    stamp: '20270101T000000Z',
  });
  const lines = ics.split('\r\n');

  it('uses CRLF everywhere and ends with CRLF', () => {
    expect(ics.endsWith('\r\n')).toBe(true);
    expect(ics.replace(/\r\n/g, '')).not.toMatch(/[\r\n]/);
  });

  it('has the required calendar headers', () => {
    expect(lines).toContain('PRODID:-//Ahmed Marwan//Saudi Marketing Calendar//AR');
    expect(lines).toContain('X-WR-TIMEZONE:Asia/Riyadh');
    expect(ics).toContain('X-WR-CALDESC:وصف\\، مع فاصلة'.replace('\\،', '،'));
  });

  it('writes all-day events with an exclusive DTEND and unique UIDs', () => {
    expect(lines).toContain('DTSTART;VALUE=DATE:20270208');
    expect(lines).toContain('DTEND;VALUE=DATE:20270310');
    const uids = lines.filter((l) => l.startsWith('UID:'));
    expect(uids).toEqual(['UID:ramadan-start-2027@ahmedqa.com', 'UID:founding-day-2027@ahmedqa.com']);
  });

  it('adds a display alarm at the start of the prep window only when there is one', () => {
    expect(lines.filter((l) => l === 'TRIGGER:-P30D')).toHaveLength(1);
    expect(lines.filter((l) => l === 'BEGIN:VALARM')).toHaveLength(1);
  });

  it('marks approximate events', () => {
    expect(ics).toContain('SUMMARY:بداية رمضان (تقريبي)');
  });

  it('escapes special characters', () => {
    expect(escapeText('a,b;c\\d\ne')).toBe('a\\,b\\;c\\\\d\\ne');
  });
});

describe('csv', () => {
  it('starts with a BOM, quotes when needed, one row per occurrence', () => {
    const csv = buildCsv([occ({ name_en: 'Ramadan, "begins"' })]);
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    expect(csv.trim().split('\r\n')).toHaveLength(2);
    expect(csv).toContain('"Ramadan, ""begins"""');
    expect(csvCell(undefined)).toBe('');
  });
});

describe('countdown', () => {
  const o = occ();
  it('status across the timeline', () => {
    expect(statusOf(o, '2026-12-01')).toBe('upcoming');
    expect(statusOf(o, '2027-01-09')).toBe('prep');
    expect(statusOf(o, '2027-02-08')).toBe('ongoing');
    expect(statusOf(o, '2027-03-10')).toBe('past');
  });

  it('days until and next/upcoming selection', () => {
    expect(daysUntil(o, '2027-02-01')).toBe(7);
    const a = occ({ uid: 'a', start: '2027-01-01', end: '2027-01-01', prep_start: '2026-12-01' });
    const b = occ({ uid: 'b', start: '2027-03-01', end: '2027-03-01', prep_start: '2027-02-01', category: 'payday' });
    expect(nextOccurrence([b, a, o], '2027-01-05')?.uid).toBe('ramadan-start-2027');
    expect(nextOccurrence([b, a, o], '2027-01-05', (x) => x.category === 'payday')?.uid).toBe('b');
    expect(upcoming([b, a, o], '2027-02-10').map((x) => x.uid)).toEqual(['ramadan-start-2027', 'b']);
  });
});
