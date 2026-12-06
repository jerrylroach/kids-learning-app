import './style.css';
import { loadState, saveState, type AppState, type Profile } from './core';
import { localDay, type Ctx, type View } from './ui/ctx';
import { homeView } from './ui/home';
import { parentView } from './ui/parent';
import { practiceView } from './ui/practice';
import { profilesView } from './ui/profiles';

const mount = document.getElementById('app');
if (!mount) throw new Error('Missing #app');

let storageOk = true;
const ctx: Ctx = {
  state: loadState(window.localStorage),
  today: localDay(),
  profile(): Profile | undefined {
    return this.state.profiles.find((p) => p.id === this.state.activeId);
  },
  update(fn, opts) {
    this.state = fn(this.state);
    storageOk = saveState(window.localStorage, this.state);
    if (opts?.render !== false) render();
  },
  go(v) {
    view = v;
    render();
  },
};

let view: View = ctx.state.activeId ? { name: 'home' } : { name: 'profiles' };

function render(): void {
  ctx.today = localDay();
  const p = ctx.profile();
  let el: HTMLElement;
  if (view.name === 'parent') el = parentView(ctx, render);
  else if (!p) { view = { name: 'profiles' }; el = profilesView(ctx); }
  else if (view.name === 'practice') el = practiceView(ctx, p, view.subject);
  else if (view.name === 'profiles') el = profilesView(ctx);
  else el = homeView(ctx, p);
  document.body.dataset['view'] = view.name;
  const banner = storageOk ? null : (() => {
    const b = document.createElement('p');
    b.className = 'banner';
    b.setAttribute('role', 'alert');
    b.textContent = 'Progress cannot be saved in this browser (private mode or storage full).';
    return b;
  })();
  mount?.replaceChildren(...(banner ? [banner, el] : [el]));
  if (view.name === 'practice') document.getElementById('answer')?.focus({ preventScroll: true });
  else document.getElementById('title')?.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

render();

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => undefined);
  });
}

export type { AppState };
