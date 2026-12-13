// Scroll and pointer parallax (SPEC.md 6.1.6). Elements carry data-depth from -1 (back) to 1 (front).
// Scroll moves them with a transform; the pointer moves them with the separate CSS `translate`
// property (see collage.css), so the two never fight. Pasted pieces are wrapped, so the
// "paper being pasted" tweens in reveal.ts stay on the inner element.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// How far a depth of ±1 travels over one section, as a percentage of the element's height.
const SCROLL_TRAVEL = 30;

export function initParallax(): void {
  const mm = gsap.matchMedia();

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    gsap.utils.toArray<HTMLElement>('[data-depth]').forEach((node) => {
      const depth = Number(node.dataset.depth);
      if (!depth) return;
      gsap.fromTo(
        node,
        { yPercent: depth * SCROLL_TRAVEL },
        {
          yPercent: depth * -SCROLL_TRAVEL,
          ease: 'none',
          scrollTrigger: {
            trigger: node.closest('section') ?? node,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        },
      );
    });
  });

  // Pointer parallax only with a real mouse.
  mm.add('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)', () => {
    const root = document.documentElement;
    const pointer = { x: 0, y: 0 };
    const apply = () => {
      root.style.setProperty('--mx', pointer.x.toFixed(3));
      root.style.setProperty('--my', pointer.y.toFixed(3));
    };
    const toX = gsap.quickTo(pointer, 'x', { duration: 0.6, ease: 'power3.out', onUpdate: apply });
    const toY = gsap.quickTo(pointer, 'y', { duration: 0.6, ease: 'power3.out', onUpdate: apply });

    const onMove = (event: PointerEvent) => {
      // -1 .. 1 from the screen center
      toX((event.clientX / window.innerWidth) * 2 - 1);
      toY((event.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    return () => {
      window.removeEventListener('pointermove', onMove);
      root.style.removeProperty('--mx');
      root.style.removeProperty('--my');
    };
  });
}
