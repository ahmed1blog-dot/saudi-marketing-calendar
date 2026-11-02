import { daysUntil, statusOf } from '../core/countdown.ts';
import { diffDays } from '../core/dates.ts';
import type { Occurrence } from '../core/rules.ts';
import { h, icon, ICONS } from './dom.ts';
import { catLabel, daysText, gDate, gRange, hDate, ideasOf, nameOf, noteOf, relative, t } from './i18n.ts';

let dialog: HTMLDialogElement | null = null;
let opener: HTMLElement | null = null;

function countdownText(o: Occurrence, today: string): string {
  const s = statusOf(o, today);
  if (s === 'past') return t('past');
  if (s === 'ongoing') return t('ongoing');
  return relative(daysUntil(o, today));
}

export function openCard(o: Occurrence, today: string): void {
  opener = document.activeElement as HTMLElement | null;
  dialog?.remove();
  const status = statusOf(o, today);
  const titleId = `card-${o.uid}`;
  const close = () => dialog?.close();

  const fact = (label: string, value: string | Node, wide = false) =>
    h('div', { class: `fact${wide ? ' wide' : ''}` }, h('dt', {}, label), h('dd', {}, value));

  dialog = h(
    'dialog',
    { 'aria-labelledby': titleId },
    h(
      'article',
      { class: 'card' },
      h(
        'div',
        { class: 'card-head' },
        h(
          'div',
          {},
          h('span', { class: `cat cat-${o.category}` }, h('span', { class: 'dot' }), catLabel(o.category)),
          h('h2', { id: titleId }, nameOf(o), ' ', o.approximate ? h('span', { class: 'badge' }, t('approximate')) : null),
        ),
        h('button', { class: 'icon-btn', type: 'button', 'aria-label': t('card.close'), onclick: close }, icon(ICONS.close)),
      ),
      h(
        'dl',
        { class: 'facts' },
        fact(t('card.gregorian'), gRange(o), o.start !== o.end),
        fact(t('card.hijri'), hDate(o.start)),
        fact(t('card.countdown'), countdownText(o, today)),
        fact(
          t('card.prep'),
          h(
            'span',
            {},
            t('card.prepText', { d: daysText(o.prep_window_days), date: gDate(o.prep_start) }),
            status === 'prep' ? h('span', { class: 'prep-badge' }, t('prepNow'), ' · ', t('prepStartedAgo', { d: daysText(diffDays(o.prep_start, today)) })) : null,
          ),
          true,
        ),
      ),
      h('h3', {}, t('card.ideas')),
      h('ol', {}, ...ideasOf(o).map((i) => h('li', {}, i))),
      noteOf(o) ? h('p', { class: 'note' }, noteOf(o)!) : null,
      o.approximate ? h('p', { class: 'note' }, t('approxNote')) : null,
      o.source_url ? h('a', { class: 'src', href: o.source_url, target: '_blank', rel: 'noopener noreferrer' }, `${t('card.source')} ↗`) : null,
    ),
  );
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) close(); // backdrop click
  });
  dialog.addEventListener('close', () => {
    dialog?.remove();
    dialog = null;
    opener?.focus();
  });
  document.body.append(dialog);
  dialog.showModal();
}
