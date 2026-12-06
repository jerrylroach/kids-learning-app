import { describe, expect, it } from 'vitest';
import { EMPTY_STREAK, bumpStreak, rankFor, starsFor, visibleStreak } from '../src/core/rewards';

describe('streaks', () => {
  it('starts at 1 on the first session', () => {
    expect(bumpStreak(EMPTY_STREAK, 10)).toEqual({ current: 1, best: 1, lastDay: 10 });
  });
  it('extends on consecutive days, ignores same-day repeats', () => {
    let s = bumpStreak(EMPTY_STREAK, 10);
    s = bumpStreak(s, 10);
    expect(s.current).toBe(1);
    s = bumpStreak(s, 11);
    expect(s.current).toBe(2);
  });
  it('resets after a gap but remembers the best', () => {
    let s = bumpStreak(bumpStreak(EMPTY_STREAK, 1), 2);
    s = bumpStreak(s, 5);
    expect(s).toEqual({ current: 1, best: 2, lastDay: 5 });
  });
  it('shows a lapsed streak as 0 without destroying stored data', () => {
    const s = bumpStreak(bumpStreak(EMPTY_STREAK, 1), 2);
    expect(visibleStreak(s, 3)).toBe(2);
    expect(visibleStreak(s, 4)).toBe(0);
    expect(visibleStreak(EMPTY_STREAK, 4)).toBe(0);
  });
});

describe('stars and ranks', () => {
  it('awards nothing for an empty session', () => {
    expect(starsFor({ answered: 0, correct: 0, firstTry: 0 })).toBe(0);
  });
  it('rewards first-try answers most, with a bonus for a strong run', () => {
    expect(starsFor({ answered: 10, correct: 10, firstTry: 10 })).toBe(13);
    expect(starsFor({ answered: 10, correct: 10, firstTry: 5 })).toBe(5 + 3 + 1);
    expect(starsFor({ answered: 10, correct: 10, firstTry: 2 })).toBe(2 + 4);
  });
  it('finds ranks and the next threshold', () => {
    expect(rankFor(0)).toEqual({ title: 'Sprout', next: 25 });
    expect(rankFor(80).title).toBe('Trailblazer');
    expect(rankFor(9999)).toEqual({ title: 'Legend', next: null });
  });
});
