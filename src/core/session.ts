import { isDue, newCard } from './leitner';
import { shuffle } from './rng';
import type { Card, DayNumber, Item, Rng } from './types';

export interface SessionOptions {
  size: number;
  /** Highest item level the learner may meet right now. */
  level: number;
  /** Cap on brand-new items per session, so practice stays mostly review. */
  maxNew: number;
}

export const DEFAULT_SESSION: SessionOptions = { size: 10, level: 1, maxNew: 4 };

export interface Plan {
  /** Item ids in asking order. */
  queue: string[];
  /** Cards that did not exist before this plan (callers should persist them). */
  introduced: Card[];
}

/**
 * Build a practice queue: due reviews first (lowest box = most fragile first),
 * topped up with new items from the current level, then with not-yet-due
 * items from the learner's level if the pool is still short.
 */
export function planSession(
  catalog: readonly Item[],
  cards: Readonly<Record<string, Card>>,
  today: DayNumber,
  opts: SessionOptions,
  rng: Rng,
): Plan {
  const eligible = catalog.filter((it) => it.level <= opts.level);

  const due = eligible
    .map((it) => cards[it.id])
    .filter((c): c is Card => c !== undefined && isDue(c, today));
  // Shuffle first so ties within a box come out in varied order, then stable-sort by box.
  const dueIds = shuffle(due, rng)
    .sort((a, b) => a.box - b.box)
    .map((c) => c.id);

  const fresh = eligible.filter((it) => cards[it.id] === undefined);
  // Prefer the lowest levels first, but randomise within a level.
  const byLevel = shuffle(fresh, rng).sort((a, b) => a.level - b.level);

  const queue = dueIds.slice(0, opts.size);
  const newTake = Math.min(opts.maxNew, opts.size - queue.length, byLevel.length);
  queue.push(...byLevel.slice(0, newTake).map((it) => it.id));

  // Top up with not-yet-due cards (soonest first), then any remaining new items,
  // so a session is never needlessly short.
  if (queue.length < opts.size) {
    const inQueue = new Set(queue);
    const rest = eligible
      .map((it) => cards[it.id])
      .filter((c): c is Card => c !== undefined && !inQueue.has(c.id))
      .sort((a, b) => a.due - b.due || a.box - b.box);
    for (const c of rest) {
      if (queue.length >= opts.size) break;
      queue.push(c.id);
    }
    for (const it of byLevel.slice(newTake)) {
      if (queue.length >= opts.size) break;
      queue.push(it.id);
    }
  }

  const introduced = queue.filter((id) => cards[id] === undefined).map((id) => newCard(id, today));
  return { queue: interleave(queue, rng), introduced };
}

/** Light shuffle that keeps the session from being strictly sorted by difficulty. */
function interleave(queue: string[], rng: Rng): string[] {
  const out = [...queue];
  for (let i = 0; i < out.length - 1; i++) {
    if (rng() < 0.35) {
      const a = out[i] as string;
      out[i] = out[i + 1] as string;
      out[i + 1] = a;
    }
  }
  return out;
}
