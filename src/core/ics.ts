import { addDays } from './dates.ts';
import type { Occurrence } from './rules.ts';

const CRLF = '\r\n';
const encoder = new TextEncoder();

export function escapeText(s: string): string {
  return s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
}

/**
 * RFC 5545 §3.1: lines longer than 75 octets are folded with CRLF + one space.
 * We count UTF-8 bytes and never split a character, so Arabic text stays valid.
 */
export function foldLine(line: string): string {
  const out: string[] = [];
  let current = '';
  let bytes = 0;
  for (const ch of line) {
    const size = encoder.encode(ch).length;
    const limit = out.length === 0 ? 75 : 74; // continuation lines start with a space
    if (bytes + size > limit) {
      out.push(current);
      current = '';
      bytes = 0;
    }
    current += ch;
    bytes += size;
  }
  out.push(current);
  return out.join(`${CRLF} `);
}

const compact = (iso: string) => iso.replaceAll('-', '');

export interface CalendarOptions {
  name: string;
  description?: string;
  /** DTSTAMP, e.g. 20260101T000000Z */
  stamp: string;
  domain?: string;
}

export function eventLines(o: Occurrence, opts: CalendarOptions): string[] {
  const domain = opts.domain ?? 'ahmedqa.com';
  const desc = [
    `ابدأ التحضير: ${o.prep_start} (قبل ${o.prep_window_days} يوماً)`,
    'أفكار تسويقية:',
    ...o.ideas_ar.map((i) => `• ${i}`),
    ...(o.note_ar ? [o.note_ar] : []),
    ...(o.approximate ? ['تاريخ تقريبي (± يوم) — يُحدَّد رسمياً برؤية الهلال.'] : []),
    ...(o.source_url ? [`المصدر: ${o.source_url}`] : []),
  ].join('\n');
  const lines = [
    'BEGIN:VEVENT',
    `UID:${o.uid}@${domain}`,
    `DTSTAMP:${opts.stamp}`,
    `DTSTART;VALUE=DATE:${compact(o.start)}`,
    `DTEND;VALUE=DATE:${compact(addDays(o.end, 1))}`, // DTEND is exclusive
    `SUMMARY:${escapeText(o.approximate ? `${o.name_ar} (تقريبي)` : o.name_ar)}`,
    `DESCRIPTION:${escapeText(desc)}`,
    `CATEGORIES:${o.category.toUpperCase()}`,
    'TRANSP:TRANSPARENT',
  ];
  if (o.source_url) lines.push(`URL:${o.source_url}`);
  if (o.prep_window_days > 0) {
    lines.push(
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${escapeText(`ابدأ التحضير لـ ${o.name_ar}`)}`,
      `TRIGGER:-P${o.prep_window_days}D`,
      'END:VALARM',
    );
  }
  lines.push('END:VEVENT');
  return lines;
}

export function buildCalendar(occurrences: Occurrence[], opts: CalendarOptions): string {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Ahmed Marwan//Saudi Marketing Calendar//AR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeText(opts.name)}`,
    'X-WR-TIMEZONE:Asia/Riyadh',
    ...(opts.description ? [`X-WR-CALDESC:${escapeText(opts.description)}`] : []),
    'REFRESH-INTERVAL;VALUE=DURATION:P1W',
    'X-PUBLISHED-TTL:P1W',
    ...occurrences.flatMap((o) => eventLines(o, opts)),
    'END:VCALENDAR',
  ];
  return lines.map(foldLine).join(CRLF) + CRLF;
}
