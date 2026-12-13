// Hero collage (SPEC.md 5.2.1): one 1440 x 900 picture of travel cut-outs laid over the hero.
// It is scaled to cover its box. The pieces fall away on scroll (src/scroll/collageDrop.ts).
import { content, type Lang, type SectionId } from '../content';
import { el } from '../dom';

type MarkColor = 'ink' | 'pink';

// Things drawn over a piece to hide text, logos or a number plate. x / y / w / h are % of the piece.
export type CollageMark =
  | { kind: 'scribble'; x: number; y: number; w: number; h: number; color: MarkColor; weight: number; lines: number; rot?: number }
  | { kind: 'mask'; x: number; y: number; rot: number; color?: MarkColor; size?: number }
  | { kind: 'note'; x: number; y: number; w: number; h: number; rot: number; mask?: boolean };

export type HeroCollageItem =
  | {
      type: 'piece';
      file: string;
      x: number;
      y: number;
      w: number;
      rot?: number;
      flip?: boolean;
      // vivid: brighter and more saturated. warm: lifts a dark, back-lit photo.
      tone?: 'vivid' | 'warm';
      // The suitcase leans back, as if seen from below.
      lowAngle?: boolean;
      marks?: CollageMark[];
      // Section the piece lands in after it falls out of the hero (SPEC.md 5.2.1).
      // top: % down the section. right: % in from the right edge. size: width in px on PC.
      goto: { section: SectionId; top: number; right: number; size: number; rot: number };
    }
  | { type: 'circle'; x: number; y: number; size: number; color: 'pink' | 'lime' }
  | { type: 'mask'; x: number; y: number; rot: number }
  | { type: 'label'; x: number; y: number; rot: number }
  | { type: 'plane'; x: number; y: number; size: number; rot: number }
  | { type: 'flight' }
  | { type: 'ground' }
  | { type: 'stream' };

export interface HeroCollage {
  root: HTMLElement;
  // Everything that falls, back to front.
  pieces: HTMLElement[];
  // Colour fields that fade out once the pieces are gone.
  backdrop: HTMLElement[];
  images: HTMLImageElement[];
  // Where the board sits on screen, for working out where falling pieces land.
  view(): CollageView;
}

export interface CollageView {
  scale: number;
  // Screen edges in board px.
  left: number;
  right: number;
  bottom: number;
}

const SVG_NS = 'http://www.w3.org/2000/svg';
const assetUrl = (file: string) => `${import.meta.env.BASE_URL}assets/collage/${file}`;

function svg(viewBox: string, className: string, markup: string): SVGSVGElement {
  const node = document.createElementNS(SVG_NS, 'svg');
  node.setAttribute('viewBox', viewBox);
  node.setAttribute('class', className);
  node.setAttribute('aria-hidden', 'true');
  node.innerHTML = markup;
  return node;
}

// Deterministic "random" so the scribbles look the same on every visit.
function seeded(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 1103515245 + 12345) % 2147483648;
    return state / 2147483648;
  };
}

// Pen strokes going back and forth across the box, like crossing out by hand.
function scribblePath(lines: number, seed: number): string {
  const rand = seeded(seed);
  const points: string[] = [];
  for (let i = 0; i < lines; i++) {
    const y = 8 + i * (84 / Math.max(1, lines - 1)) + (rand() * 6 - 3);
    points.push(`${(2 + rand() * 6 - 2).toFixed(1)},${y.toFixed(1)} ${(98 - rand() * 6 + 2).toFixed(1)},${(y + 4 + rand() * 5).toFixed(1)}`);
  }
  return `M${points.join(' L')}`;
}

function place(node: HTMLElement | SVGElement, x: number, y: number, rot = 0): void {
  node.style.left = `${x}px`;
  node.style.top = `${y}px`;
  if (rot) node.style.rotate = `${rot}deg`;
}

function maskChip(className = ''): HTMLElement {
  return el('span', `collage-mask ${className}`.trim(), [content.heroCollage.mask]);
}

function renderMark(mark: CollageMark, seed: number): HTMLElement | SVGSVGElement {
  if (mark.kind === 'scribble') {
    const node = svg('0 0 100 100', `collage-scribble collage-scribble--${mark.color}`, `<path d="${scribblePath(mark.lines, seed)}"/>`);
    node.setAttribute('preserveAspectRatio', 'none');
    Object.assign(node.style, { left: `${mark.x}%`, top: `${mark.y}%`, width: `${mark.w}%`, height: `${mark.h}%` });
    node.style.setProperty('--weight', `${mark.weight}px`);
    if (mark.rot) node.style.rotate = `${mark.rot}deg`;
    return node;
  }
  if (mark.kind === 'mask') {
    const node = maskChip(mark.color === 'pink' ? 'collage-mask--pink' : '');
    Object.assign(node.style, { left: `${mark.x}%`, top: `${mark.y}%`, rotate: `${mark.rot}deg` });
    if (mark.size) node.style.fontSize = `${mark.size}px`;
    return node;
  }
  // Sticky note with a strip of tape. It says the city, or ×××× when it only hides something.
  const node = el('span', 'collage-note', [el('span', 'collage-note__tape'), mark.mask ? content.heroCollage.mask : content.heroCollage.note]);
  Object.assign(node.style, { left: `${mark.x}%`, top: `${mark.y}%`, width: `${mark.w}%`, height: `${mark.h}%`, rotate: `${mark.rot}deg` });
  return node;
}

