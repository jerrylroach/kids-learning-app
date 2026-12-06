import { SUBJECTS, findItem } from '../content';
import type { MathFact } from '../content/math';
import { mathPrompt } from '../content/math';
import type { WordItem } from '../content/words';
import { applySession, planSession, type Answer, type Profile, type SessionSummary, type Subject } from '../core';
import { critter, flameIcon, starIcon, type Mood } from './art';
import type { Ctx } from './ctx';
import { h } from './dom';

const SESSION_SIZE = 10;

function speak(text: string): boolean {
  if (!('speechSynthesis' in window)) return false;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.rate = 0.85;
  window.speechSynthesis.speak(u);
  return true;
}

const CHEERS = ['Nice one!', 'You got it!', 'Brilliant!', 'Yes!', 'Super!', 'Nailed it!'];

export function practiceView(ctx: Ctx, p: Profile, subject: Subject): HTMLElement {
  const meta = SUBJECTS[subject];
  const plan = planSession(meta.catalog, p.cards, ctx.today, { size: SESSION_SIZE, level: p.levels[subject], maxNew: 4 }, Math.random);
  if (plan.introduced.length) {
    ctx.update((s) => ({
      ...s,
      profiles: s.profiles.map((x) => (x.id === p.id ? { ...x, cards: { ...x.cards, ...Object.fromEntries(plan.introduced.map((c) => [c.id, c])) } } : x)),
    }), { render: false });
  }

  const root = h('main', { class: `screen practice ${subject}` });
  const answers: Answer[] = [];
  let idx = 0;
  let attempts = 0;
  let answered = false;

  const quit = (): void => { window.speechSynthesis.cancel(); ctx.go({ name: 'home' }); };

  const renderQuestion = (): void => {
    const id = plan.queue[idx];
    const item = id ? findItem(id) : undefined;
    if (!item) { finish(); return; }
    attempts = 0;
    answered = false;

    const isMath = subject === 'math';
    const fact = item as MathFact;
    const word = item as WordItem;
    const expected = isMath ? String(fact.answer) : word.word;

    const feedback = h('p', { class: 'feedback', role: 'status', 'aria-live': 'polite' });
    const pipSlot = h('div', { class: 'pip-slot' });
    const setPip = (m: Mood): void => { pipSlot.replaceChildren(critter(p.avatar, m, 84)); };
    setPip('happy');

    const input = h('input', {
      id: 'answer', class: 'answer', type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false',
      'aria-label': isMath ? 'Your answer' : 'Type the word', maxlength: isMath ? 3 : 14,
      inputmode: isMath ? 'none' : 'text', enterkeyhint: 'done',
    });
    const check = h('button', { class: 'btn primary big', type: 'submit' }, 'Check');
    const nextBtn = h('button', { class: 'btn accent big', type: 'button', hidden: true, onclick: () => { idx++; renderQuestion(); } }, idx === plan.queue.length - 1 ? 'Finish' : 'Next');

    const submit = (e: Event): void => {
      e.preventDefault();
      if (answered) { nextBtn.click(); return; }
      const raw = input.value.trim().toLowerCase();
      if (!raw) { input.focus(); return; }
      attempts++;
      if (raw === expected) {
        answered = true;
        if (attempts === 1 || !answers.some((a) => a.cardId === item.id)) answers.push({ cardId: item.id, firstTry: attempts === 1 });
        setPip('cheer');
        feedback.className = 'feedback good';
        feedback.textContent = attempts === 1 ? (CHEERS[idx % CHEERS.length] ?? 'Nice!') : 'That’s it! You’ll see this one again soon.';
        input.readOnly = true;
        check.hidden = true;
        nextBtn.hidden = false;
        nextBtn.focus();
      } else {
        if (attempts === 1) answers.push({ cardId: item.id, firstTry: false });
        setPip('oops');
        feedback.className = 'feedback bad';
        feedback.textContent = attempts === 1 ? 'Not quite. Try once more!' : `The answer is ${expected}. Type it in to keep going.`;
        input.value = '';
        input.focus();
      }
    };

    const pad = isMath
      ? h('div', { class: 'keypad', role: 'group', 'aria-label': 'Number pad' },
        ...['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0'].map((k) => h('button', {
          class: 'key', type: 'button', 'aria-label': k === '⌫' ? 'Delete' : k,
          onclick: () => {
            if (input.readOnly) return;
            input.value = k === '⌫' ? input.value.slice(0, -1) : (input.value + k).slice(0, 3);
            input.focus();
          },
        }, k)),
        h('span', { class: 'key spacer', 'aria-hidden': 'true' }))
      : null;

    const prompt = isMath
      ? h('p', { class: 'prompt', 'aria-label': `${fact.a} ${({ '+': 'plus', '−': 'minus', '×': 'times', '÷': 'divided by' })[fact.op]} ${fact.b}` }, `${mathPrompt(fact)} = ?`)
      : h('div', { class: 'word-prompt' },
        h('button', { class: 'btn accent big hear', type: 'button', onclick: () => { if (!speak(word.word)) feedback.textContent = 'Your device cannot read aloud. Use the sentence clue!'; } }, 'Hear the word'),
        h('p', { class: 'clue' }, word.clue),
        h('p', { class: 'slots', 'aria-hidden': 'true' }, word.word.split('').map(() => '▁').join(' ')),
        h('p', { class: 'hint' }, `${word.word.length} letters`));

    const form = h('form', { class: 'qform', onsubmit: submit }, input, h('div', { class: 'row' }, check, nextBtn));

    root.replaceChildren(
      h('header', { class: 'topbar' },
        h('button', { class: 'btn ghost', type: 'button', onclick: quit }, 'Stop'),
        h('div', { class: 'progress', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': plan.queue.length, 'aria-valuenow': idx, 'aria-label': 'Questions done' },
          h('span', { class: 'progress-fill', style: `width:${(idx / plan.queue.length) * 100}%` })),
        h('span', { class: 'count' }, `${idx + 1}/${plan.queue.length}`)),
      h('h1', { id: 'title', class: 'sr-only', tabindex: -1 }, `${meta.label}, question ${idx + 1} of ${plan.queue.length}`),
      h('section', { class: 'qcard' }, pipSlot, prompt, form, feedback),
      ...(pad ? [pad] : []));
    if (!isMath) speak(word.word);
    input.focus();
  };

  const finish = (): void => {
    const cur = ctx.profile() ?? p;
    const { profile, summary } = applySession(cur, subject, answers, ctx.today, meta.maxLevel);
    ctx.update((s) => ({ ...s, profiles: s.profiles.map((x) => (x.id === profile.id ? profile : x)) }), { render: false });
    root.replaceChildren(summaryView(ctx, profile, subject, summary));
    root.querySelector<HTMLElement>('#title')?.focus();
  };

  if (plan.queue.length === 0) {
    root.append(h('h1', { id: 'title', tabindex: -1 }, 'Nothing to practise'), h('button', { class: 'btn primary big', type: 'button', onclick: quit }, 'Back'));
  } else {
    renderQuestion();
  }
  return root;
}

function summaryView(ctx: Ctx, p: Profile, subject: Subject, s: SessionSummary): HTMLElement {
  const meta = SUBJECTS[subject];
  const pct = Math.round((s.result.firstTry / Math.max(1, s.result.answered)) * 100);
  const levelMsg = s.levelChange === 'up'
    ? `Level up! Now: ${meta.levelNames[s.newLevel - 1] ?? ''}`
    : s.levelChange === 'down'
      ? `Let’s revisit: ${meta.levelNames[s.newLevel - 1] ?? ''}. No rush!`
      : null;
  return h('section', { class: 'summary' },
    h('div', { class: 'summary-pip' }, critter(p.avatar, 'cheer', 140)),
    h('h1', { id: 'title', tabindex: -1 }, pct >= 80 ? 'Fantastic!' : pct >= 50 ? 'Great work!' : 'Good practice!'),
    h('p', { class: 'lede' }, `${s.result.firstTry} of ${s.result.answered} right on the first try.`),
    h('ul', { class: 'stats' },
      h('li', { class: 'stat pop' }, starIcon(32), h('b', {}, `+${s.starsEarned}`), h('span', {}, 'stars')),
      h('li', { class: 'stat' }, flameIcon(32), h('b', {}, p.streak.current), h('span', {}, 'day streak'))),
    levelMsg ? h('p', { class: 'level-msg', role: 'status' }, levelMsg) : null,
    h('div', { class: 'row' },
      h('button', { class: 'btn primary big', type: 'button', onclick: () => { ctx.go({ name: 'practice', subject }); } }, 'Play again'),
      h('button', { class: 'btn ghost big', type: 'button', onclick: () => { ctx.go({ name: 'home' }); } }, 'Home')));
}
