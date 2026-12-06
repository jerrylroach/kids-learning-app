import { SUBJECTS } from '../content';
import { isMastered, rankFor, visibleStreak, type Profile, type Subject } from '../core';
import { critter, flameIcon, starIcon } from './art';
import type { Ctx } from './ctx';
import { h } from './dom';

function mastery(p: Profile, subject: Subject): { mastered: number; seen: number; total: number } {
  const ids = new Set(SUBJECTS[subject].catalog.map((i) => i.id));
  const cards = Object.values(p.cards).filter((c) => ids.has(c.id));
  return { mastered: cards.filter(isMastered).length, seen: cards.length, total: ids.size };
}

export function homeView(ctx: Ctx, p: Profile): HTMLElement {
  const rank = rankFor(p.stars);
  const streak = visibleStreak(p.streak, ctx.today);
  const toNext = rank.next === null ? null : rank.next - p.stars;

  const card = (subject: Subject, cls: string, blurb: string): HTMLElement => {
    const meta = SUBJECTS[subject];
    const m = mastery(p, subject);
    const lvl = p.levels[subject];
    const pct = Math.round((m.mastered / m.total) * 100);
    return h('button', {
      class: `subject ${cls}`, type: 'button',
      onclick: () => { ctx.go({ name: 'practice', subject }); },
    },
    h('span', { class: 'subject-title' }, meta.label),
    h('span', { class: 'subject-blurb' }, blurb),
    h('span', { class: 'subject-level' }, `Level ${lvl}: ${meta.levelNames[lvl - 1] ?? ''}`),
    h('span', { class: 'meter', role: 'img', 'aria-label': `${m.mastered} of ${m.total} mastered` },
      h('span', { class: 'meter-fill', style: `width:${pct}%` })),
    h('span', { class: 'subject-go' }, 'Play'));
  };


  return h('main', { class: 'screen' },
    h('header', { class: 'topbar' },
      h('button', { class: 'btn ghost', type: 'button', onclick: () => { ctx.update((s) => ({ ...s, activeId: null }), { render: false }); ctx.go({ name: 'profiles' }); } }, 'Switch player'),
      h('button', { class: 'btn ghost', type: 'button', onclick: () => { ctx.go({ name: 'parent' }); } }, 'Grown-ups')),
    h('section', { class: 'welcome' },
      h('div', { class: 'welcome-pip' }, critter(p.avatar, 'cheer', 120)),
      h('div', {},
        h('h1', { id: 'title', tabindex: -1 }, `Hi, ${p.name}!`),
        h('p', { class: 'lede' }, `You are a ${rank.title}.` + (toNext === null ? ' Top rank!' : ` ${toNext} more stars for the next rank.`)))),
    h('ul', { class: 'stats', 'aria-label': 'Your rewards' },
      h('li', { class: 'stat' }, starIcon(28), h('b', {}, p.stars), h('span', {}, 'stars')),
      h('li', { class: 'stat' }, flameIcon(28), h('b', {}, streak), h('span', {}, streak === 1 ? 'day streak' : 'day streak'))),
    h('div', { class: 'subjects' },
      card('math', 'math', 'Number facts that stick.'),
      card('words', 'words', 'Listen, then spell it.')));
}
