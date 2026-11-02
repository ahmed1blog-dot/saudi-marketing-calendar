import { diffDays } from './dates.ts';
import type { Occurrence } from './rules.ts';

export type Status = 'past' | 'ongoing' | 'prep' | 'upcoming';

type Timed = Pick<Occurrence, 'start' | 'end' | 'prep_start'>;

export function statusOf(o: Timed, today: string): Status {
  if (today > o.end) return 'past';
  if (today >= o.start) return 'ongoing';
  if (today >= o.prep_start) return 'prep';
  return 'upcoming';
}

export function daysUntil(o: Pick<Occurrence, 'start'>, today: string): number {
  return diffDays(today, o.start);
}

/** The next event that has not started yet (ongoing ones are skipped so the hero always counts down). */
export function nextOccurrence<T extends Timed>(list: T[], today: string, filter: (o: T) => boolean = () => true): T | undefined {
  return list.filter((o) => o.start > today && filter(o)).sort((a, b) => a.start.localeCompare(b.start))[0];
}

export function upcoming<T extends Timed>(list: T[], today: string): T[] {
  return list.filter((o) => o.end >= today).sort((a, b) => a.start.localeCompare(b.start));
}
