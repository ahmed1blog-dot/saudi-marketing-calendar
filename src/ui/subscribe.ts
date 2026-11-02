import { CATEGORIES, type Category, type Occurrence } from '../core/rules.ts';
import { h, icon, ICONS } from './dom.ts';
import { catLabel, t } from './i18n.ts';

/** Absolute URL of a file in public/, wherever the site is hosted (GitHub Pages or ahmedqa.com). */
export const fileUrl = (path: string) => new URL(`${import.meta.env.BASE_URL}${path}`, location.origin).href;

export const webcalUrl = (path: string) => fileUrl(path).replace(/^https?:/, 'webcal:');

export const googleUrl = (path: string) => `https://calendar.google.com/calendar/render?cid=${encodeURIComponent(webcalUrl(path))}`;

export function renderSubscribe(all: Occurrence[], years: number[]): HTMLElement {
  const yearsText = `${years[0]}–${years[years.length - 1]}`;
  const card = (key: Category | 'all') => {
    const n = key === 'all' ? all.length : all.filter((o) => o.category === key).length;
    const path = `ics/${key}.ics`;
    return h(
      'article',
      { class: `sub${key === 'all' ? '' : ` cat-${key}`}` },
      h('h3', {}, key === 'all' ? icon(ICONS.calendar) : h('span', { class: 'dot' }), key === 'all' ? t('subscribe.allTitle') : catLabel(key)),
      h('p', {}, t('subscribe.explain', { n, years: yearsText })),
      h(
        'div',
        { class: 'btns' },
        h('a', { class: `btn${key === 'all' ? ' btn-primary' : ''}`, href: googleUrl(path), target: '_blank', rel: 'noopener noreferrer', 'data-sub': `google-${key}` }, icon(ICONS.plus), t('subscribe.google')),
        h('a', { class: 'btn', href: webcalUrl(path), 'data-sub': `apple-${key}` }, icon(ICONS.calendar), t('subscribe.apple')),
      ),
    );
  };

  const jsonUrl = fileUrl(`data/calendar-${years[0]}.json`);
  const status = h('p', { class: 'status', role: 'status', 'aria-live': 'polite' });
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(jsonUrl);
      status.textContent = t('dev.copied');
    } catch {
      status.textContent = t('dev.copyFailed');
    }
  };

  return h(
    'section',
    { id: 'subscribe', 'aria-labelledby': 'sub-title' },
    h('h2', { id: 'sub-title' }, t('subscribe.title')),
    h('p', { class: 'lead' }, t('subscribe.intro')),
    h('div', { class: 'subs' }, card('all'), ...CATEGORIES.map(card)),
    h(
      'div',
      { class: 'dev', 'aria-labelledby': 'dev-title' },
      h('h3', { id: 'dev-title' }, t('dev.title')),
      h('p', { class: 'lead' }, t('dev.intro')),
      h('code', {}, jsonUrl),
      h(
        'div',
        { class: 'btns' },
        h('button', { class: 'btn btn-primary', type: 'button', onclick: copy, 'data-copy-json': '' }, icon(ICONS.copy), t('dev.copyJson')),
        h('a', { class: 'btn', href: fileUrl(`data/calendar-${years[0]}.csv`), download: '' }, icon(ICONS.download), t('dev.csv')),
        h('a', { class: 'btn', href: fileUrl('ics/all.ics'), download: '' }, icon(ICONS.download), t('dev.ics')),
      ),
      status,
    ),
  );
}
