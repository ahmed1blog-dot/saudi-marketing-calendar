import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { addDays, diffDays, todayInRiyadh, weekday } from '../../src/core/dates.ts';
import { buildYear, durationDays, nthWeekdayOfMonth, occurrencesFor, shiftWeekend, validateEvents, type EventDef } from '../../src/core/rules.ts';

const base = { name_ar: 'x', name_en: 'x', category: 'commercial' as const, prep_window_days: 7, ideas_ar: ['a', 'b', 'c'], source_url: 'https://example.com' };
const ev = (rule: EventDef['rule'], extra: Partial<EventDef> = {}): EventDef => ({ id: 'test', ...base, rule, ...extra });

describe('White Friday — Friday after the 4th Thursday of November', () => {
  const wf = ev({ type: 'weekday-of-month', month: 11, weekday: 4, nth: 4, offset_days: 1 }, { id: 'white-friday' });
  it.each([
    [2023, '2023-11-24'],
    [2024, '2024-11-29'],
    [2025, '2025-11-28'],
    [2026, '2026-11-27'],
    [2027, '2027-11-26'],
    [2028, '2028-11-24'],
  ])('%i → %s', (year, iso) => {
    const [o] = occurrencesFor(wf, year);
    expect(o.start).toBe(iso);
    expect(weekday(o.start)).toBe(5);
  });
});

describe('hijri rule', () => {
  it('emits both occurrences when a Hijri date falls twice in one year, with unique uids', () => {
    const list = occurrencesFor(ev({ type: 'hijri', month: 1, day: 1 }, { id: 'hijri-new-year' }), 2008);
    expect(list.map((o) => o.start)).toEqual(['2008-01-10', '2008-12-29']);
    expect(new Set(list.map((o) => o.uid)).size).toBe(2);
    expect(list[0].uid).toBe('hijri-new-year-20080110');
  });

  it('uses <id>-<year> when the event happens once', () => {
    const [o] = occurrencesFor(ev({ type: 'hijri', month: 9, day: 1 }, { id: 'ramadan-start', duration_days: 30, prep_window_days: 30 }), 2024);
    expect(o).toMatchObject({ uid: 'ramadan-start-2024', start: '2024-03-11', end: '2024-04-09', hijri: '1445-09-01', prep_start: '2024-02-10' });
    expect(durationDays(o)).toBe(30);
  });
});

describe('monthly rule with Saudi weekend shift', () => {
  it('moves Friday to Thursday and Saturday to Sunday', () => {
    expect(shiftWeekend('2026-11-27')).toBe('2026-11-26'); // Friday
    expect(shiftWeekend('2026-06-27')).toBe('2026-06-28'); // Saturday
    expect(shiftWeekend('2026-10-27')).toBe('2026-10-27'); // Tuesday
  });

  it('matches published Citizen Account dates', () => {
    const list = occurrencesFor(ev({ type: 'monthly', day: 10, shift_weekend: true }), 2026);
    expect(list).toHaveLength(12);
    expect(list[9].start).toBe('2026-10-11'); // 10 Oct 2026 was a Saturday
    expect(list[10].start).toBe('2026-11-10');
  });

  it('can be used without the shift', () => {
    expect(occurrencesFor(ev({ type: 'monthly', day: 27 }), 2026)[10].start).toBe('2026-11-27');
  });
});

describe('gregorian and manual rules', () => {
  it('fixed date', () => {
    expect(occurrencesFor(ev({ type: 'gregorian', month: 9, day: 23 }), 2027)[0].start).toBe('2027-09-23');
  });

  it('manual dates: string, span, start-only, and missing year', () => {
    const m = ev({ type: 'manual', dates: { '2026': '2026-08-23', '2027': { start: '2027-06-24', end: '2027-08-21' }, '2028': { start: '2028-06-22' } } }, { duration_days: 10 });
    expect(occurrencesFor(m, 2026)[0]).toMatchObject({ start: '2026-08-23', end: '2026-09-01' });
    expect(occurrencesFor(m, 2027)[0]).toMatchObject({ start: '2027-06-24', end: '2027-08-21' });
    expect(occurrencesFor(m, 2028)[0].end).toBe('2028-07-01');
    expect(occurrencesFor(m, 2029)).toEqual([]);
  });

  it('nth weekday helper', () => {
    expect(nthWeekdayOfMonth(2026, 11, 4, 4)).toBe('2026-11-26');
  });
});

describe('dates helpers', () => {
  it('add/diff days across months', () => {
    expect(addDays('2026-02-28', 1)).toBe('2026-03-01');
    expect(diffDays('2026-01-01', '2027-01-01')).toBe(365);
  });
  it("today in Riyadh ignores the device timezone", () => {
    expect(todayInRiyadh(new Date('2026-11-01T22:30:00Z'))).toBe('2026-11-02');
  });
});

describe('events.yaml schema', () => {
  const events = parse(readFileSync(new URL('../../data/events.yaml', import.meta.url), 'utf8'));

  it('is valid and every event has a source_url or is marked approximate', () => {
    expect(() => validateEvents(events)).not.toThrow();
    for (const e of events as EventDef[]) expect(Boolean(e.source_url) || e.approximate === true).toBe(true);
  });

  it('every year builds a sorted list with unique uids', () => {
    validateEvents(events);
    const list = buildYear(events, 2027);
    expect(list.map((o) => o.start)).toEqual([...list.map((o) => o.start)].sort());
    expect(new Set(list.map((o) => o.uid)).size).toBe(list.length);
  });

  it('rejects broken data with a readable message', () => {
    expect(() => validateEvents('nope')).toThrow(/must be a list/);
    const bad = [
      { id: 'Bad ID', name_ar: 11.11, category: 'x', prep_window_days: -1, ideas_ar: [], rule: { type: 'manual', dates: { '2026': 'soon' } } },
      { id: 'dup', ...base, rule: { type: 'what' } },
      { id: 'dup', ...base, rule: { type: 'gregorian', month: 1, day: 1 } },
      { id: 'no-source', ...base, source_url: undefined },
    ];
    const msg = (() => {
      try {
        validateEvents(bad);
        return '';
      } catch (e) {
        return (e as Error).message;
      }
    })();
    for (const part of ['kebab-case', 'must be strings', 'unknown category', 'prep_window_days', 'exactly 3', 'bad manual date', 'unknown rule type', 'duplicate id', 'source_url or approximate', 'rule is required']) {
      expect(msg).toContain(part);
    }
  });
});
