import { SUBJECTS } from '../content';
import { WORDS } from '../content/words';
import { MATH_FACTS, mathPrompt } from '../content/math';
import { boxCounts, visibleStreak, accuracy, type Profile, type Subject } from '../core';
import { activityChart, boxChart } from './charts';
import type { Ctx } from './ctx';
import { h } from './dom';

function trouble(p: Profile): string[] {
  const names = new Map<string, string>([
    ...MATH_FACTS.map((f) => [f.id, mathPrompt(f) + ' = ' + String(f.answer)] as [string, string]),
    ...WORDS.map((w) => [w.id, w.word] as [string, string]),
  ]);
  return Object.values(p.cards)
    .filter((c) => c.lapses > 0)
    .sort((a, b) => b.lapses - a.lapses || a.box - b.box)
    .slice(0, 6)
    .map((c) => `${names.get(c.id) ?? c.id} (missed ${c.lapses}x)`);
}

function download(p: Profile): void {
  const blob = new Blob([JSON.stringify(p, null, 2)], { type: 'application/json' });
  const a = h('a', { href: URL.createObjectURL(blob), download: `${p.name.toLowerCase().replace(/\W+/g, '-')}-progress.json` });
  a.click();
  URL.revokeObjectURL(a.href);
}

/** A small multiplication question: keeps young children out, is not real security. */
function gate(ctx: Ctx, onPass: () => void): HTMLElement {
  const a = 6 + Math.floor(Math.random() * 4);
  const b = 6 + Math.floor(Math.random() * 4);
  const msg = h('p', { class: 'feedback bad', role: 'status', 'aria-live': 'polite' });
  const input = h('input', { id: 'gate', class: 'answer small', type: 'text', inputmode: 'numeric', autocomplete: 'off', 'aria-label': `What is ${a} times ${b}?` });
  return h('main', { class: 'screen' },
    h('h1', { id: 'title', tabindex: -1 }, 'Grown-ups area'),
    h('form', {
      class: 'panel', onsubmit: (e: Event) => {
        e.preventDefault();
        if (Number(input.value) === a * b) onPass();
        else { msg.textContent = 'Not quite. Ask a grown-up to help!'; input.value = ''; input.focus(); }
      },
    },
    h('label', { for: 'gate' }, `To continue, solve ${a} × ${b}`), input, msg,
    h('div', { class: 'row' }, h('button', { class: 'btn primary', type: 'submit' }, 'Open'),
      h('button', { class: 'btn ghost', type: 'button', onclick: () => { ctx.go({ name: 'home' }); } }, 'Back'))));
}

let unlocked = false;

export function parentView(ctx: Ctx, rerender: () => void): HTMLElement {
  if (!unlocked) return gate(ctx, () => { unlocked = true; rerender(); });
  const profiles = ctx.state.profiles;

  const sections = profiles.map((p) => {
    const subjectBlock = (s: Subject): HTMLElement => {
      const meta = SUBJECTS[s];
      const ids = new Set(meta.catalog.map((i) => i.id));
      const cards = Object.values(p.cards).filter((c) => ids.has(c.id));
      return h('div', { class: 'subj-block' },
        h('h4', {}, `${meta.label}: level ${p.levels[s]} (${meta.levelNames[p.levels[s] - 1] ?? ''})`),
        h('p', { class: 'hint' }, `${cards.filter((c) => c.box === 5).length} mastered, ${cards.length} started, ${meta.catalog.length} in total. Recent accuracy ${p.recent[s].length ? `${Math.round(accuracy(p.recent[s]) * 100)}%` : 'n/a'}.`),
        boxChart(boxCounts(cards), meta.label),
        h('p', { class: 'legend' }, 'Box 1 = new or shaky, box 5 = mastered'));
    };
    const tr = trouble(p);
    return h('section', { class: 'panel report', 'aria-labelledby': `r-${p.id}` },
      h('h2', { id: `r-${p.id}` }, p.name),
      h('p', {}, `${p.stars} stars. Streak ${visibleStreak(p.streak, ctx.today)} day(s), best ${p.streak.best}.`),
      h('h3', {}, 'Last 14 days'),
      activityChart(p.log, ctx.today),
      subjectBlock('math'), subjectBlock('words'),
      h('h3', {}, 'Needs more practice'),
      tr.length ? h('ul', { class: 'trouble' }, ...tr.map((t) => h('li', {}, t))) : h('p', { class: 'hint' }, 'Nothing yet. Great!'),
      h('div', { class: 'row' },
        h('button', { class: 'btn ghost', type: 'button', onclick: () => { download(p); } }, 'Export JSON'),
        h('button', { class: 'btn danger', type: 'button', onclick: () => {
          if (window.confirm(`Delete ${p.name} and all progress on this device?`)) {
            ctx.update((s) => ({ ...s, profiles: s.profiles.filter((x) => x.id !== p.id), activeId: s.activeId === p.id ? null : s.activeId }));
          }
        } }, `Delete ${p.name}`)));
  });

  return h('main', { class: 'screen wide' },
    h('header', { class: 'topbar' },
      h('button', { class: 'btn ghost', type: 'button', onclick: () => { unlocked = false; ctx.go({ name: ctx.state.activeId ? 'home' : 'profiles' }); } }, 'Close'),
      h('h1', { id: 'title', tabindex: -1 }, 'Progress')),
    ...(profiles.length ? sections : [h('p', { class: 'lede' }, 'No players yet.')]),
    h('p', { class: 'privacy' }, 'All data lives only in this browser. Clearing site data erases it.'));
}
