// Placeholder collage pieces built with CSS (stage 2). Real images replace them in stage 5.
// Pieces sit on the section edges and never overlap the body sheet (SPEC.md 4.4).
import { dashedCross, el, miniBarcode } from './dom';
import { canAnimate } from './motion/state';

export type PieceKind = 'polaroid' | 'poster' | 'sticker' | 'ticket' | 'window' | 'stamp' | 'tag';

export interface Piece {
  kind: PieceKind;
  // Final tilt in degrees, within ±2–8 (SPEC.md 6).
  tilt: number;
  // Position class defined in collage.css.
  slot: string;
  text?: string;
  // Body text of a window piece, or the small second line of a stamp or tag.
  note?: string;
  tape?: boolean;
  // At most one neon piece per screen (SPEC.md 4.2).
  neon?: boolean;
  // PC only: placed in the decoration column on wide screens, hidden elsewhere (SPEC.md 4.5).
  wide?: boolean;
}

function tape(): HTMLElement {
  const node = el('span', 'tape');
  node.setAttribute('aria-hidden', 'true');
  return node;
}

function body(piece: Piece): HTMLElement[] {
  switch (piece.kind) {
    case 'polaroid':
      return [
        el('span', 'polaroid__photo scan label', [dashedCross(), 'PHOTO']),
        el('span', 'polaroid__caption label', [piece.text ?? '']),
      ];
    case 'window':
      return windowBody(piece);
    case 'poster':
      return [];
    case 'sticker':
      // A vinyl record: grooves on the disc (CSS), text on the center label (SPEC.md 6.1.5).
      return [el('span', 'record__label', [el('span', 'record__text label', [piece.text ?? ''])])];
    case 'ticket':
      return [el('span', 'label', [piece.text ?? ''])];
    case 'stamp':
      // Rubber stamp: double ring, big word, small line (SPEC.md 4.5).
      return [el('span', 'stamp__text', [piece.text ?? '']), el('span', 'stamp__note label', [piece.note ?? ''])];
    case 'tag':
      // Price tag with a string hole and a decorative barcode (SPEC.md 4.5).
      return [
        el('span', 'tag__hole'),
        el('span', 'tag__text label', [piece.text ?? '']),
        el('span', 'tag__note label', [piece.note ?? '']),
        miniBarcode(piece.text ?? 'tag', 18),
      ];
  }
}

// Parallax depth per kind (SPEC.md 6.1.6): posters sit behind, stickers in front.
const depthByKind: Record<PieceKind, number> = {
  poster: -0.5,
  polaroid: 0.5,
  ticket: 0.6,
  window: 0.3,
  stamp: 0.2,
  tag: 0.7,
  sticker: 1,
};

// The wrapper holds the slot position and the parallax; the piece inside is pasted (reveal.ts).
// Window piece (SPEC.md 6.2.8): the × does not close it, the window just flickers.
// Decorative only: hidden from screen readers and out of the tab order.
const BLINK_MS = 500;

function windowBody(piece: Piece): HTMLElement[] {
  const close = el('button', 'window__close', ['×']) as HTMLButtonElement;
  close.type = 'button';
  close.tabIndex = -1;
  close.addEventListener('click', () => {
    if (!canAnimate()) return;
    const frame = close.closest<HTMLElement>('.piece--window');
    if (!frame) return;
    frame.dataset.blink = 'true';
    window.setTimeout(() => delete frame.dataset.blink, BLINK_MS);
  });
  return [
    el('div', 'window__bar', [el('span', 'label', [piece.text ?? '']), close]),
    el('p', 'window__body label', [piece.note ?? '']),
  ];
}

export function renderPiece(piece: Piece): HTMLElement {
  const node = el('div', `piece piece--${piece.kind}${piece.neon ? ' neon' : ''}`, body(piece));
  node.style.setProperty('--tilt', `${piece.tilt}deg`);
  node.dataset.paste = '';
  if (piece.tape) node.append(tape());

  const depth = depthByKind[piece.kind];
  const wrap = el('div', `piece-wrap ${piece.slot}`, [node]);
  wrap.dataset.depth = String(depth);
  wrap.style.setProperty('--depth', String(depth));
  wrap.setAttribute('aria-hidden', 'true');
  return wrap;
}

function collage(className: string, pieces: Piece[]): HTMLElement[] {
  if (pieces.length === 0) return [];
  const node = el('div', className, pieces.map(renderPiece));
  node.setAttribute('aria-hidden', 'true');
  return [node];
}

// Edge pieces go in `.collage`; PC-only pieces go in the decoration column (SPEC.md 4.5).
export function renderCollage(pieces: Piece[]): HTMLElement[] {
  return [
    ...collage('collage', pieces.filter((piece) => !piece.wide)),
    ...collage('collage collage--side', pieces.filter((piece) => piece.wide)),
  ];
}
