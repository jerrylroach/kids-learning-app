export type Subject = 'math' | 'words';

/** Days since the Unix epoch, in the learner's local calendar. */
export type DayNumber = number;

/** One practice item's memory state in a Leitner system. */
export interface Card {
  id: string;
  /** Leitner box, 1 (new / shaky) to BOX_COUNT (mastered). */
  box: number;
  /** First day the card should be asked again. */
  due: DayNumber;
  reps: number;
  lapses: number;
}

/** A practice item as defined by the content catalogue. */
export interface Item {
  id: string;
  subject: Subject;
  /** Difficulty tier, 1 = easiest. */
  level: number;
}

/** Injectable random source returning a float in [0, 1). */
export type Rng = () => number;
