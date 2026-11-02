// Year grid, upcoming list and hero — pure render functions of the current state.
import { daysUntil, nextOccurrence, statusOf, upcoming } from '../core/countdown.ts';
import { addDays, diffDays, isoFromParts, weekday } from '../core/dates.ts';
import type { Occurrence } from '../core/rules.ts';
import { openCard } from './card.ts';
import { h } from './dom.ts';
import { dayUnit, daysText, gDate, gDayMonth, gRange, hDate, hMonth, monthName, nameOf, relative, t, weekdayShort } from './i18n.ts';

const dot = (o: Occurrence) => h('span', { class: `dot cat-${o.category}`, 'aria-hidden': 'true' });
const approx = (o: Occurrence) => (o.approximate ? h('span', { class: 'badge' }, t('approximate')) : null);

export function renderHero(all: Occurrence[], today: string): HTMLElement {
  // Paydays repeat monthly; the hero shows the next real season.
  const next = nextOccurrence(all, today, (o) => o.category !== 'payday');
  if (!next) return h('div');
  const days = daysUntil(next, today);
  const inPrep = statusOf(next, today) === 'prep';
  return h(
    'div',
    { class: 'next', 'aria-live': 'polite' },
    h('div', { class: 'count' }, h('b', {}, days), h('span', {}, dayUnit(days))),
    h(
      'div',
      {},
      h('p', { class: 'label' }, t('nextSeason')),
      h('h2', {}, nameOf(next), ' ', approx(next)),
      h('p', { class: 'dates' }, `${gRange(next)} · ${hDate(next.start)}`),
      inPrep
        ? h('p', { class: 'prep-badge' }, `${t('prepNow')} — ${t('prepStartedAgo', { d: daysText(diffDays(next.prep_start, today)) })}`)
        : h('p', { class: 'prep-badge soon' }, t('prepStartsIn', { date: gDayMonth(next.prep_start), d: daysText(diffDays(today, next.prep_start)) })),
      h(
        'div',
        { class: 'actions' },
        h('button', { class: 'btn btn-primary', type: 'button', onclick: () => openCard(next, today) }, t('details')),
        h('a', { class: 'btn', href: '#subscribe' }, t('subscribeCta')),
      ),
    ),
  );
}

export function renderYear(year: number, list: Occurrence[], today: string): HTMLElement {
  const weekStart = '2026-11-01'; // a Sunday — Saudi weeks start on Sunday
  const headers = Array.from({ length: 7 }, (_, i) => h('span', { class: 'wd', 'aria-hidden': 'true' }, weekdayShort(addDays(weekStart, i))));

  const months = Array.from({ length: 12 }, (_, m) => {
    const first = isoFromParts(year, m + 1, 1);
    const last = addDays(isoFromParts(year, m + 2, 1), -1);
    const inMonth = list.filter((o) => o.start >= first && o.start <= last);
    const byDay = new Map<string, Occurrence[]>();
    for (const o of inMonth) byDay.set(o.start, [...(byDay.get(o.start) ?? []), o]);

    const cells: HTMLElement[] = Array.from({ length: weekday(first) }, () => h('span', { class: 'day' }));
    for (let d = first; d <= last; d = addDays(d, 1)) {
      const evs = byDay.get(d) ?? [];
      cells.push(
        h(
          'span',
          { class: `day${evs.length ? ` has cat-${evs[0].category}` : ''}${d === today ? ' is-today' : ''}` },
          Number(d.slice(8)),
          evs.length > 1 ? h('span', { class: 'dots' }, ...evs.slice(1).map(dot)) : null,
        ),
      );
    }
    const hijriSpan = hMonth(first) === hMonth(last) ? hMonth(first) : `${hMonth(first)} – ${hMonth(last)}`;
    return h(
      'article',
      { class: 'month', 'aria-labelledby': `m-${m}` },
      h('header', { class: 'mhead' }, h('h3', { id: `m-${m}` }, monthName(first)), inMonth.length ? h('span', { class: 'count-badge' }, inMonth.length) : null, h('small', {}, hijriSpan)),
      h('div', { class: 'days', 'aria-hidden': 'true' }, ...headers.map((x) => x.cloneNode(true) as HTMLElement), ...cells),
      inMonth.length
        ? h(
            'ul',
            { class: 'mlist' },
            ...inMonth.map((o) =>
              h(
                'li',
                {},
                h(
                  'button',
                  { class: `ev cat-${o.category}`, type: 'button', onclick: () => openCard(o, today) },
                  h('span', { class: 'd', 'aria-hidden': 'true' }, Number(o.start.slice(8))),
                  h('span', { class: 'n' }, nameOf(o), h('span', { class: 'sr-only' }, `${t('sep')}${gDate(o.start)}`)),
                  approx(o),
                ),
              ),
            ),
          )
        : h('p', { class: 'empty' }, t('noEvents')),
    );
  });
  return h('div', { class: 'months' }, ...months);
}

export function renderUpcoming(all: Occurrence[], today: string, limit = 40): HTMLElement {
  const items = upcoming(all, today).slice(0, limit);
  if (!items.length) return h('p', { class: 'empty' }, t('noEvents'));
  return h(
    'ul',
    { class: 'list' },
    ...items.map((o) => {
      const s = statusOf(o, today);
      return h(
        'li',
        {},
        h(
          'button',
          { class: `row cat-${o.category}`, type: 'button', onclick: () => openCard(o, today) },
          h('span', { class: 'date', 'aria-hidden': 'true' }, h('b', {}, Number(o.start.slice(8))), h('small', {}, monthName(o.start))),
          h('span', {}, h('span', { class: 't' }, nameOf(o), ' ', approx(o)), h('span', { class: 's' }, `${gRange(o)} · ${hDate(o.start)}`)),
          h(
            'span',
            { class: 'when' },
            s === 'ongoing' ? t('ongoing') : relative(daysUntil(o, today)),
            s === 'prep' ? h('small', {}, t('prepNow')) : null,
          ),
        ),
      );
    }),
  );
}
