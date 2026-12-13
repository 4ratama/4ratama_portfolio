// Scroll: the hero collage drops in a few batches, front first. Pieces keep their shape, bounce
// on the bottom of the screen and pile up there; then the paper fades and the diorama shows
// behind the pile (SPEC.md 5.2.1). Scroll-driven, so the play / pause button does not apply.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { HeroCollage } from '../hero/collage';

gsap.registerPlugin(ScrollTrigger);

// About this many batches fall one after another.
const BATCHES = 6;
// Scroll distance per batch, in px.
const STEP = 160;
// How far through the timeline the diorama starts its intro.
const REVEAL_AT = 0.92;
// Columns used to track how high the pile is across the screen.
const BINS = 48;
// The pile never grows past this height, in board px (the board is 900 tall).
const MAX_PILE = 380;

// Fixed pseudo-random numbers per piece in 0..1, so scrolling back replays the same fall.
function noise(index: number, salt: number): number {
  const v = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453;
  return v - Math.floor(v);
}

interface Landing {
  x: number;
  y: number;
  rotation: number;
}

export function initCollageDrop(hero: HTMLElement, collage: HeroCollage, onRevealed: () => void): void {
  // Front first: the last piece in the stacking order falls first.
  const falling = [...collage.pieces].reverse();
  const perBatch = Math.ceil(falling.length / BATCHES);
  const batches = Math.ceil(falling.length / perBatch);
  let revealed = false;

  // Where each piece comes to rest. Worked out from the screen size and the pile so far,
  // and again whenever ScrollTrigger refreshes (resize).
  let plan: Landing[] | null = null;
  ScrollTrigger.addEventListener('refreshInit', () => {
    plan = null;
  });

  const landings = (): Landing[] => {
    if (plan) return plan;
    const view = collage.view();
    const span = Math.max(1, view.right - view.left);
    const binWidth = span / BINS;
    const pile = new Array<number>(BINS).fill(0);

    plan = falling.map((piece, i) => {
      const w = piece.offsetWidth;
      const h = piece.offsetHeight;
      // Tall pieces fall over and lie on their side; the rest tilt a little.
      const lies = h > w * 1.4;
      const side = noise(i, 1) < 0.5 ? -1 : 1;
      const rotation = side * (lies ? 80 + noise(i, 2) * 15 : 6 + noise(i, 3) * 24);
      const across = lies ? h : w;
      const tall = lies ? w : h;

      // Land roughly below where it was, kept on screen.
      const startX = piece.offsetLeft + w / 2;
      const drift = (noise(i, 4) * 2 - 1) * 80;
      const half = Math.min(across, span) / 2;
      const centreX = Math.min(view.right - half, Math.max(view.left + half, startX + drift));

      // Rest on whatever has piled up under the piece. Pieces sink into each other a little,
      // as cut-outs overlap in a collage rather than balance on top of one another.
      const from = Math.max(0, Math.floor((centreX - half - view.left) / binWidth));
      const to = Math.min(BINS - 1, Math.floor((centreX + half - view.left) / binWidth));
      let base = 0;
      for (let b = from; b <= to; b++) base = Math.max(base, pile[b]);
      base = Math.min(base * 0.5, MAX_PILE);
      const top = base + tall * 0.6;
      for (let b = from; b <= to; b++) pile[b] = Math.max(pile[b], top);

      const centreY = view.bottom - base - tall / 2;
      return {
        x: centreX - startX,
        y: centreY - (piece.offsetTop + h / 2),
        rotation,
      };
    });
    return plan;
  };

  const tl = gsap.timeline({
    defaults: { duration: 1 },
    scrollTrigger: {
      trigger: hero,
      start: 'top top',
      end: () => `+=${batches * STEP + 120}`,
      pin: true,
      // The pin adds scroll space at the top of the page, so it must be measured before the
      // triggers further down (they were created earlier).
      refreshPriority: 1,
      scrub: 0.5,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        if (!revealed && self.progress >= REVEAL_AT) {
          revealed = true;
          onRevealed();
        }
      },
    },
  });

  falling.forEach((piece, i) => {
    const batch = Math.floor(i / perBatch);
    // A batch falls almost at once, with a tiny spread inside it.
    const at = batch * 0.8 + (i % perBatch) * 0.05;
    tl.to(piece, { x: () => landings()[i].x, ease: 'power1.out' }, at);
    tl.to(piece, { y: () => landings()[i].y, ease: 'bounce.out' }, at);
    tl.to(piece, { rotation: () => landings()[i].rotation, ease: 'power2.out' }, at);
  });
  // Paper, colour fields and ground fade last, uncovering the diorama behind the pile.
  tl.to(collage.backdrop, { autoAlpha: 0, duration: 0.8, ease: 'power1.out' }, '>-0.2');
}
