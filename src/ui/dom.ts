export type Prop = string | number | boolean | EventListener | null | undefined;
export type Child = Node | string | number | null | false | undefined;

/** Tiny hyperscript helper. Text is always inserted as text nodes, never parsed as HTML. */
export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Record<string, Prop> = {},
  ...kids: Child[]
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === null || v === undefined || v === false) continue;
    if (typeof v === 'function') el.addEventListener(k.replace(/^on/, '').toLowerCase(), v);
    else if (k === 'class') el.className = String(v);
    else el.setAttribute(k, v === true ? '' : String(v));
  }
  append(el, kids);
  return el;
}

export function append(el: Element, kids: readonly Child[]): void {
  for (const kid of kids) {
    if (kid === null || kid === false || kid === undefined) continue;
    el.append(typeof kid === 'number' ? String(kid) : kid);
  }
}

/** Parse trusted, static SVG markup (never user text). */
export function svgFrom(markup: string): SVGElement {
  const t = document.createElement('template');
  t.innerHTML = markup.trim();
  return t.content.firstElementChild as SVGElement;
}

export const prefersReducedMotion = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
