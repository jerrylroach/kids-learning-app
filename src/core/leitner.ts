import type { Card, DayNumber } from './types';

export const BOX_COUNT = 5;

/** Days to wait after a correct answer, indexed by the box the card lands in (1-based). */
export const BOX_INTERVAL_DAYS: readonly number[] = [0, 0, 1, 3, 7, 14];

export function newCard(id: string, today: DayNumber): Card {
  return { id, box: 1, due: today, reps: 0, lapses: 0 };
}

/**
 * Apply one review. Correct answers promote the card one box and push its due
 * date out; a miss sends it back to box 1 and makes it due immediately.
 * Pure: returns a new card and never mutates its input.
 */
export function review(card: Card, correct: boolean, today: DayNumber): Card {
  if (correct) {
    const box = Math.min(BOX_COUNT, card.box + 1);
    return {
      ...card,
      box,
      due: today + (BOX_INTERVAL_DAYS[box] ?? 0),
      reps: card.reps + 1,
    };
  }
  return { ...card, box: 1, due: today, reps: card.reps + 1, lapses: card.lapses + 1 };
}

export function isDue(card: Card, today: DayNumber): boolean {
  return card.due <= today;
}

export function isMastered(card: Card): boolean {
  return card.box >= BOX_COUNT;
}

/** How many cards sit in each box, index 0 = box 1. */
export function boxCounts(cards: readonly Card[]): number[] {
  const counts = Array.from({ length: BOX_COUNT }, () => 0);
  for (const c of cards) {
    const i = Math.min(BOX_COUNT, Math.max(1, c.box)) - 1;
    counts[i] = (counts[i] ?? 0) + 1;
  }
  return counts;
}
