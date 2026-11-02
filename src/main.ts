import './styles/tokens.css';
import './styles/base.css';
import { todayInRiyadh } from './core/dates.ts';
import { CATEGORIES, type Category, type Occurrence } from './core/rules.ts';
import family from './data/tools-family.json';
import ar from './i18n/ar.json';
import en from './i18n/en.json';
import { append, h, icon, ICONS } from './ui/dom.ts';
import { catLabel, getLang, setLang, t, type Lang } from './ui/i18n.ts';
import { renderSubscribe } from './ui/subscribe.ts';
import { renderHero, renderUpcoming, renderYear } from './ui/views.ts';

const REPO = 'ahmed1blog-dot/saudi-marketing-calendar';
const SLUG = 'saudi-marketing-calendar';

// Preferences only — wrapped because storage can be blocked.
const store = {
  get: (k: string) => {
    try {
      return localStorage.getItem(`smc:${k}`);
    } catch {
      return null;
    }
  },
  set: (k: string, v: string) => {
    try {
      localStorage.setItem(`smc:${k}`, v);
    } catch {
      /* ignore */
    }
  },
};

// ?today=YYYY-MM-DD pins the date for demos and tests; otherwise it is today in Riyadh.
const pinned = new URLSearchParams(location.search).get('today');
const today = pinned && /^\d{4}-\d{2}-\d{2}$/.test(pinned) ? pinned : todayInRiyadh();

const state = {
  years: [] as number[],
  byYear: new Map<number, Occurrence[]>(),
  year: Number(today.slice(0, 4)),
  view: (store.get('view') === 'upcoming' ? 'upcoming' : 'year') as 'year' | 'upcoming',
  active: new Set<Category>(CATEGORIES),
  stars: null as number | null,
};

const app = document.getElementById('app')!;
const all = () => [...state.byYear.values()].flat();
const visible = (list: Occurrence[]) => list.filter((o) => state.active.has(o.category));

function applyTheme(theme: string | null): void {
  if (theme === 'light' || theme === 'dark') document.documentElement.dataset.theme = theme;
  else delete document.documentElement.dataset.theme;
}

function isDark(): boolean {
  const forced = document.documentElement.dataset.theme;
  return forced ? forced === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
}

function header(): HTMLElement {
  const toggleLang = () => {
    const next: Lang = getLang() === 'ar' ? 'en' : 'ar';
    store.set('lang', next);
    setLang(next);
    render();
  };
  const toggleTheme = () => {
    const next = isDark() ? 'light' : 'dark';
    store.set('theme', next);
    applyTheme(next);
    render();
  };
  return h(
    'header',
    { class: 'topbar' },
    h(
      'div',
      { class: 'wrap' },
      h('a', { class: 'brand', href: import.meta.env.BASE_URL }, logo(), h('span', {}, t('title'))),
      h(
        'div',
        { class: 'actions' },
      h('button', { class: 'btn', type: 'button', onclick: toggleLang, lang: getLang() === 'ar' ? 'en' : 'ar', 'aria-label': t('langToggleLabel') }, icon(ICONS.globe), h('span', { class: 'lbl' }, t('langToggle'))),
      h('button', { class: 'icon-btn', type: 'button', onclick: toggleTheme, 'aria-label': t('themeToggle'), 'aria-pressed': String(isDark()) }, icon(ICONS.moon)),
      h(
        'a',
        { class: 'btn', href: `https://github.com/${REPO}`, target: '_blank', rel: 'noopener noreferrer' },
        icon(ICONS.github),
        h('span', { class: 'lbl' }, t('github')),
        state.stars !== null ? h('span', { class: 'stars' }, `★ ${state.stars}`, h('span', { class: 'sr-only' }, ` ${t('githubStars')}`)) : null,
      ),
      ),
    ),
  );
}

function logo(): SVGSVGElement {
  const svg = icon(ICONS.calendar);
  svg.setAttribute('stroke', 'var(--accent)');
  return svg;
}

function controls(): HTMLElement {
  const seg = (label: string, items: [string, string, boolean, () => void][]) =>
    h(
      'div',
      { class: 'seg', role: 'group', 'aria-label': label },
      ...items.map(([key, text, on, fn]) => h('button', { type: 'button', 'aria-pressed': String(on), 'data-key': key, onclick: fn }, text)),
    );
  const setView = (v: 'year' | 'upcoming') => () => {
    state.view = v;
    store.set('view', v);
    render();
  };
  const toggleCat = (c: Category) => () => {
    if (state.active.size === CATEGORIES.length) state.active = new Set([c]);
    else if (state.active.has(c) && state.active.size === 1) state.active = new Set(CATEGORIES);
    else state.active.has(c) ? state.active.delete(c) : state.active.add(c);
    render();
  };
  const allOn = state.active.size === CATEGORIES.length;
  return h(
    'div',
    { class: 'controls' },
    seg(t('view'), [
      ['year', t('viewYear'), state.view === 'year', setView('year')],
      ['upcoming', t('viewUpcoming'), state.view === 'upcoming', setView('upcoming')],
    ]),
    state.view === 'year'
      ? seg(
          t('year'),
          state.years.map((y) => [String(y), String(y), y === state.year, () => ((state.year = y), render())] as [string, string, boolean, () => void]),
        )
      : null,
    h(
      'div',
      { class: 'chips', role: 'group', 'aria-label': t('filter') },
      h('button', { class: 'chip', type: 'button', 'aria-pressed': String(allOn), onclick: () => ((state.active = new Set(CATEGORIES)), render()) }, t('all')),
      ...CATEGORIES.map((c) =>
        h('button', { class: `chip cat-${c}`, type: 'button', 'aria-pressed': String(!allOn && state.active.has(c)), 'data-cat': c, onclick: toggleCat(c) }, h('span', { class: 'dot' }), catLabel(c)),
      ),
    ),
  );
}

