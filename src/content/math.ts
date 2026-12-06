import type { Item } from '../core/types';

export interface MathFact extends Item {
  subject: 'math';
  a: number;
  op: '+' | '−' | '×' | '÷';
  b: number;
  answer: number;
}

export const MATH_LEVEL_NAMES = [
  'Adding to 10',
  'Adding to 20',
  'Taking away',
  'Times 2, 5 and 10',
  'Times tables to 9',
  'Times to 12 and sharing',
] as const;

function build(): MathFact[] {
  const out: MathFact[] = [];
  const add = (a: number, op: MathFact['op'], b: number, answer: number, level: number): void => {
    const id = `m:${a}${op}${b}`;
    out.push({ id, subject: 'math', level, a, op, b, answer });
  };
  // Level 1: a + b <= 10 (commutative pairs listed once)
  for (let a = 1; a <= 9; a++) for (let b = a; a + b <= 10; b++) add(a, '+', b, a + b, 1);
  // Level 2: sums 11..20
  for (let a = 2; a <= 10; a++) for (let b = Math.max(a, 11 - a); a + b <= 20; b++) add(a, '+', b, a + b, 2);
  // Level 3: subtraction within 20
  for (let a = 5; a <= 20; a++) for (let b = 1; b < a && b <= 9; b++) if (a - b >= 1) add(a, '−', b, a - b, 3);
  // Level 4: x2, x5, x10
  for (const a of [2, 5, 10]) for (let b = 1; b <= 10; b++) add(a, '×', b, a * b, 4);
  // Level 5: remaining tables up to 9x9
  for (let a = 3; a <= 9; a++) for (let b = a; b <= 9; b++) if (![5].includes(a)) add(a, '×', b, a * b, 5);
  // Level 6: 10-12 times tables and division facts
  for (let a = 3; a <= 12; a++) for (const b of [11, 12]) add(a, '×', b, a * b, 6);
  for (let b = 2; b <= 9; b++) for (let q = 2; q <= 9; q++) add(b * q, '÷', b, q, 6);
  return dedupe(out);
}

function dedupe(items: MathFact[]): MathFact[] {
  const seen = new Set<string>();
  return items.filter((i) => (seen.has(i.id) ? false : (seen.add(i.id), true)));
}

export const MATH_FACTS: readonly MathFact[] = build();
export const MATH_MAX_LEVEL = MATH_LEVEL_NAMES.length;

export function mathPrompt(f: MathFact): string {
  return `${f.a} ${f.op} ${f.b}`;
}
