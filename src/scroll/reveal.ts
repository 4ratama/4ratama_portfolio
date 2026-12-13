// "Paper being pasted" reveal (SPEC.md 6): each piece spins in, then its tape lands,
// then its neon lights up. Scrubbed by scroll, so scrolling back reverses it.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initReveal(): void {
  const mm = gsap.matchMedia();

  // With reduced motion nothing is animated: pieces stay in their pasted state (CSS).
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    gsap.utils.toArray<HTMLElement>('[data-paste-group]').forEach((group) => {
      const pieces = group.querySelectorAll<HTMLElement>('[data-paste]');
      if (pieces.length === 0) return;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: group,
          start: 'top 85%',
          end: 'top 25%',
          scrub: 0.6,
        },
      });

      pieces.forEach((piece, i) => {
        // Spin in from alternating sides. The final tilt comes from CSS (--tilt).
        const side = i % 2 === 0 ? -1 : 1;
        const at = i * 0.25;

        tl.from(
          piece,
          { y: 80, x: side * 24, rotation: side * 12, scale: 1.06, autoAlpha: 0, duration: 1, ease: 'power2.out' },
          at,
        );

        const tape = piece.querySelector('.tape');
        if (tape) {
          tl.from(tape, { scaleX: 0, autoAlpha: 0, duration: 0.4, ease: 'power1.out' }, at + 0.8);
        }

        if (piece.classList.contains('neon')) {
          tl.fromTo(piece, { '--neon': 0 }, { '--neon': 1, duration: 0.3, ease: 'steps(3)' }, at + 1.1);
        }
      });
    });
  });
}