const flightPath = 'M1440 470 C1200 420 980 140 640 150 S330 120 250 130';

// Manga-style speed lines from the Merlion's mouth, with confetti.
function streamMarkup(): string {
  const lines = [
    [-22, 2.5, '60 10 4 10'],
    [-8, 3.5, ''],
    [6, 2, '30 8'],
    [20, 3, '90 12 6 12'],
    [34, 2, ''],
  ] as const;
  const paths = lines
    .map(([o, w, dash]) => `<path d="M1275 529 C1230 ${440 + o} 1070 ${410 + o} 960 ${450 + o} S860 ${520 + o} 850 ${560 + o}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`)
    .join('');
  const dots = [[1210, 470, 5], [1120, 455, 4], [1015, 470, 6], [930, 500, 4]]
    .map(([cx, cy, r]) => `<circle cx="${cx}" cy="${cy}" r="${r}"/>`)
    .join('');
  const chips = '<rect x="1180" y="420" width="16" height="10" transform="rotate(20 1188 425)"/><rect x="975" y="505" width="14" height="9" transform="rotate(-25 982 509)"/>';
  return `<g class="collage-stream__lines">${paths}</g><g class="collage-stream__dots">${dots}</g><g class="collage-stream__chips">${chips}</g>`;
}

// Small paper plane, drawn rather than photographed.
const planeMarkup =
  '<g class="collage-plane__paper"><path class="collage-plane__body" d="M-52 0 Q-48 -7 -38 -7 L40 -6 Q54 -5 56 0 Q54 5 40 6 L-38 7 Q-48 7 -52 0 Z"/>' +
  '<path class="collage-plane__wing" d="M-4 -6 L20 -50 L30 -50 L18 -6 Z"/><path class="collage-plane__wing" d="M-4 6 L20 50 L30 50 L18 6 Z"/>' +
  '<path class="collage-plane__tail" d="M34 -5 L46 -24 L53 -24 L48 -4 Z"/><path class="collage-plane__tail" d="M34 5 L46 24 L53 24 L48 4 Z"/></g>' +
  '<path class="collage-plane__windows" d="M-30 -2 H28 M-30 2 H28"/>' +
  '<path class="collage-plane__outline" d="M-52 0 Q-48 -7 -38 -7 L40 -6 Q54 -5 56 0 Q54 5 40 6 L-38 7 Q-48 7 -52 0 Z"/>';


type PieceItem = Extract<HeroCollageItem, { type: 'piece' }>;

// A piece that only lives in a section, never on the hero board (SPEC.md 5.2.1).
export type TravelItem = Pick<PieceItem, 'file' | 'goto'> & Partial<Pick<PieceItem, 'marks' | 'tone' | 'flip'>>;

type PieceLook = Pick<PieceItem, 'file'> & Partial<Pick<PieceItem, 'flip' | 'lowAngle' | 'tone' | 'marks'>>;

// One cut-out with its marks. Used on the hero board and again where it lands in a section.
function buildPiece(item: PieceLook, index: number, className = 'collage-piece'): { node: HTMLElement; img: HTMLImageElement } {
  const node = el('div', className);
  if (item.flip) node.classList.add('collage-piece--flip');
  if (item.lowAngle) node.classList.add('collage-piece--low-angle');
  const img = document.createElement('img');
  img.className = `collage-piece__img${item.tone ? ` collage-piece__img--${item.tone}` : ''}`;
  img.src = assetUrl(item.file);
  img.alt = '';
  img.decoding = 'async';
  img.draggable = false;
  node.append(img);
  item.marks?.forEach((mark, i) => node.append(renderMark(mark, index * 31 + i + 7)));
  return { node, img };
}

// The pieces that land in one section, as an aria-hidden layer behind its content.
export function renderSectionPieces(section: SectionId): HTMLElement | null {
  const fromHero = (content.heroCollage.items as HeroCollageItem[])
    .map((item, index) => ({ item, index }))
    .filter((entry): entry is { item: PieceItem; index: number } => entry.item.type === 'piece' && entry.item.goto.section === section);
  const extras = (content.travelExtras as TravelItem[])
    .map((item, i) => ({ item, index: 1000 + i }))
    .filter(({ item }) => item.goto.section === section);
  const items: { item: TravelItem; index: number }[] = [...fromHero, ...extras];
  if (items.length === 0) return null;

  const layer = el('div', 'travel');
  layer.setAttribute('aria-hidden', 'true');
  items.forEach(({ item, index }) => {
    const { node, img } = buildPiece(item, index, 'collage-piece travel__piece');
    img.loading = 'lazy';
    const { top, right, size, rot } = item.goto;
    node.style.setProperty('--top', `${top}%`);
    node.style.setProperty('--right', `${right}%`);
    node.style.setProperty('--size', `${size}px`);
    node.style.rotate = `${rot}deg`;
    node.dataset.rot = String(rot);
    node.dataset.right = String(right);
    layer.append(node);
  });
  return layer;
}

