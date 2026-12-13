export type Child = Node | string;

export function el(tag: string, className = '', children: Child[] = []): HTMLElement {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.append(...children);
  return node;
}

const SVG_NS = 'http://www.w3.org/2000/svg';

// Dashed "×" drawn across an empty photo frame until the real image arrives (SPEC.md 6.2.10).
export function dashedCross(): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('class', 'dashed-cross');
  svg.setAttribute('viewBox', '0 0 100 100');
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.setAttribute('aria-hidden', 'true');
  for (const [x1, y1, x2, y2] of [
    [0, 0, 100, 100],
    [100, 0, 0, 100],
  ]) {
    const line = document.createElementNS(SVG_NS, 'line');
    line.setAttribute('x1', String(x1));
    line.setAttribute('y1', String(y1));
    line.setAttribute('x2', String(x2));
    line.setAttribute('y2', String(y2));
    svg.append(line);
  }
  return svg;
}

// Small decorative barcode next to a section label (SPEC.md 6.2.2). Bar widths come from the
// text, so each section gets its own pattern. It carries no data.
export function miniBarcode(seed: string, bars = 22): HTMLElement {
  const node = el('span', 'barcode-mini');
  node.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < bars; i++) {
    const code = seed.charCodeAt(i % seed.length) + i * 7;
    const bar = el('span', 'barcode-mini__bar');
    bar.style.setProperty('--w', String((code % 3) + 1));
    node.append(bar);
  }
  return node;
}
