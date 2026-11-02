// Reads data/events.yaml → computes the current year + 2 → writes JSON / CSV / ICS into public/.
// Run: npm run build:data   (START_YEAR=2027 overrides the first year)
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';
import { buildCsv } from '../src/core/csv.ts';
import { buildCalendar } from '../src/core/ics.ts';
import { buildYear, CATEGORIES, validateEvents, type Category, type Occurrence } from '../src/core/rules.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pub = join(root, 'public');

const CALENDAR_NAMES: Record<Category | 'all', string> = {
  all: 'التقويم التسويقي السعودي',
  religious: 'التقويم التسويقي — المواسم الدينية',
  national: 'التقويم التسويقي — المناسبات الوطنية',
  commercial: 'التقويم التسويقي — المواسم التجارية',
  season: 'التقويم التسويقي — المواسم',
  payday: 'التقويم التسويقي — الرواتب والدعم',
};

const events: unknown = parse(readFileSync(join(root, 'data/events.yaml'), 'utf8'));
validateEvents(events);

const startYear = Number(process.env.START_YEAR) || new Date().getUTCFullYear();
const years = [startYear, startYear + 1, startYear + 2];
const now = new Date();
const stamp = `${now.toISOString().slice(0, 10).replaceAll('-', '')}T000000Z`;

for (const dir of ['data', 'ics']) {
  rmSync(join(pub, dir), { recursive: true, force: true });
  mkdirSync(join(pub, dir), { recursive: true });
}

const all: Occurrence[] = [];
for (const year of years) {
  const list = buildYear(events, year);
  all.push(...list);
  writeFileSync(join(pub, 'data', `calendar-${year}.json`), JSON.stringify({ year, generated: now.toISOString().slice(0, 10), count: list.length, events: list }, null, 1));
  writeFileSync(join(pub, 'data', `calendar-${year}.csv`), buildCsv(list));
}

writeFileSync(
  join(pub, 'data', 'index.json'),
  JSON.stringify({ years, categories: CATEGORIES, event_types: events.length, generated: now.toISOString().slice(0, 10) }, null, 1),
);

const description = 'كل مواسم التسويق في السعودية — هجري وميلادي — مع تنبيه في بداية نافذة التحضير. ahmedqa.com';
writeFileSync(join(pub, 'ics', 'all.ics'), buildCalendar(all, { name: CALENDAR_NAMES.all, description, stamp }));
for (const cat of CATEGORIES) {
  writeFileSync(join(pub, 'ics', `${cat}.ics`), buildCalendar(all.filter((o) => o.category === cat), { name: CALENDAR_NAMES[cat], description, stamp }));
}

console.log(`✓ ${events.length} event types → ${all.length} occurrences for ${years.join(', ')}`);
