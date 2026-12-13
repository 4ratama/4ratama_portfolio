// The collage pieces that fell out of the hero drop into their sections (SPEC.md 5.2.1).
// Each section's pieces fall in from its top edge when the section comes on screen, and go
// back up when scrolling back past it. Triggered by scroll, so the pause button does not apply.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { reducedMotion } from '../motion/state';

gsap.registerPlugin(ScrollTrigger);

export function initSectionDrop(): void {
  // Reduced motion: the pieces are simply where they land (SPEC.md 5.2.1).
  if (reducedMotion) return;

  document.querySelectorAll<HTMLElement>('.travel').forEach((layer) => {
    const pieces = [...layer.children] as HTMLElement[];
    const section = layer.parentElement ?? layer;
    gsap.from(pieces, {
      // From above the section's top edge, which clips them.
      y: (_, piece: HTMLElement) => -(piece.offsetTop + piece.offsetHeight + 40),
      rotation: (i: number) => (i % 2 === 0 ? -1 : 1) * (18 + i * 7),
      duration: 0.9,
      ease: 'bounce.out',
      stagger: 0.14,
      scrollTrigger: {
        trigger: section,
        start: 'top 70%',
        toggleActions: 'play none none reverse',
      },
    });
  });
}
