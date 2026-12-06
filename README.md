# Pip's Practice Park

An offline-first, installable PWA that helps elementary-age kids practise **math facts** and **spelling**. Difficulty adapts to each child through a small, pure, well-tested **Leitner-box spaced-repetition engine**. TypeScript + Vite, zero runtime dependencies.

| Welcome | Home | Math | Spelling | Parent view |
|---|---|---|---|---|
| ![Welcome](docs/screenshots/01-welcome.png) | ![Home](docs/screenshots/02-home.png) | ![Math](docs/screenshots/03-math.png) | ![Words](docs/screenshots/04-words.png) | ![Parent](docs/screenshots/05-parent.png) |

All screenshots use synthetic demo data (`npm run screenshots`).

## Privacy and COPPA

This app is designed so there is nothing to collect:

- **No accounts, no network calls, no analytics, no ads, no third-party scripts or fonts.**
- Child profiles (a nickname and a cartoon buddy) and progress live only in the browser's `localStorage` on that device.
- After the first load the service worker serves everything from cache, so the app works with the network off.
- Parents can export a child's data as JSON or delete it from the Grown-ups area.

This is an engineering design choice, not legal advice; check your own obligations before distributing a children's app.

## Quickstart (under 2 minutes)

```bash
npm install
npm run dev          # http://localhost:5173
```

Checks and production build:

```bash
npm run check        # typecheck + lint + tests + build
npm run preview      # serve dist/ (the service worker is active in builds)
```

Requires Node 20+. Open the built app in a browser and use "Install" / "Add to Home Screen" to install it.

## Features

- **Number Quest**: 6 levels, from adding to 10 up to times tables and division.
- **Word Garden**: 5 levels of spelling; hear the word (browser speech synthesis, local) and read a sentence clue.
- **Adaptive difficulty**: levels move up or down based on recent first-try accuracy.
- **Rewards**: stars (first-try answers earn most), day streaks, ranks. Missing a day shows a gentle zero, never a penalty.
- **Multiple profiles** on one device.
- **Parent view** behind a small multiplication gate: 14-day activity chart, Leitner box distribution per subject, trouble items, export, delete.
- **Accessibility**: 56px+ touch targets, full keyboard flow (type, Enter, Tab), visible focus rings, ARIA live feedback, `prefers-reduced-motion` and `prefers-contrast` respected, high-contrast ink-on-paper palette, skip link, charts with text alternatives.

## How it works

```mermaid
flowchart LR
  C[Content catalogue<br/>math facts, words] --> P[planSession]
  S[(Profile cards<br/>box + due day)] --> P
  P -->|queue of items| UI[Practice UI]
  UI -->|first-try results| A[applySession]
  A --> L[review: Leitner box update]
  A --> D[adaptLevel: window of outcomes]
  A --> R[stars + streak]
  L --> S
  D --> S
  R --> S
  S -->|JSON| LS[(localStorage)]
```

Layout: `src/core/` is pure TypeScript with no DOM access and is fully unit-tested; `src/content/` holds the synthetic catalogues; `src/ui/` is a thin DOM layer; `public/sw.js` is the service worker.

### The engine

- Five boxes. A correct answer promotes a card one box and schedules it `[0, 1, 3, 7, 14]` days out (boxes 2 to 5); a miss returns it to box 1, due immediately.
- `planSession` takes due cards first (most fragile box first), adds a few new items from the current level, then falls back to not-yet-due cards so a session is never empty.
- `adaptLevel` looks at the last 12 first-try outcomes: at least 85% moves up a level, 50% or less moves down, and never more than one step. The window resets after a change.
- Randomness is injected (`seededRng`), so tests are deterministic.

## Design decisions

- **Pure core, thin shell.** All learning logic is plain functions over plain data, so it is easy to test and could back a different UI.
- **First attempt only counts.** Retries within a session are practice, not punishment; only the first try updates Leitner state, the adaptive window, and most of the stars.
- **Simple Leitner over SM-2.** Five boxes are easy to explain to a parent and enough for short fact drills.
- **Defensive storage.** Stored JSON is sanitised on load (corrupt or hand-edited data cannot crash the app), and failed writes show a banner instead of silently losing progress.
- **Hand-rolled service worker and SVG charts.** Keeps the dependency list to dev tools only; a tiny Vite plugin injects the built file list into `sw.js` so the first visit is fully cached.
- **No frameworks.** A ~30 line `h()` helper builds DOM with text nodes only (no `innerHTML` for user text), which avoids XSS by construction.
- **Parent gate is a speed bump.** The multiplication question keeps young children out; it is not security, and the README does not pretend otherwise.
- **Distinctive but accessible look.** Chunky outlines, hard shadows and a cast of cartoon buddies, with ink-on-cream contrast throughout.

## Limitations

- Data is per browser; there is no sync or backup other than manual JSON export.
- Speech synthesis voices depend on the device.
- The word list is small (50 words) and intentionally generic.

## License

MIT, see [LICENSE](LICENSE).
