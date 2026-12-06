import { describe, expect, it } from 'vitest';
import { newCard, review } from '../src/core/leitner';
import { seededRng, shuffle } from '../src/core/rng';
import { planSession } from '../src/core/session';
import type { Card, Item } from '../src/core/types';

const catalog: Item[] = Array.from({ length: 30 }, (_, i) => ({
  id: `i${i}`,
  subject: 'math' as const,
  level: 1 + Math.floor(i / 10),
}));
const opts = { size: 10, level: 1, maxNew: 4 };

describe('planSession', () => {
  it('introduces only a few new items, then tops up to the session size', () => {
    const plan = planSession(catalog, {}, 0, opts, seededRng(1));
    expect(plan.queue).toHaveLength(10);
    expect(plan.introduced.length).toBe(10);
    expect(new Set(plan.queue).size).toBe(10);
  });

  it('respects the level ceiling', () => {
    const plan = planSession(catalog, {}, 0, { ...opts, size: 20 }, seededRng(2));
    expect(plan.queue.every((id) => Number(id.slice(1)) < 10)).toBe(true);
    expect(plan.queue).toHaveLength(10);
  });

  it('puts due cards ahead of new ones, fragile boxes first', () => {
    const cards: Record<string, Card> = {};
    cards['i0'] = { ...newCard('i0', 0), box: 4, due: 0 };
    cards['i1'] = { ...newCard('i1', 0), box: 1, due: 0 };
    cards['i2'] = { ...newCard('i2', 0), box: 3, due: 99 }; // not due
    const plan = planSession(catalog, cards, 5, { ...opts, size: 4, maxNew: 2 }, seededRng(3));
    const head = plan.queue.slice(0, 3);
    expect(head).toContain('i0');
    expect(head).toContain('i1');
    expect(plan.queue).not.toContain('i2');
    expect(plan.introduced.map((c) => c.id)).toHaveLength(plan.queue.length - 2);
  });

  it('is deterministic for a given seed', () => {
    const a = planSession(catalog, {}, 0, opts, seededRng(7));
    const b = planSession(catalog, {}, 0, opts, seededRng(7));
    expect(a).toEqual(b);
  });

  it('falls back to not-yet-due cards instead of returning an empty session', () => {
    const cards: Record<string, Card> = {};
    for (const it of catalog.filter((c) => c.level === 1)) cards[it.id] = review(newCard(it.id, 0), true, 0);
    const plan = planSession(catalog, cards, 0, opts, seededRng(4));
    expect(plan.queue.length).toBeGreaterThan(0);
    expect(plan.introduced).toEqual([]);
  });

  it('shuffle keeps every element', () => {
    const out = shuffle([1, 2, 3, 4, 5], seededRng(9));
    expect([...out].sort()).toEqual([1, 2, 3, 4, 5]);
  });
});
