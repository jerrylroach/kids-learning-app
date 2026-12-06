import type { DayNumber } from './types';

export interface Streak {
  current: number;
  best: number;
  /** Last day on which a session was completed, or null. */
  lastDay: DayNumber | null;
}

export const EMPTY_STREAK: Streak = { current: 0, best: 0, lastDay: null };

/** Record a completed session on `today`. Same-day repeats do not inflate the streak. */
export function bumpStreak(s: Streak, today: DayNumber): Streak {
  if (s.lastDay === today) return s;
  const continues = s.lastDay !== null && today - s.lastDay === 1;
  const current = continues ? s.current + 1 : 1;
  return { current, best: Math.max(s.best, current), lastDay: today };
}

/** The streak as it should be displayed: a missed day (gap > 1) shows as 0. */
export function visibleStreak(s: Streak, today: DayNumber): number {
  if (s.lastDay === null) return 0;
  return today - s.lastDay <= 1 ? s.current : 0;
}

export interface SessionResult {
  answered: number;
  correct: number;
  /** Answers that were right on the first try. */
  firstTry: number;
}

/** One star per first-try answer, a half-rounded-up star for retries, plus a finish bonus. */
export function starsFor(r: SessionResult): number {
  if (r.answered === 0) return 0;
  const retries = r.correct - r.firstTry;
  const base = r.firstTry + Math.ceil(retries / 2);
  const bonus = r.firstTry / r.answered >= 0.8 ? 3 : r.firstTry / r.answered >= 0.5 ? 1 : 0;
  return base + bonus;
}

/** Star thresholds for titles shown on the home screen. */
export const RANKS: readonly { min: number; title: string }[] = [
  { min: 0, title: 'Sprout' },
  { min: 25, title: 'Explorer' },
  { min: 80, title: 'Trailblazer' },
  { min: 200, title: 'Wizard' },
  { min: 500, title: 'Legend' },
];

export function rankFor(stars: number): { title: string; next: number | null } {
  let idx = 0;
  RANKS.forEach((r, i) => {
    if (stars >= r.min) idx = i;
  });
  const rank = RANKS[idx] as { min: number; title: string };
  const next = RANKS[idx + 1]?.min ?? null;
  return { title: rank.title, next };
}
