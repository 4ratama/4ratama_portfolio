// Placeholder collage pieces built with CSS (stage 2). Real images replace them in stage 5.
// Pieces sit on the section edges and never overlap the body sheet (SPEC.md 4.4).
import { el } from './dom';

export type PieceKind = 'polaroid' | 'poster' | 'sticker' | 'ticket';

export interface Piece {
  kind: PieceKind;
  // Final tilt in degrees, within ±2–8 (SPEC.md 6).
  tilt: number;
  // Position class defined in collage.css.
  slot: string;
  text?: string;
  tape?: boolean;
  // At most one neon piece per screen (SPEC.md 4.2).
  neon?: boolean;
}

function tape(): HTMLElement {
  const node = el('span', 'tape');
  node.setAttribute('aria-hidden', 'true');
  return node;
}

function body(piece: Piece): HTMLElement[] {
  switch (piece.kind) {
    case 'polaroid':
      return [el('span', 'polaroid__photo label', ['PHOTO']), el('span', 'polaroid__caption label', [piece.text ?? ''])];
    case 'poster':
      return [];
    case 'sticker':
    case 'ticket':
      return [el('span', 'label', [piece.text ?? ''])];
  }
}

// Parallax depth per kind (SPEC.md 6.1.6): posters sit behind, stickers in front.
const depthByKind: Record<PieceKind, number> = {
  poster: -0.5,
  polaroid: 0.5,
  ticket: 0.6,
  sticker: 1,
};

// The wrapper holds the slot position and the parallax; the piece inside is pasted (reveal.ts).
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

export function renderCollage(pieces: Piece[]): HTMLElement {
  const node = el('div', 'collage', pieces.map(renderPiece));
  node.setAttribute('aria-hidden', 'true');
  return node;
}
