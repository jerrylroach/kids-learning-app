import type { Item, Subject } from '../core/types';
import { MATH_FACTS, MATH_LEVEL_NAMES, MATH_MAX_LEVEL } from './math';
import { WORDS, WORD_LEVEL_NAMES, WORDS_MAX_LEVEL } from './words';

export { MATH_FACTS, WORDS };

export const SUBJECTS: Record<Subject, { label: string; catalog: readonly Item[]; maxLevel: number; levelNames: readonly string[] }> = {
  math: { label: 'Number Quest', catalog: MATH_FACTS, maxLevel: MATH_MAX_LEVEL, levelNames: MATH_LEVEL_NAMES },
  words: { label: 'Word Garden', catalog: WORDS, maxLevel: WORDS_MAX_LEVEL, levelNames: WORD_LEVEL_NAMES },
};

const byId = new Map<string, Item>([...MATH_FACTS, ...WORDS].map((i) => [i.id, i]));

export function findItem(id: string): Item | undefined {
  return byId.get(id);
}
