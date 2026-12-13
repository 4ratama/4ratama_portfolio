// Scroll: the hero collage falls apart, front piece first, and the diorama shows behind it
// (SPEC.md 5.2.1). Scroll-driven, so the play / pause button does not apply.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { HeroCollage } from '../hero/collage';

gsap.registerPlugin(ScrollTrigger);

// Scroll distance per piece, in px.
const STEP = 70;
// How far through the timeline the diorama starts its intro.
const REVEAL_AT = 0.92;

// Fixed spin and sideways drift per piece, so scrolling back replays the same fall.
function drift(index: number): { x: number; rotation: number } {
  const a = Math.sin(index * 12.9898) * 43758.5453;
  const b = Math.sin(index * 78.233) * 12345.6789;
  return { x: ((a - Math.floor(a)) * 2 - 1) * 90, rotation: ((b - Math.floor(b)) * 2 - 1) * 35 };
}

export function initCollageDrop(hero: HTMLElement, collage: HeroCollage, onRevealed: () => void): void {
  // Front first: the last piece in the stacking order falls first.
  const falling = [...collage.pieces].reverse();
  let revealed = false;

  const tl = gsap.timeline({
    defaults: { ease: 'power2.in', duration: 1 },
    scrollTrigger: {
      trigger: hero,
      start: 'top top',
      end: () => `+=${falling.length * STEP}`,
      pin: true,
      // The pin adds scroll space at the top of the page, so it must be measured before the
      // triggers further down (they were created earlier).
      refreshPriority: 1,
      scrub: 0.6,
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
    const { x, rotation } = drift(i);
    // Far enough to leave the screen from any height, at any board scale.
    tl.to(piece, { y: () => collage.fallDistance(), x, rotation }, i * 0.28);
  });
  // The colour fields go last, uncovering the diorama.
  tl.to(collage.backdrop, { autoAlpha: 0, duration: 0.8, ease: 'power1.out' }, '>-0.3');
  tl.set(collage.root, { visibility: 'hidden' });
}