function howItWorks(): HTMLElement {
  return h(
    'section',
    { 'aria-labelledby': 'how-title' },
    h('h2', { id: 'how-title' }, t('how.title')),
    h('ol', { class: 'steps' }, ...[1, 2, 3].map((i) => h('li', {}, h('b', {}, t(`how.s${i}t`)), h('span', {}, t(`how.s${i}`))))),
    h('p', { class: 'disclaimer' }, t('approxNote')),
  );
}

function faq(): HTMLElement {
  const items = (getLang() === 'ar' ? ar : en).faq.items;
  return h(
    'section',
    { 'aria-labelledby': 'faq-title' },
    h('h2', { id: 'faq-title' }, t('faq.title')),
    h('div', { class: 'faq' }, ...items.map((i) => h('details', {}, h('summary', {}, i.q), h('p', {}, i.a)))),
  );
}

function footer(): HTMLElement {
  const others = family.filter((f) => (f as { live?: boolean }).live && f.slug !== SLUG);
  return h(
    'footer',
    {},
    h(
      'div',
      { class: 'wrap' },
      h('p', {}, `${t('footer.madeBy')} `, h('a', { href: 'https://ahmedqa.com' }, h('strong', {}, t('footer.author'))), ' · ', h('a', { href: 'mailto:hi@ahmedqa.com' }, 'hi@ahmedqa.com')),
      h('p', {}, t('footer.privacy'), ' ', h('a', { href: `https://github.com/${REPO}`, target: '_blank', rel: 'noopener noreferrer' }, t('footer.openSource'))),
      others.length
        ? h('nav', { 'aria-label': t('footer.family') }, h('p', {}, t('footer.family')), h('ul', {}, ...others.map((f) => h('li', {}, h('a', { href: `https://ahmedqa.com/${f.slug}/` }, getLang() === 'ar' ? f.ar : f.en)))))
        : null,
    ),
  );
}

function render(): void {
  const scrollY = window.scrollY;
  const focusKey = (document.activeElement as HTMLElement | null)?.dataset;
  const focusSel = focusKey?.key ? `[data-key="${focusKey.key}"]` : focusKey?.cat ? `[data-cat="${focusKey.cat}"]` : null;

  const list = visible(state.byYear.get(state.year) ?? []);
  const main = h(
    'main',
    { id: 'main', class: 'wrap' },
    h(
      'div',
      { class: 'hero' },
      h('h1', {}, t('title')),
      h('p', { class: 'tagline' }, t('tagline')),
      h('ul', { class: 'stats' }, ...[t('stats.seasons'), t('stats.years', { a: state.years[0], b: state.years[state.years.length - 1] }), t('stats.formats')].map((x) => h('li', {}, x))),
      renderHero(all(), today),
    ),
    controls(),
    h(
      'div',
      { id: 'results', 'aria-live': 'polite' },
      h('p', { class: 'sr-only' }, t('eventsCount', { n: state.view === 'year' ? list.length : visible(all()).length })),
      state.view === 'year' ? renderYear(state.year, list, today) : renderUpcoming(visible(all()), today),
    ),
    renderSubscribe(all(), state.years),
    howItWorks(),
    faq(),
  );
  app.replaceChildren();
  append(app, [h('a', { class: 'skip', href: '#main' }, t('skip')), header(), main, footer()]);
  window.scrollTo(0, scrollY);
  if (focusSel) (app.querySelector(focusSel) as HTMLElement | null)?.focus();
}

async function loadStars(): Promise<void> {
  try {
    const res = await fetch(`https://api.github.com/repos/${REPO}`, { headers: { Accept: 'application/vnd.github+json' } });
    if (!res.ok) return;
    const n = (await res.json()).stargazers_count;
    if (typeof n === 'number') {
      state.stars = n;
      render();
    }
  } catch {
    /* offline or rate-limited: the button still links to GitHub */
  }
}

/** First paint waits (max 1.5s) for Tajawal so the font swap doesn't shift the layout. */
function fontsReady(): Promise<unknown> {
  const loads = ['400', '700', '800'].flatMap((w) => [document.fonts.load(`${w} 1em Tajawal`, 'ع'), document.fonts.load(`${w} 1em Tajawal`, 'A')]);
  return Promise.race([Promise.all(loads).catch(() => undefined), new Promise((r) => setTimeout(r, 1500))]);
}

async function init(): Promise<void> {
  applyTheme(store.get('theme'));
  setLang(store.get('lang') === 'en' ? 'en' : 'ar');
  try {
    const base = import.meta.env.BASE_URL;
    const index = await (await fetch(`${base}data/index.json`)).json();
    state.years = index.years;
    const files = await Promise.all(state.years.map((y) => fetch(`${base}data/calendar-${y}.json`).then((r) => r.json())));
    files.forEach((f, i) => state.byYear.set(state.years[i], f.events));
    if (!state.years.includes(state.year)) state.year = state.years[0];
    await fontsReady();
    render();
    loadStars();
  } catch {
    app.replaceChildren(h('p', { class: 'wrap empty', role: 'alert' }, t('loadError')));
  }
}

init();
