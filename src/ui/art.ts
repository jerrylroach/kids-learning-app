import { svgFrom } from './dom';

export const AVATARS: readonly { body: string; belly: string; name: string }[] = [
  { body: '#FF7A59', belly: '#FFD9CC', name: 'Fox' },
  { body: '#2BB3A3', belly: '#CFF3EE', name: 'Turtle' },
  { body: '#8E7CF3', belly: '#E3DEFF', name: 'Owl' },
  { body: '#FFB81F', belly: '#FFF0C2', name: 'Chick' },
  { body: '#4E9BF5', belly: '#D5E8FF', name: 'Whale' },
  { body: '#F2689B', belly: '#FFD8E6', name: 'Bunny' },
];

const INK = '#1F2A44';

function ears(i: number, c: string): string {
  switch (i % 6) {
    case 0: return `<path d="M22 30 L30 6 L44 26Z M78 30 L70 6 L56 26Z" fill="${c}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`;
    case 1: return `<ellipse cx="22" cy="40" rx="9" ry="7" fill="${c}" stroke="${INK}" stroke-width="4"/><ellipse cx="78" cy="40" rx="9" ry="7" fill="${c}" stroke="${INK}" stroke-width="4"/>`;
    case 2: return `<path d="M24 34 L20 10 L42 24Z M76 34 L80 10 L58 24Z" fill="${c}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`;
    case 3: return `<path d="M50 6 Q44 -2 38 4 M50 6 Q56 -2 62 4" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    case 4: return `<path d="M50 8 Q50 -2 40 0 M50 8 Q50 -2 60 0" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    default: return `<ellipse cx="34" cy="14" rx="8" ry="20" fill="${c}" stroke="${INK}" stroke-width="4"/><ellipse cx="66" cy="14" rx="8" ry="20" fill="${c}" stroke="${INK}" stroke-width="4"/>`;
  }
}

export type Mood = 'happy' | 'cheer' | 'think' | 'oops';

function mouth(m: Mood): string {
  switch (m) {
    case 'cheer': return `<path d="M38 62 Q50 78 62 62Z" fill="${INK}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
    case 'think': return `<path d="M42 66 Q50 64 58 68" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    case 'oops': return `<path d="M40 70 Q50 60 60 70" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    default: return `<path d="M40 62 Q50 72 60 62" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  }
}

/** A friendly critter. Decorative: callers label the surrounding control. */
export function critter(index: number, mood: Mood = 'happy', size = 64): SVGElement {
  const a = AVATARS[index % AVATARS.length] ?? AVATARS[0];
  const body = a?.body ?? '#FF7A59';
  const belly = a?.belly ?? '#FFD9CC';
  const eyeY = mood === 'think' ? 46 : 48;
  return svgFrom(`<svg viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true" focusable="false">
    ${ears(index, body)}
    <ellipse cx="50" cy="58" rx="36" ry="34" fill="${body}" stroke="${INK}" stroke-width="4"/>
    <ellipse cx="50" cy="68" rx="22" ry="17" fill="${belly}"/>
    <circle cx="37" cy="${eyeY}" r="6" fill="#fff" stroke="${INK}" stroke-width="3"/>
    <circle cx="63" cy="${eyeY}" r="6" fill="#fff" stroke="${INK}" stroke-width="3"/>
    <circle cx="${mood === 'think' ? 39 : 37}" cy="${eyeY}" r="2.6" fill="${INK}"/>
    <circle cx="${mood === 'think' ? 65 : 63}" cy="${eyeY}" r="2.6" fill="${INK}"/>
    ${mouth(mood)}
  </svg>`);
}

export function starIcon(size = 22): SVGElement {
  return svgFrom(`<svg viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true" focusable="false"><path d="M12 2.6l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17l-5.7 3.1 1.2-6.4L2.8 9.3l6.4-.8z" fill="#FFC21F" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/></svg>`);
}

export function flameIcon(size = 22): SVGElement {
  return svgFrom(`<svg viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true" focusable="false"><path d="M12 2.5c1 3.2 5.5 5.6 5.5 10.6A5.5 5.5 0 0 1 12 18.6a5.5 5.5 0 0 1-5.5-5.5c0-2 .9-3.3 2-4.4.2 1.4.9 2.2 1.7 2.5C10 8 10.6 4.9 12 2.5z" fill="#FF6B3D" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 19c-1.6 0-2.8-1.2-2.8-2.8 0-1.4 1.3-2.2 2.8-4 1.5 1.8 2.8 2.6 2.8 4 0 1.6-1.2 2.8-2.8 2.8z" fill="#FFC21F"/></svg>`);
}
