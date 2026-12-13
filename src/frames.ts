// Section frames (SPEC.md 6.3): instead of only paper sheets, sections are seen through a
// telephoto scope, security cameras or film. Readouts and marks are decoration (aria-hidden)
// and sit in the margins, never on top of the body text.
import { content } from './content';
import { el, type Child } from './dom';

const SVG_NS = 'http://www.w3.org/2000/svg';

function hidden(node: HTMLElement): HTMLElement {
  node.setAttribute('aria-hidden', 'true');
  return node;
}

// Crosshair ends and ruler ticks, drawn only near the edges of the frame.
function scopeMarks(): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('class', 'scope__marks');
  svg.setAttribute('viewBox', '0 0 100 100');
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.setAttribute('aria-hidden', 'true');
  const lines: [number, number, number, number][] = [
    [50, 0, 50, 5],
    [50, 95, 50, 100],
    [0, 50, 3, 50],
    [97, 50, 100, 50],
  ];
  // Ruler along the top and bottom edges
  for (let x = 30; x <= 70; x += 4) {
    const long = x % 10 === 0 ? 3 : 1.6;
    lines.push([x, 0, x, long], [x, 100 - long, x, 100]);
  }
  for (const [x1, y1, x2, y2] of lines) {
    const line = document.createElementNS(SVG_NS, 'line');
    line.setAttribute('x1', String(x1));
    line.setAttribute('y1', String(y1));
    line.setAttribute('x2', String(x2));
    line.setAttribute('y2', String(y2));
    svg.append(line);
  }
  return svg;
}

// Telephoto scope around the About text.
export function scopeFrame(children: Child[]): HTMLElement {
  const { scope } = content.frames;
  const readouts = scope.readouts.map((text, i) => hidden(el('span', `scope__readout scope__readout--${i + 1} label`, [text])));
  const focus = hidden(el('span', 'scope__focus label', [scope.focus]));
  return el('div', 'frame frame--scope', [
    hidden(el('span', 'scope__vignette')),
    scopeMarks(),
    ...readouts,
    focus,
    el('div', 'frame__body', children),
  ]);
}

// Four corner brackets of a camera viewfinder.
const corners = () => ['tl', 'tr', 'bl', 'br'].map((pos) => hidden(el('span', `cctv__corner cctv__corner--${pos}`)));

// One security camera feed. `tag` is the camera name, e.g. "CAM 01" or "CAM 05 — LIVE".
export function cctvFrame(tag: string, children: Child[], tagName = 'div', className = ''): HTMLElement {
  const { cctv } = content.frames;
  const bar = hidden(
    el('div', 'cctv__bar label', [el('span', '', [tag]), el('span', 'cctv__rec', [el('span', 'cctv__dot'), cctv.rec])]),
  );
  const time = hidden(el('span', 'cctv__time label'));
  return el(tagName, `cctv ${className}`.trim(), [...corners(), bar, time, el('div', 'cctv__body', children)]);
}

export const camName = (n: number) => `${content.frames.cctv.cam} ${String(n).padStart(2, '0')}`;

// Film strip. Vertical by default; `horizontal` turns sideways on wide screens (CSS).
export function filmStrip(frames: HTMLElement[], horizontal = false, tagName = 'div', className = ''): HTMLElement {
  frames.forEach((frame, i) => {
    frame.classList.add('film__frame');
    frame.prepend(hidden(el('span', 'film__no label', [`▶ ${String(i + 1).padStart(2, '0')}A`])));
  });
  const edge = hidden(el('span', 'film__edge label', [content.frames.film.edge]));
  return el(tagName, `film${horizontal ? ' film--horizontal' : ''} ${className}`.trim(), [edge, ...frames]);
}
