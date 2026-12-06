import { describe, expect, it } from 'vitest';
import { MATH_FACTS } from '../src/content/math';
import { WORDS } from '../src/content/words';
import { newCard } from '../src/core/leitner';
import { applySession, createProfile } from '../src/core/profile';
import { STORAGE_KEY, loadState, parseState, saveState, type KeyValueStore } from '../src/core/storage';

function fakeStore(initial?: string): KeyValueStore & { data: Map<string, string> } {
  const data = new Map<string, string>();
  if (initial !== undefined) data.set(STORAGE_KEY, initial);
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
  };
}

describe('applySession', () => {
  const base = () => {
    const p = createProfile('p1', '  Sam  ', 2);
    p.cards['a'] = newCard('a', 0);
    p.cards['b'] = newCard('b', 0);
    return p;
  };

  it('updates cards from first attempts only and awards stars', () => {
    const p = base();
    const { profile, summary } = applySession(
      p, 'math', [{ cardId: 'a', firstTry: true }, { cardId: 'b', firstTry: false }], 3, 6);
    expect(profile.cards['a']?.box).toBe(2);
    expect(profile.cards['b']?.box).toBe(1);
    expect(profile.cards['b']?.lapses).toBe(1);
    expect(summary.starsEarned).toBeGreaterThan(0);
    expect(profile.stars).toBe(summary.starsEarned);
    expect(profile.streak.current).toBe(1);
    expect(profile.log).toHaveLength(1);
    expect(profile.log[0]?.math).toEqual({ answered: 2, correct: 1 });
    expect(p.cards['a']?.box).toBe(1); // input untouched
  });

  it('levels up after a strong run', () => {
    const p = base();
    const answers = Array.from({ length: 10 }, () => ({ cardId: 'a', firstTry: true }));
    const { profile, summary } = applySession(p, 'math', answers, 1, 6);
    expect(summary.levelChange).toBe('up');
    expect(profile.levels.math).toBe(2);
    expect(profile.levels.words).toBe(1);
  });

  it('trims names and merges same-day logs', () => {
    const p = base();
    expect(p.name).toBe('Sam');
    const one = applySession(p, 'math', [{ cardId: 'a', firstTry: true }], 7, 6).profile;
    const two = applySession(one, 'words', [{ cardId: 'b', firstTry: true }], 7, 5).profile;
    expect(two.log).toHaveLength(1);
    expect(two.log[0]).toMatchObject({ math: { answered: 1 }, words: { answered: 1 } });
    expect(two.streak.current).toBe(1);
  });
});

describe('storage', () => {
  it('round-trips state', () => {
    const store = fakeStore();
    const p = createProfile('p1', 'Sam', 0);
    expect(saveState(store, { version: 1, profiles: [p], activeId: 'p1' })).toBe(true);
    const back = loadState(store);
    expect(back.profiles[0]).toEqual(p);
    expect(back.activeId).toBe('p1');
  });

  it('survives corrupt and foreign JSON', () => {
    expect(parseState('{not json').profiles).toEqual([]);
    expect(parseState('[1,2]').profiles).toEqual([]);
    expect(parseState(null).profiles).toEqual([]);
    expect(parseState(JSON.stringify({ profiles: [42, { id: 1 }] })).profiles).toEqual([]);
  });

  it('sanitises out-of-range values', () => {
    const raw = JSON.stringify({
      profiles: [{ id: 'x', name: 'A'.repeat(40), levels: { math: -3, words: 'x' }, stars: -5,
        cards: { c: { box: 99, due: 'z' } } }],
      activeId: 'missing',
    });
    const s = parseState(raw);
    const p = s.profiles[0];
    expect(p?.name).toHaveLength(16);
    expect(p?.levels).toEqual({ math: 1, words: 1 });
    expect(p?.stars).toBe(0);
    expect(p?.cards['c']).toMatchObject({ box: 5, due: 0 });
    expect(s.activeId).toBeNull();
  });

  it('reports failed writes instead of throwing', () => {
    const store: KeyValueStore = { getItem: () => null, setItem: () => { throw new Error('quota'); } };
    expect(saveState(store, { version: 1, profiles: [], activeId: null })).toBe(false);
  });
});

describe('content catalogue', () => {
  it('has unique ids and populated levels', () => {
    for (const list of [MATH_FACTS, WORDS]) {
      expect(new Set(list.map((i) => i.id)).size).toBe(list.length);
      const levels = new Set(list.map((i) => i.level));
      expect([...levels].sort()).toEqual(Array.from(levels, (_, i) => i + 1));
    }
  });
  it('has correct math answers', () => {
    for (const f of MATH_FACTS) {
      const v = { '+': f.a + f.b, '−': f.a - f.b, '×': f.a * f.b, '÷': f.a / f.b }[f.op];
      expect(v).toBe(f.answer);
      expect(Number.isInteger(f.answer) && f.answer >= 0).toBe(true);
    }
  });
  it('word clues contain the blank', () => {
    for (const w of WORDS) expect(w.clue).toContain('___');
  });
});
