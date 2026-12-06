import { EMPTY_STREAK } from './rewards';
import type { Profile } from './profile';

export const STORAGE_KEY = 'kla.v1';

export interface AppState {
  version: 1;
  profiles: Profile[];
  activeId: string | null;
}

export const EMPTY_STATE: AppState = { version: 1, profiles: [], activeId: null };

/** The slice of the Web Storage API we rely on, so tests can pass a fake. */
export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function num(v: unknown, fallback: number): number {
  return typeof v === 'number' && Number.isFinite(v) ? v : fallback;
}

function level(v: unknown): number {
  return Math.max(1, Math.floor(num(v, 1)));
}

function cleanProfile(raw: unknown): Profile | null {
  if (!isRecord(raw) || typeof raw['id'] !== 'string' || typeof raw['name'] !== 'string') return null;
  const levels = isRecord(raw['levels']) ? raw['levels'] : {};
  const recent = isRecord(raw['recent']) ? raw['recent'] : {};
  const streak = isRecord(raw['streak']) ? raw['streak'] : {};
  const outcomes = (v: unknown): boolean[] => (Array.isArray(v) ? v.filter((x): x is boolean => typeof x === 'boolean') : []);
  const cards: Profile['cards'] = {};
  if (isRecord(raw['cards'])) {
    for (const [id, c] of Object.entries(raw['cards'])) {
      if (!isRecord(c)) continue;
      cards[id] = {
        id,
        box: Math.min(5, Math.max(1, Math.floor(num(c['box'], 1)))),
        due: num(c['due'], 0),
        reps: num(c['reps'], 0),
        lapses: num(c['lapses'], 0),
      };
    }
  }
  const log = Array.isArray(raw['log']) ? raw['log'] : [];
  const counts = (v: unknown): { answered: number; correct: number } =>
    isRecord(v) ? { answered: num(v['answered'], 0), correct: num(v['correct'], 0) } : { answered: 0, correct: 0 };
  return {
    id: raw['id'],
    name: raw['name'].slice(0, 16),
    avatar: Math.max(0, Math.floor(num(raw['avatar'], 0))),
    cards,
    levels: { math: level(levels['math']), words: level(levels['words']) },
    recent: { math: outcomes(recent['math']), words: outcomes(recent['words']) },
    stars: Math.max(0, num(raw['stars'], 0)),
    streak: {
      ...EMPTY_STREAK,
      current: num(streak['current'], 0),
      best: num(streak['best'], 0),
      lastDay: typeof streak['lastDay'] === 'number' ? streak['lastDay'] : null,
    },
    log: log.filter(isRecord).map((d) => ({ day: num(d['day'], 0), math: counts(d['math']), words: counts(d['words']) })),
  };
}

/** Parse stored JSON defensively: corrupt or foreign data yields an empty state, never a crash. */
export function parseState(json: string | null): AppState {
  if (!json) return EMPTY_STATE;
  try {
    const raw: unknown = JSON.parse(json);
    if (!isRecord(raw) || !Array.isArray(raw['profiles'])) return EMPTY_STATE;
    const profiles = raw['profiles'].map(cleanProfile).filter((p): p is Profile => p !== null);
    const active = typeof raw['activeId'] === 'string' && profiles.some((p) => p.id === raw['activeId']) ? raw['activeId'] : null;
    return { version: 1, profiles, activeId: active };
  } catch {
    return EMPTY_STATE;
  }
}

export function loadState(store: KeyValueStore): AppState {
  try {
    return parseState(store.getItem(STORAGE_KEY));
  } catch {
    return EMPTY_STATE;
  }
}

/** Returns false if the browser refused the write (quota, private mode). */
export function saveState(store: KeyValueStore, state: AppState): boolean {
  try {
    store.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
