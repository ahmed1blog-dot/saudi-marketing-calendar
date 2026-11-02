// All dates are plain ISO strings (YYYY-MM-DD) handled in UTC, so no timezone can shift a day.

const DAY_MS = 86_400_000;

export function toUTC(iso: string): Date {
  return new Date(`${iso}T00:00:00Z`);
}

export function toISO(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export function isoFromParts(year: number, month: number, day: number): string {
  return toISO(new Date(Date.UTC(year, month - 1, day)));
}

export function addDays(iso: string, days: number): string {
  return toISO(new Date(toUTC(iso).getTime() + days * DAY_MS));
}

export function diffDays(fromISO: string, toISODate: string): number {
  return Math.round((toUTC(toISODate).getTime() - toUTC(fromISO).getTime()) / DAY_MS);
}

/** 0 = Sunday … 6 = Saturday */
export function weekday(iso: string): number {
  return toUTC(iso).getUTCDay();
}

/** Today's date in Riyadh, whatever the device timezone is. */
export function todayInRiyadh(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Riyadh' }).format(now);
}
