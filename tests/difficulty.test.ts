import { describe, expect, it } from 'vitest';
import { WINDOW, accuracy, adaptLevel, pushOutcome } from '../src/core/difficulty';

const run = (correct: number, wrong: number): boolean[] => [
  ...Array.from({ length: correct }, () => true),
  ...Array.from({ length: wrong }, () => false),
];

describe('adaptive difficulty', () => {
  it('keeps a bounded window', () => {
    let r: boolean[] = [];
    for (let i = 0; i < WINDOW + 10; i++) r = pushOutcome(r, true);
    expect(r).toHaveLength(WINDOW);
  });

  it('computes accuracy, treating empty as 0', () => {
    expect(accuracy([])).toBe(0);
    expect(accuracy(run(3, 1))).toBe(0.75);
  });

  it('does not change level on too few samples', () => {
    expect(adaptLevel(2, run(5, 0), 6).change).toBe('same');
  });

  it('promotes on high accuracy and resets the window', () => {
    expect(adaptLevel(2, run(10, 0), 6)).toEqual({ level: 3, recent: [], change: 'up' });
  });

  it('demotes on low accuracy but never below level 1', () => {
    expect(adaptLevel(3, run(2, 8), 6).level).toBe(2);
    expect(adaptLevel(1, run(2, 8), 6)).toMatchObject({ level: 1, change: 'same' });
  });

  it('never promotes past the max level', () => {
    expect(adaptLevel(6, run(12, 0), 6)).toMatchObject({ level: 6, change: 'same' });
  });

  it('holds steady in the middle band', () => {
    expect(adaptLevel(3, run(8, 4), 6).change).toBe('same');
  });
});
