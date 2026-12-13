// Full-screen viewfinder (SPEC.md 6.3.1): the screen edges look like a scope, a security camera
// or film, depending on the section on screen. Edge decoration only: it ignores the pointer and is
// hidden from screen readers. The camera timestamp reuses `.cctv__time` (motion/frames.ts).
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { content, type SectionId } from '../content';
import { el } from '../dom';
import { camName } from '../frames';

gsap.registerPlugin(ScrollTrigger);

type Mode = 'none' | 'scope' | 'cctv' | 'film';

const modeBySection: Record<SectionId, Mode> = {
  about: 'scope',
  strengths: 'cctv',
  // Receipts and tickets are paper in hand, so no viewfinder (SPEC.md 6.3.1).
  skills: 'none',
  certifications: 'none',
  history: 'film',
  works: 'film',
  making: 'film',
  now: 'cctv',
  contact: 'cctv',
};

// Camera number shown on the screen-wide feed, per section.
const camBySection: Partial<Record<SectionId, number>> = { strengths: 2, now: 4, contact: 5 };

const SVG_NS = 'http://www.w3.org/2000/svg';

// Crosshair ends at the left, right and bottom edges, and a ruler at the bottom center.
function edgeMarks(): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('class', 'vf__marks');
  svg.setAttribute('viewBox', '0 0 100 100');
  svg.setAttribute('preserveAspectRatio', 'none');
  const lines: [number, number, number, number][] = [
    [0, 50, 2.5, 50],
    [97.5, 50, 100, 50],
    [50, 96, 50, 100],
  ];
  for (let x = 38; x <= 62; x += 3) {
    const long = x === 50 ? 0 : x % 6 === 2 ? 1.6 : 0.9;
    if (long) lines.push([x, 100 - long, x, 100]);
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

function createViewfinder(): { root: HTMLElement; camTag: HTMLElement } {
  const { scope, cctv } = content.frames;

  const scopeLayer = el('div', 'vf vf--scope', [
    el('span', 'vf__vignette'),
    edgeMarks(),
    el('span', 'vf__tag label', [`${scope.readouts[1]} ● ${scope.focus}`]),
    el('span', 'vf__corner-text vf__corner-text--bl label', [scope.readouts[0]]),
    el('span', 'vf__corner-text vf__corner-text--br label', [scope.readouts[2]]),
  ]);

  const camTag = el('span', '', [camName(2)]);
  const cctvLayer = el('div', 'vf vf--cctv', [
    el('span', 'vf__scanlines'),
    ...['tl', 'tr', 'bl', 'br'].map((pos) => el('span', `vf__bracket vf__bracket--${pos}`)),
    el('span', 'vf__tag label', [el('span', 'cctv__dot'), ` ${cctv.rec}  `, camTag]),
    el('span', 'vf__corner-text vf__corner-text--br cctv__time label'),
  ]);

  const filmLayer = el('div', 'vf vf--film', [el('span', 'vf__holes vf__holes--left'), el('span', 'vf__holes vf__holes--right')]);

  const root = el('div', 'viewfinder', [scopeLayer, cctvLayer, filmLayer]);
  root.dataset.mode = 'none';
  root.setAttribute('aria-hidden', 'true');
  return { root, camTag };
}

// Must run before initFrames(), which starts the `.cctv__time` clocks.
export function initViewfinder(order: SectionId[]): void {
  const { root, camTag } = createViewfinder();
  document.body.append(root);

  const setMode = (id: SectionId | null) => {
    root.dataset.mode = id ? modeBySection[id] : 'none';
    const cam = id ? camBySection[id] : undefined;
    if (cam) camTag.textContent = camName(cam);
  };

  order.forEach((id) => {
    const section = document.getElementById(id);
    if (!section) return;
    ScrollTrigger.create({
      trigger: section,
      start: 'top center',
      end: 'bottom center',
      onToggle: ({ isActive }) => {
        if (isActive) setMode(id);
        else if (root.dataset.mode === modeBySection[id]) {
          // Leaving upward from the first section returns to the hero: no viewfinder.
          if (id === order[0] && window.scrollY < section.offsetTop) setMode(null);
        }
      },
    });
  });
}
