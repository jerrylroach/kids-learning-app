import { adaptLevel, pushOutcome } from './difficulty';
import { review } from './leitner';
import { EMPTY_STREAK, bumpStreak, starsFor, type SessionResult, type Streak } from './rewards';
import type { Card, DayNumber, Subject } from './types';

export interface DayLog {
  day: DayNumber;
  math: { answered: number; correct: number };
  words: { answered: number; correct: number };
}

export interface Profile {
  id: string;
  name: string;
  /** Index into the avatar palette. */
  avatar: number;
  cards: Record<string, Card>;
  levels: Record<Subject, number>;
  recent: Record<Subject, boolean[]>;
  stars: number;
  streak: Streak;
  log: DayLog[];
}

export function createProfile(id: string, name: string, avatar: number): Profile {
  return {
    id,
    name: name.trim().slice(0, 16) || 'Learner',
    avatar,
    cards: {},
    levels: { math: 1, words: 1 },
    recent: { math: [], words: [] },
    stars: 0,
    streak: EMPTY_STREAK,
    log: [],
  };
}

export interface Answer {
  cardId: string;
  /** Was the very first attempt on this item correct? */
  firstTry: boolean;
}

export interface SessionSummary {
  result: SessionResult;
  starsEarned: number;
  levelChange: 'up' | 'down' | 'same';
  newLevel: number;
}

/**
 * Fold a finished session into a profile. Only the first attempt on each item
 * touches the Leitner state and the adaptive window, so retries are practice,
 * not punishment. Returns a new profile; the input is not mutated.
 */
export function applySession(
  p: Profile,
  subject: Subject,
  answers: readonly Answer[],
  today: DayNumber,
  maxLevel: number,
): { profile: Profile; summary: SessionSummary } {
  const cards = { ...p.cards };
  let recent = p.recent[subject];
  for (const a of answers) {
    const card = cards[a.cardId];
    if (card) cards[a.cardId] = review(card, a.firstTry, today);
    recent = pushOutcome(recent, a.firstTry);
  }
  const adapted = adaptLevel(p.levels[subject], recent, maxLevel);

  const firstTry = answers.filter((a) => a.firstTry).length;
  // Every item is eventually answered correctly in a session, so correct === answered.
  const result: SessionResult = { answered: answers.length, correct: answers.length, firstTry };
  const starsEarned = starsFor(result);

  const log = [...p.log];
  let entry = log.find((d) => d.day === today);
  if (!entry) {
    entry = { day: today, math: { answered: 0, correct: 0 }, words: { answered: 0, correct: 0 } };
    log.push(entry);
  } else {
    entry = { ...entry, math: { ...entry.math }, words: { ...entry.words } };
    log[log.findIndex((d) => d.day === today)] = entry;
  }
  entry[subject].answered += answers.length;
  entry[subject].correct += firstTry;

  const profile: Profile = {
    ...p,
    cards,
    levels: { ...p.levels, [subject]: adapted.level },
    recent: { ...p.recent, [subject]: adapted.recent },
    stars: p.stars + starsEarned,
    streak: answers.length > 0 ? bumpStreak(p.streak, today) : p.streak,
    log: log.sort((x, y) => x.day - y.day).slice(-120),
  };
  return { profile, summary: { result, starsEarned, levelChange: adapted.change, newLevel: adapted.level } };
}
