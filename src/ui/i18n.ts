import ar from '../i18n/ar.json';
import en from '../i18n/en.json';
import type { Category, Occurrence } from '../core/rules.ts';

export type Lang = 'ar' | 'en';
const dicts = { ar, en };

let lang: Lang = 'ar';
export const getLang = () => lang;
export function setLang(l: Lang): void {
  lang = l;
  document.documentElement.lang = l;
  document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
  document.title = `${dicts[l].title} — ${l === 'ar' ? 'هجري وميلادي' : 'Hijri + Gregorian'}`;
}

/** t('card.prepText', { n: 30 }) */
export function t(key: string, vars: Record<string, string | number> = {}): string {
  const value = key.split('.').reduce<unknown>((o, k) => (o as Record<string, unknown>)?.[k], dicts[lang]);
  return String(value ?? key).replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''));
}

export const catLabel = (c: Category) => t(`categories.${c}`);
export const nameOf = (o: Occurrence) => (lang === 'ar' ? o.name_ar : o.name_en);
export const ideasOf = (o: Occurrence) => (lang === 'ar' ? o.ideas_ar : o.ideas_en);
export const noteOf = (o: Occurrence) => (lang === 'ar' ? o.note_ar : o.note_en ?? o.note_ar);

// Latin digits everywhere (house rule), Arabic month names in Arabic.
const fmtCache = new Map<string, Intl.DateTimeFormat>();
function fmt(cal: 'gregory' | 'islamic-umalqura', opts: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const key = `${lang}|${cal}|${JSON.stringify(opts)}`;
  let f = fmtCache.get(key);
  if (!f) {
    f = new Intl.DateTimeFormat(`${lang === 'ar' ? 'ar-SA' : 'en-GB'}-u-ca-${cal}-nu-latn`, { timeZone: 'UTC', ...opts });
    fmtCache.set(key, f);
  }
  return f;
}
const utc = (iso: string) => new Date(`${iso}T00:00:00Z`);

export const gDate = (iso: string) => fmt('gregory', { day: 'numeric', month: 'long', year: 'numeric' }).format(utc(iso));
export const gDayMonth = (iso: string) => fmt('gregory', { day: 'numeric', month: 'long' }).format(utc(iso));
export const hDate = (iso: string) => fmt('islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' }).format(utc(iso));
export const hMonth = (iso: string) => fmt('islamic-umalqura', { month: 'long' }).format(utc(iso));
export const monthName = (iso: string) => fmt('gregory', { month: 'long' }).format(utc(iso));
export const weekdayShort = (iso: string) => fmt('gregory', { weekday: 'narrow' }).format(utc(iso));

export function gRange(o: Pick<Occurrence, 'start' | 'end'>): string {
  return o.start === o.end ? gDate(o.start) : `${gDate(o.start)} ${t('card.to')} ${gDate(o.end)}`;
}

/** Number + "day" with correct Arabic agreement: يوم واحد · يومين · 5 أيام · 30 يوماً */
export function daysText(n: number): string {
  if (lang === 'en') return `${n} ${n === 1 ? 'day' : 'days'}`;
  if (n === 1) return 'يوم واحد';
  if (n === 2) return 'يومين';
  return `${n} ${n >= 3 && n <= 10 ? 'أيام' : 'يوماً'}`;
}

/** The unit under a big counter: يوم · أيام · يوماً */
export function dayUnit(n: number): string {
  if (lang === 'en') return n === 1 ? 'day' : 'days';
  if (n >= 3 && n <= 10) return 'أيام';
  return n > 10 ? 'يوماً' : 'يوم';
}

export function relative(days: number): string {
  if (days === 0) return t('today');
  if (days === 1) return t('tomorrow');
  return t('inDays', { d: daysText(days) });
}
