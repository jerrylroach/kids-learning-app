import { BOX_COUNT } from '../core';
import { dayLabel } from './ctx';
import { svgFrom } from './dom';
import type { DayLog } from '../core';

const esc = (s: string): string => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] ?? c);

/** Bars = questions answered per day; dots = first-try accuracy. Last `days` calendar days. */
export function activityChart(log: readonly DayLog[], today: number, days = 14): SVGElement {
  const W = 640, H = 220, L = 34, B = 30, T = 14, R = 10;
  const pw = W - L - R, ph = H - T - B;
  const range = Array.from({ length: days }, (_, i) => today - (days - 1 - i));
  const rows = range.map((d) => {
    const e = log.find((x) => x.day === d);
    const answered = (e?.math.answered ?? 0) + (e?.words.answered ?? 0);
    const correct = (e?.math.correct ?? 0) + (e?.words.correct ?? 0);
    return { d, answered, acc: answered ? correct / answered : null };
  });
  const max = Math.max(10, ...rows.map((r) => r.answered));
  const step = pw / days;
  const bw = Math.min(30, step * 0.62);
  const total = rows.reduce((s, r) => s + r.answered, 0);

  const grid = [0, 0.5, 1].map((f) => {
    const y = T + ph - f * ph;
    return `<line x1="${L}" x2="${W - R}" y1="${y}" y2="${y}" class="grid"/><text x="${L - 6}" y="${y + 4}" text-anchor="end" class="axis">${Math.round(max * f)}</text>`;
  }).join('');
  const bars = rows.map((r, i) => {
    const cx = L + step * i + step / 2;
    const bh = (r.answered / max) * ph;
    const label = i % 2 === (days - 1) % 2 ? `<text x="${cx}" y="${H - 10}" text-anchor="middle" class="axis">${dayLabel(r.d)}</text>` : '';
    const bar = r.answered ? `<rect x="${cx - bw / 2}" y="${T + ph - bh}" width="${bw}" height="${bh}" rx="5" class="bar"><title>${dayLabel(r.d)}: ${r.answered} answered</title></rect>` : `<rect x="${cx - bw / 2}" y="${T + ph - 3}" width="${bw}" height="3" rx="1.5" class="bar-empty"/>`;
    const dot = r.acc === null ? '' : `<circle cx="${cx}" cy="${T + ph - r.acc * ph}" r="5.5" class="dot"><title>${Math.round(r.acc * 100)}% first try</title></circle>`;
    return bar + label + dot;
  }).join('');
  return svgFrom(`<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="${esc(`Questions answered in the last ${days} days: ${total} total. Bars show how many each day; dots show the percent right on the first try.`)}">${grid}${bars}</svg>`);
}

/** Stacked horizontal bar of how many cards sit in each Leitner box. */
export function boxChart(counts: readonly number[], label: string): SVGElement {
  const W = 640, H = 46;
  const total = counts.reduce((a, b) => a + b, 0);
  let x = 0;
  const segs = counts.map((n, i) => {
    const w = total ? (n / total) * W : 0;
    const s = w > 0 ? `<rect x="${x}" y="0" width="${Math.max(0, w - 3)}" height="${H}" rx="8" class="box b${i + 1}"><title>Box ${i + 1}: ${n}</title></rect>${w > 26 ? `<text x="${x + (w - 3) / 2}" y="${H / 2 + 5}" text-anchor="middle" class="box-n">${n}</text>` : ''}` : '';
    x += w;
    return s;
  }).join('');
  const summary = counts.map((n, i) => `box ${i + 1}: ${n}`).join(', ');
  const empty = total === 0 ? `<rect width="${W}" height="${H}" rx="8" class="box-empty"/><text x="${W / 2}" y="${H / 2 + 5}" text-anchor="middle" class="axis">Nothing practised yet</text>` : '';
  return svgFrom(`<svg viewBox="0 0 ${W} ${H}" class="chart boxes" role="img" aria-label="${esc(`${label} cards by box (1 new, ${BOX_COUNT} mastered). ${summary}`)}">${segs}${empty}</svg>`);
}
