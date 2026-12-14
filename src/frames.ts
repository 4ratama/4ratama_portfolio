// Section frames (SPEC.md 6.3): instead of only paper sheets, sections are seen through a
// telephoto scope, security cameras or film. Readouts and marks are decoration (aria-hidden)
// and sit in the margins, never on top of the body text.
import { content, type Lang } from './content';
import { el, type Child } from './dom';

const SVG_NS = 'http://www.w3.org/2000/svg';

const pad = (n: number) => String(n).padStart(2, '0');

// Camera timestamp, e.g. "2026.12.13 18:24:05". Ticked by motion/frames.ts.
export function stamp(date: Date): string {
  const day = `${date.getFullYear()}.${pad(date.getMonth() + 1)}.${pad(date.getDate())}`;
  return `${day} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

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
// A standby feed shows "▶ STANDBY" instead of the blinking REC (SPEC.md 5.12).
export function cctvFrame(tag: string, children: Child[], tagName = 'div', className = '', standby = false): HTMLElement {
  const { cctv, nowNext } = content.frames;
  const status = standby
    ? el('span', 'cctv__rec', [`▶ ${nowNext.standby}`])
    : el('span', 'cctv__rec', [el('span', 'cctv__dot'), cctv.rec]);
  const bar = hidden(el('div', 'cctv__bar label', [el('span', '', [tag]), status]));
  // Filled right away, so feeds created later (the work dialog) never show an empty clock.
  const time = hidden(el('span', 'cctv__time label', [stamp(new Date())]));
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

// Skills receipt (SPEC.md 5.9): items with a 5-step level (half steps allowed), and a total line.
export interface SkillGroup {
  name: string;
  items: { name: string; level: number }[];
}

const LEVEL_STEPS = 5;

export function receipt(groups: SkillGroup[], lang: Lang): HTMLElement {
  const { receipt: words } = content.frames;
  let count = 0;
  const blocks = groups.map((group) => {
    const rows = group.items.map((item) => {
      count++;
      // Half steps show as ◧ (SPEC.md 5.9).
      const full = Math.floor(item.level);
      const half = item.level - full >= 0.5 ? 1 : 0;
      const bar = '■'.repeat(full) + '◧'.repeat(half) + '□'.repeat(LEVEL_STEPS - full - half);
      const level = el('span', 'receipt__level', [
        hidden(el('span', '', [bar])),
        // Screen readers get the level as words, not squares.
        el('span', 'visually-hidden', [`${words.level[lang]} ${item.level}`]),
      ]);
      return el('li', 'receipt__row', [el('span', 'receipt__name', [item.name]), level]);
    });
    return el('li', 'receipt__group', [el('p', 'receipt__group-name label', [group.name]), el('ul', 'receipt__rows', rows)]);
  });

  const node = el('div', 'receipt', [
    el('p', 'receipt__head label', [words.head]),
    el('ul', 'receipt__groups', blocks),
    el('p', 'receipt__total label', [el('span', '', [words.total]), el('span', '', [`${count} ${words.items}`])]),
  ]);
  node.dataset.paste = '';
  return node;
}

// Certification as a movie ticket stub (SPEC.md 5.10). The right end is a tear-off strip.
export function ticketStub(name: string, score: string, date: string, serial: number): HTMLElement {
  const no = `No.${String(serial).padStart(3, '0')}`;
  const node = el('li', 'stub', [
    el('div', 'stub__main', [
      hidden(el('p', 'stub__admit label', [content.frames.ticket.admit])),
      el('h3', 'stub__name', [name]),
      el('p', 'stub__score', [score]),
      el('p', 'stub__date label', [date]),
    ]),
    hidden(el('div', 'stub__tear label', [no])),
  ]);
  node.dataset.paste = '';
  return node;
}
