// Scroll: the hero collage drops out of the screen in a few quick batches, front first, and the
// diorama shows behind it. Each piece then lands in its own section (sectionDrop.ts).
// SPEC.md 5.2.1. Scroll-driven, so the play / pause button does not apply.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { HeroCollage } from '../hero/collage';

gsap.registerPlugin(ScrollTrigger);

// About this many batches fall one after another.
const BATCHES = 6;
// Scroll distance per batch: 160px, or 30% of the screen height when that is larger, so one swipe
// on a phone does not drop everything at once.
const step = () => Math.max(160, window.innerHeight * 0.3);
// How far through the timeline the diorama starts its intro.
const REVEAL_AT = 0.92;

// Fixed pseudo-random number per piece in -1..1, so scrolling back replays the same fall.
function noise(index: number, salt: number): number {
  const v = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453;
  return (v - Math.floor(v)) * 2 - 1;
}

// Returns a function that snaps the drop to the current scroll position at once, skipping the scrub.
export function initCollageDrop(hero: HTMLElement, collage: HeroCollage, onRevealed: () => void): () => void {
  // Front first: the last piece in the stacking order falls first.
  const falling = [...collage.pieces].reverse();
  const perBatch = Math.ceil(falling.length / BATCHES);
  const batches = Math.ceil(falling.length / perBatch);
  let revealed = false;

  const tl = gsap.timeline({
    defaults: { duration: 1, ease: 'power2.in' },
    scrollTrigger: {
      trigger: hero,
      start: 'top top',
      end: () => `+=${batches * step() + 120}`,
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
    tl.to(
      piece,
      {
        // Past the bottom of the screen, whatever the board's scale.
        y: () => collage.view().bottom - piece.offsetTop + 40,
        x: noise(i, 1) * 90,
        rotation: noise(i, 2) * 35,
      },
      at,
    );
  });
  // Paper, colour fields and lines fade last, uncovering the diorama.
  tl.to(collage.backdrop, { autoAlpha: 0, duration: 0.8, ease: 'power1.out' }, '>-0.2');
  tl.set(collage.root, { visibility: 'hidden' });

  return () => {
    const trigger = tl.scrollTrigger;
    if (!trigger) return;
    trigger.update();
    trigger.getTween()?.progress(1);
    tl.progress(trigger.progress);
  };
}
