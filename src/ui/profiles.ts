import { createProfile } from '../core';
import { AVATARS, critter } from './art';
import type { Ctx } from './ctx';
import { h } from './dom';

export function profilesView(ctx: Ctx): HTMLElement {
  const list = ctx.state.profiles.map((p) =>
    h('button', {
      class: 'player-card', type: 'button', 'aria-label': `Play as ${p.name}`,
      onclick: () => {
        ctx.update((s) => ({ ...s, activeId: p.id }), { render: false });
        ctx.go({ name: 'home' });
      },
    }, critter(p.avatar, 'happy', 72), h('span', { class: 'player-name' }, p.name)),
  );

  let chosen = ctx.state.profiles.length % AVATARS.length;
  const input = h('input', {
    id: 'new-name', type: 'text', maxlength: 16, required: true, autocomplete: 'off',
    placeholder: 'A first name or nickname', 'aria-describedby': 'name-help',
  });
  const picker = h('div', { class: 'avatar-picker', role: 'radiogroup', 'aria-label': 'Pick a buddy' });
  const paint = (): void => {
    picker.replaceChildren(...AVATARS.map((a, i) => {
      const b = h('button', {
        type: 'button', role: 'radio', 'aria-checked': i === chosen, 'aria-label': a.name,
        class: 'avatar-opt' + (i === chosen ? ' on' : ''),
        onclick: () => { chosen = i; paint(); },
      }, critter(i, 'happy', 52));
      return b;
    }));
  };
  paint();

  const form = h('form', {
    class: 'panel add-form',
    onsubmit: (e: Event) => {
      e.preventDefault();
      const id = crypto.randomUUID();
      const p = createProfile(id, input.value, chosen);
      ctx.update((s) => ({ ...s, profiles: [...s.profiles, p], activeId: id }), { render: false });
      ctx.go({ name: 'home' });
    },
  },
  h('h2', {}, ctx.state.profiles.length ? 'Add a player' : 'Make your player'),
  h('label', { for: 'new-name' }, 'Name'),
  input,
  h('p', { id: 'name-help', class: 'hint' }, 'Use a nickname if you like. It never leaves this device.'),
  h('span', { class: 'label' }, 'Pick a buddy'),
  picker,
  h('button', { class: 'btn primary big', type: 'submit' }, 'Let’s go!'));

  return h('main', { class: 'screen' },
    h('header', { class: 'hero' },
      h('h1', { id: 'title', tabindex: -1 }, 'Pip’s Practice Park'),
      h('p', { class: 'lede' }, 'Quick math and spelling games that remember what you know.')),
    list.length ? h('section', { 'aria-labelledby': 'who' }, h('h2', { id: 'who' }, 'Who is playing?'), h('div', { class: 'players' }, ...list)) : null,
    form,
    h('p', { class: 'privacy' }, 'Private by design: no accounts, no internet needed, nothing is sent anywhere.'));
}
