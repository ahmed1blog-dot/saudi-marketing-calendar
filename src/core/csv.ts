import type { Occurrence } from './rules.ts';

const COLUMNS = ['uid', 'event_id', 'name_ar', 'name_en', 'category', 'start', 'end', 'hijri', 'prep_start', 'prep_window_days', 'approximate', 'source_url'] as const;

export function csvCell(value: unknown): string {
  const s = value === undefined || value === null ? '' : String(value);
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** UTF-8 BOM first so Excel opens the Arabic text correctly. */
export function buildCsv(occurrences: Occurrence[]): string {
  const rows = occurrences.map((o) => COLUMNS.map((c) => csvCell(o[c])).join(','));
  return `\uFEFF${[COLUMNS.join(','), ...rows].join('\r\n')}\r\n`;
}
