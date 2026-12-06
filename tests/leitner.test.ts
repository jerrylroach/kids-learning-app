import { describe, expect, it } from 'vitest';
import { BOX_COUNT, BOX_INTERVAL_DAYS, boxCounts, isDue, isMastered, newCard, review } from '../src/core/leitner';

describe('leitner review', () => {
  it('starts new cards in box 1, due today', () => {
    expect(newCard('a', 10)).toEqual({ id: 'a', box: 1, due: 10, reps: 0, lapses: 0 });
  });

  it('promotes one box per correct answer and schedules by interval', () => {
    let c = newCard('a', 100);
    for (let box = 2; box <= BOX_COUNT; box++) {
      c = review(c, true, 100);
      expect(c.box).toBe(box);
      expect(c.due).toBe(100 + (BOX_INTERVAL_DAYS[box] as number));
    }
    expect(isMastered(c)).toBe(true);
  });

  it('never exceeds the top box', () => {
    let c = newCard('a', 0);
    for (let i = 0; i < 20; i++) c = review(c, true, 0);
    expect(c.box).toBe(BOX_COUNT);
  });

  it('sends a missed card back to box 1, due immediately, counting a lapse', () => {
    const high = { ...newCard('a', 0), box: 4, due: 50, reps: 6 };
    const missed = review(high, false, 20);
    expect(missed).toMatchObject({ box: 1, due: 20, lapses: 1, reps: 7 });
  });

  it('does not mutate its input', () => {
    const c = newCard('a', 0);
    const frozen = Object.freeze({ ...c });
    expect(() => review(frozen, true, 1)).not.toThrow();
    expect(frozen.box).toBe(1);
  });

  it('isDue compares against today inclusively', () => {
    const c = { ...newCard('a', 0), due: 5 };
    expect(isDue(c, 4)).toBe(false);
    expect(isDue(c, 5)).toBe(true);
    expect(isDue(c, 6)).toBe(true);
  });

  it('counts cards per box', () => {
    const cards = [1, 1, 3, 5].map((box, i) => ({ ...newCard(String(i), 0), box }));
    expect(boxCounts(cards)).toEqual([2, 0, 1, 0, 1]);
  });
});
