import type { AppState, DayNumber, Profile, Subject } from '../core';

export type View =
  | { name: 'profiles' }
  | { name: 'home' }
  | { name: 'practice'; subject: Subject }
  | { name: 'parent' };

export interface Ctx {
  state: AppState;
  today: DayNumber;
  /** Active profile, if one is selected. */
  profile(): Profile | undefined;
  /** Apply a state change, persist it, and re-render. */
  update(fn: (s: AppState) => AppState, opts?: { render?: boolean }): void;
  go(view: View): void;
}

export function localDay(d = new Date()): DayNumber {
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000);
}

export function dayLabel(day: DayNumber): string {
  return new Date(day * 86_400_000).toLocaleDateString(undefined, { weekday: 'short', timeZone: 'UTC' });
}
