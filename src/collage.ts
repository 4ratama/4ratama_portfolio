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

export function renderPiece(piece: Piece): HTMLElement {
  const node = el('div', `piece piece--${piece.kind} ${piece.slot}${piece.neon ? ' neon' : ''}`, body(piece));
  node.style.setProperty('--tilt', `${piece.tilt}deg`);
  node.dataset.paste = '';
  if (piece.tape) node.append(tape());
  node.setAttribute('aria-hidden', 'true');
  return node;
}

export function renderCollage(pieces: Piece[]): HTMLElement {
  const node = el('div', 'collage', pieces.map(renderPiece));
  node.setAttribute('aria-hidden', 'true');
  return node;
}