// Ground height below the board needed to show the self-introduction plate, in px.
const INTRO_MIN_SPACE = 180;

export function renderHeroCollage(lang: Lang): HeroCollage {
  const { width, height, items, label } = content.heroCollage;
  const board = el('div', 'hero-collage__board');
  board.style.width = `${width}px`;
  board.style.height = `${height}px`;

  const pieces: HTMLElement[] = [];
  const backdrop: HTMLElement[] = [];
  const images: HTMLImageElement[] = [];

  (items as HeroCollageItem[]).forEach((item, index) => {
    let node: HTMLElement;
    switch (item.type) {
      case 'circle':
        node = el('div', `collage-circle collage-circle--${item.color}`);
        place(node, item.x, item.y);
        node.style.width = node.style.height = `${item.size}px`;
        backdrop.push(node);
        break;
      case 'ground':
        node = el('div', 'collage-ground', [el('div', 'collage-ground__line'), el('div', 'collage-ground__fill')]);
        backdrop.push(node);
        break;
      case 'flight':
        node = el('div', 'collage-svg');
        node.append(svg(`0 0 ${width} ${height}`, 'collage-flight', `<path d="${flightPath}"/>`));
        backdrop.push(node);
        break;
      case 'stream':
        node = el('div', 'collage-svg');
        node.append(svg(`0 0 ${width} ${height}`, 'collage-stream', streamMarkup()));
        // Lines span the whole board, so they fade with the backdrop instead of falling.
        backdrop.push(node);
        break;
      case 'mask':
        node = maskChip('collage-mask--pink collage-mask--loose');
        place(node, item.x, item.y, item.rot);
        pieces.push(node);
        break;
      case 'label':
        node = el('div', 'collage-label', [label]);
        place(node, item.x, item.y, item.rot);
        pieces.push(node);
        break;
      case 'plane': {
        node = el('div', 'collage-plane');
        place(node, item.x, item.y, item.rot);
        node.style.width = node.style.height = `${item.size}px`;
        node.append(svg('-60 -60 120 120', 'collage-plane__svg', planeMarkup));
        pieces.push(node);
        break;
      }
      case 'piece': {
        const built = buildPiece(item, index);
        node = built.node;
        place(node, item.x, item.y, item.rot);
        node.style.width = `${item.w}px`;
        images.push(built.img);
        pieces.push(node);
        break;
      }
    }
    board.append(node);
  });

  // The paper is its own layer so it can fade and leave the pile of pieces on the diorama.
  const paper = el('div', 'hero-collage__paper');
  // Self-introduction plate on the ground, shown only when the ground is tall (phones).
  const intro = el('div', 'hero-collage__intro', [
    el('p', 'hero-collage__intro-label', [content.heroCollage.intro.label]),
    el('p', 'hero-collage__intro-name', [content.meta.name]),
    el('p', 'hero-collage__intro-line', [content.sections.about.catch[lang]]),
    el('p', 'hero-collage__intro-scroll', [content.heroCollage.intro.scroll]),
  ]);
  const root = el('div', 'hero-collage', [paper, board, intro]);
  root.setAttribute('aria-hidden', 'true');
  backdrop.unshift(paper);
  backdrop.push(intro);

  // Fit the whole board below the fixed header and centre it sideways. Leftover height goes
  // mostly below, as more ground, so phones get no big gap at the top (SPEC.md 5.2.1).
  let scale = 1;
  let offsetX = 0;
  let offsetY = 0;
  const fit = () => {
    const { clientWidth: w, clientHeight: h } = root;
    if (w === 0 || h === 0) return;
    const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-height')) || 0;
    const room = Math.max(1, h - header);
    scale = Math.min(w / width, room / height);
    offsetX = (w - width * scale) / 2;
    offsetY = header + (room - height * scale) * 0.15;
    board.style.transform = `translate(${offsetX}px, ${offsetY}px) scale(${scale})`;
    // The ground line is at y = 790 on the board.
    const groundTop = offsetY + 790 * scale;
    const below = h - groundTop;
    intro.hidden = below < INTRO_MIN_SPACE;
    intro.style.top = `${groundTop}px`;
  };
  new ResizeObserver(fit).observe(root);

  const view = (): CollageView => ({
    scale,
    left: -offsetX / scale,
    right: (root.clientWidth - offsetX) / scale,
    bottom: (root.clientHeight - offsetY) / scale,
  });

  return { root, pieces, backdrop, images, view };
}

// Resolves when the image has loaded or failed, so the loader can count it either way.
export function imageReady(img: HTMLImageElement): Promise<void> {
  if (img.complete && img.naturalWidth > 0) return Promise.resolve();
  return new Promise((resolve, reject) => {
    img.addEventListener('load', () => resolve(), { once: true });
    img.addEventListener('error', () => reject(new Error(`Failed to load ${img.src}`)), { once: true });
  });
}
