import { addDays, diffDays, isoFromParts, weekday } from './dates.ts';
import { formatHijri, gregorianForHijri, toHijri } from './hijri.ts';

export const CATEGORIES = ['religious', 'national', 'commercial', 'season', 'payday'] as const;
export type Category = (typeof CATEGORIES)[number];

export type ManualDate = string | { start: string; end?: string };

export type Rule =
  | { type: 'hijri'; month: number; day: number }
  | { type: 'gregorian'; month: number; day: number }
  | { type: 'weekday-of-month'; month: number; weekday: number; nth: number; offset_days?: number }
  | { type: 'monthly'; day: number; shift_weekend?: boolean }
  | { type: 'manual'; dates: Record<string, ManualDate> };

export interface EventDef {
  id: string;
  name_ar: string;
  name_en: string;
  category: Category;
  rule: Rule;
  duration_days?: number;
  prep_window_days: number;
  approximate?: boolean;
  ideas_ar: string[];
  ideas_en?: string[];
  note_ar?: string;
  note_en?: string;
  source_url?: string;
}

export interface Occurrence {
  uid: string;
  event_id: string;
  name_ar: string;
  name_en: string;
  category: Category;
  start: string;
  /** Last day of the event, inclusive. */
  end: string;
  hijri: string;
  prep_start: string;
  prep_window_days: number;
  approximate: boolean;
  ideas_ar: string[];
  ideas_en: string[];
  note_ar?: string;
  note_en?: string;
  source_url?: string;
}

interface Span {
  start: string;
  end: string;
}

/** Friday → the Thursday before, Saturday → the Sunday after (Saudi weekend). */
export function shiftWeekend(iso: string): string {
  const wd = weekday(iso);
  if (wd === 5) return addDays(iso, -1);
  if (wd === 6) return addDays(iso, 1);
  return iso;
}

export function nthWeekdayOfMonth(year: number, month: number, wd: number, nth: number): string {
  const first = isoFromParts(year, month, 1);
  const offset = (wd - weekday(first) + 7) % 7;
  return addDays(first, offset + (nth - 1) * 7);
}

function spansFor(ev: EventDef, year: number): Span[] {
  const len = Math.max(1, ev.duration_days ?? 1);
  const span = (start: string): Span => ({ start, end: addDays(start, len - 1) });
  const r = ev.rule;
  switch (r.type) {
    case 'hijri':
      return gregorianForHijri(year, r.month, r.day).map(span);
    case 'gregorian':
      return [span(isoFromParts(year, r.month, r.day))];
    case 'weekday-of-month':
      return [span(addDays(nthWeekdayOfMonth(year, r.month, r.weekday, r.nth), r.offset_days ?? 0))];
    case 'monthly':
      return Array.from({ length: 12 }, (_, i) => {
        const iso = isoFromParts(year, i + 1, r.day);
        return span(r.shift_weekend ? shiftWeekend(iso) : iso);
      });
    case 'manual': {
      const d = r.dates[String(year)];
      if (!d) return [];
      if (typeof d === 'string') return [span(d)];
      return [d.end ? { start: d.start, end: d.end } : span(d.start)];
    }
  }
}

export function occurrencesFor(ev: EventDef, year: number): Occurrence[] {
  const spans = spansFor(ev, year);
  return spans.map((s) => ({
    uid: spans.length > 1 ? `${ev.id}-${s.start.replaceAll('-', '')}` : `${ev.id}-${year}`,
    event_id: ev.id,
    name_ar: ev.name_ar,
    name_en: ev.name_en,
    category: ev.category,
    start: s.start,
    end: s.end,
    hijri: formatHijri(toHijri(s.start)),
    prep_start: addDays(s.start, -ev.prep_window_days),
    prep_window_days: ev.prep_window_days,
    approximate: ev.approximate ?? false,
    ideas_ar: ev.ideas_ar,
    ideas_en: ev.ideas_en ?? ev.ideas_ar,
    note_ar: ev.note_ar,
    note_en: ev.note_en,
    source_url: ev.source_url,
  }));
}

export function buildYear(events: EventDef[], year: number): Occurrence[] {
  return events
    .flatMap((ev) => occurrencesFor(ev, year))
    .sort((a, b) => a.start.localeCompare(b.start) || a.event_id.localeCompare(b.event_id));
}

export function durationDays(o: Pick<Occurrence, 'start' | 'end'>): number {
  return diffDays(o.start, o.end) + 1;
}

/** Throws with every problem found, so a bad YAML edit fails the build instead of shipping. */
export function validateEvents(events: unknown): asserts events is EventDef[] {
  if (!Array.isArray(events)) throw new Error('events.yaml must be a list');
  const errors: string[] = [];
  const ids = new Set<string>();
  const isISO = (s: unknown) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);
  events.forEach((e: Partial<EventDef>, i) => {
    const at = `#${i} (${e?.id ?? '?'})`;
    if (!e?.id || !/^[a-z0-9-]+$/.test(e.id)) errors.push(`${at}: id must be kebab-case`);
    else if (ids.has(e.id)) errors.push(`${at}: duplicate id`);
    else ids.add(e.id);
    if (typeof e.name_ar !== 'string' || typeof e.name_en !== 'string') errors.push(`${at}: name_ar and name_en must be strings (quote values like "11.11")`);
    if (!CATEGORIES.includes(e.category as Category)) errors.push(`${at}: unknown category`);
    if (!Number.isInteger(e.prep_window_days) || e.prep_window_days! < 0) errors.push(`${at}: prep_window_days must be a non-negative integer`);
    if (!Array.isArray(e.ideas_ar) || e.ideas_ar.length !== 3) errors.push(`${at}: exactly 3 ideas_ar`);
    if (!e.source_url && !e.approximate) errors.push(`${at}: needs source_url or approximate`);
    const r = e.rule as Rule | undefined;
    if (!r) errors.push(`${at}: rule is required`);
    else if (r.type === 'manual') {
      for (const v of Object.values(r.dates ?? {})) {
        if (!(isISO(v) || (typeof v === 'object' && isISO(v.start) && (v.end === undefined || isISO(v.end))))) errors.push(`${at}: bad manual date`);
      }
    } else if (!['hijri', 'gregorian', 'weekday-of-month', 'monthly'].includes(r.type)) errors.push(`${at}: unknown rule type`);
  });
  if (errors.length) throw new Error(`Invalid events.yaml:\n${errors.join('\n')}`);
}
