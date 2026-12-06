// Captures README screenshots and PWA icons using the locally installed Chrome.
// Usage: npm run build && npm run screenshots
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import { chromium } from 'playwright-core';

const PORT = 4179;
const URL_ = `http://localhost:${PORT}/`;
mkdirSync('docs/screenshots', { recursive: true });

const server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 2500));

const browser = await chromium.launch({ channel: 'chrome' });

// Synthetic demo data only.
const seed = () => {
  const today = Math.floor(Date.UTC(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()) / 86400000);
  let n = 7;
  const rnd = () => ((n = (n * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  const cards = {};
  const ids = [];
  for (let a = 1; a <= 9; a++) for (let b = a; a + b <= 10; b++) ids.push(`m:${a}+${b}`);
  for (let a = 2; a <= 10; a++) for (let b = Math.max(a, 11 - a); a + b <= 20; b++) ids.push(`m:${a}+${b}`);
  for (const w of ['cat', 'sun', 'dog', 'hat', 'pig', 'red', 'bus', 'map', 'frog', 'ship', 'star', 'plant', 'cake', 'bike', 'kite'])
    ids.push(`w:${w}`);
  ids.forEach((id) => {
    const box = 1 + Math.floor(rnd() * 5);
    cards[id] = { id, box, due: today + (box > 3 ? 3 : 0), reps: box + 1, lapses: rnd() < 0.2 ? 1 + Math.floor(rnd() * 3) : 0 };
  });
  const log = [];
  for (let i = 13; i >= 0; i--) {
    if (rnd() < 0.2) continue;
    const m = 4 + Math.floor(rnd() * 14), w = Math.floor(rnd() * 8);
    log.push({ day: today - i, math: { answered: m, correct: Math.round(m * (0.6 + i * -0.01 + 0.35 * (1 - i / 14))) }, words: { answered: w, correct: Math.round(w * 0.7) } });
  }
  const profile = (id, name, avatar, stars) => ({
    id, name, avatar, cards, levels: { math: 2, words: 2 }, recent: { math: [true, true, false, true], words: [true, false, true] },
    stars, streak: { current: 5, best: 9, lastDay: today }, log,
  });
  localStorage.setItem('kla.v1', JSON.stringify({ version: 1, activeId: 'p1', profiles: [profile('p1', 'Robin', 0, 96), profile('p2', 'Juniper', 2, 31)] }));
};

async function shot(name, { width = 430, height = 860, seeded = true, run }) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, serviceWorkers: 'block' });
  const page = await ctx.newPage();
  if (seeded) await page.addInitScript(seed);
  await page.goto(URL_);
  await run(page);
  await page.waitForTimeout(500);
  await page.screenshot({ path: `docs/screenshots/${name}.png` });
  await ctx.close();
}

await shot('01-welcome', { seeded: false, run: async (p) => { await p.fill('#new-name', 'Robin'); } });
await shot('02-home', { run: async () => {} });
await shot('03-math', { run: async (p) => { await p.getByRole('button', { name: /Number Quest/ }).click(); await p.keyboard.type('12'); } });
await shot('04-words', { run: async (p) => { await p.getByRole('button', { name: /Word Garden/ }).click(); await p.keyboard.type('fro'); } });
await shot('05-parent', { width: 900, height: 1500, run: async (p) => {
  await p.getByRole('button', { name: 'Grown-ups' }).click();
  const label = await p.locator('label[for=gate]').innerText();
  const [a, b] = label.match(/\d+/g).map(Number);
  await p.fill('#gate', String(a * b));
  await p.keyboard.press('Enter');
} });

// Icons
const iconSvg = readFileSync('public/icons/icon.svg', 'utf8');
for (const [file, size, scale] of [['icon-192', 192, 1], ['icon-512', 512, 1], ['icon-maskable-512', 512, 0.66]]) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(`<body style="margin:0;background:#FFC21F;display:grid;place-items:center;height:100vh"><div style="width:${size * scale}px;height:${size * scale}px">${iconSvg.replace('<svg ', '<svg width="100%" height="100%" ')}</div></body>`);
  await page.screenshot({ path: `public/icons/${file}.png` });
  await page.close();
}

await browser.close();
server.kill();
