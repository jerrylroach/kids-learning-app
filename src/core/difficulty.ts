/** Rolling window of recent outcomes (true = correct) used to adapt the level. */
export const WINDOW = 12;
const MIN_SAMPLES = 8;
export const PROMOTE_AT = 0.85;
export const DEMOTE_AT = 0.5;

export function pushOutcome(recent: readonly boolean[], correct: boolean): boolean[] {
  return [...recent, correct].slice(-WINDOW);
}

export function accuracy(outcomes: readonly boolean[]): number {
  if (outcomes.length === 0) return 0;
  return outcomes.filter(Boolean).length / outcomes.length;
}

export interface LevelUpdate {
  level: number;
  recent: boolean[];
  change: 'up' | 'down' | 'same';
}

/**
 * Decide the next difficulty level. Moves at most one step, and clears the
 * window on a change so the learner is judged on the new level only.
 */
export function adaptLevel(level: number, recent: readonly boolean[], maxLevel: number): LevelUpdate {
  if (recent.length >= MIN_SAMPLES) {
    const acc = accuracy(recent);
    if (acc >= PROMOTE_AT && level < maxLevel) return { level: level + 1, recent: [], change: 'up' };
    if (acc <= DEMOTE_AT && level > 1) return { level: level - 1, recent: [], change: 'down' };
  }
  return { level, recent: [...recent], change: 'same' };
}
