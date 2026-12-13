// Stickers pushed by the mouse (SPEC.md 6.2.5): moving the mouse quickly over a sticker
// knocks it aside with the mouse's speed, and a spring pulls it back. PC only.
// Uses the CSS `translate` property of the sticker itself, which nothing else animates.
import { gsap } from 'gsap';

// Spring pull back toward the origin, and damping of the velocity, per frame.
const STIFFNESS = 0.18;
const DAMPING = 0.3;
const REST = 0.05;

interface Sticker {
  node: HTMLElement;
  inView: boolean;
  offset: { x: number; y: number };
  velocity: { x: number; y: number };
}

export function initStickerPush(): void {
  const mm = gsap.matchMedia();

  mm.add('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)', () => {
    const stickers: Sticker[] = [...document.querySelectorAll<HTMLElement>('.piece--sticker')].map((node) => ({
      node,
      inView: false,
      offset: { x: 0, y: 0 },
      velocity: { x: 0, y: 0 },
    }));

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const sticker = stickers.find((s) => s.node === entry.target);
        if (sticker) sticker.inView = entry.isIntersecting;
      });
    });
    stickers.forEach((sticker) => observer.observe(sticker.node));

    const pointer = { x: -9999, y: -9999 };
    const previous = { x: -9999, y: -9999 };
    const onMove = (event: PointerEvent) => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    const tick = () => {
      // Mouse speed in px per frame; zero when the mouse did not move.
      const speedX = previous.x < -9000 ? 0 : pointer.x - previous.x;
      const speedY = previous.y < -9000 ? 0 : pointer.y - previous.y;
      previous.x = pointer.x;
      previous.y = pointer.y;

      for (const sticker of stickers) {
        if (!sticker.inView) continue;
        const { offset, velocity } = sticker;
        const rect = sticker.node.getBoundingClientRect();
        // Center at rest: the box minus the current push.
        const cx = rect.left + rect.width / 2 - offset.x;
        const cy = rect.top + rect.height / 2 - offset.y;
        const distance = Math.hypot(cx + offset.x - pointer.x, cy + offset.y - pointer.y);
        const hit = distance < rect.width / 2;

        velocity.x = (velocity.x + -offset.x * STIFFNESS + (hit ? speedX : 0)) * DAMPING;
        velocity.y = (velocity.y + -offset.y * STIFFNESS + (hit ? speedY : 0)) * DAMPING;
        offset.x += velocity.x;
        offset.y += velocity.y;

        const resting = Math.abs(offset.x) < REST && Math.abs(offset.y) < REST && Math.abs(velocity.x) < REST;
        if (resting) {
          offset.x = offset.y = velocity.x = velocity.y = 0;
          sticker.node.style.removeProperty('translate');
        } else {
          sticker.node.style.translate = `${offset.x.toFixed(2)}px ${offset.y.toFixed(2)}px`;
        }
      }
    };
    gsap.ticker.add(tick);

    return () => {
      gsap.ticker.remove(tick);
      observer.disconnect();
      window.removeEventListener('pointermove', onMove);
      stickers.forEach((sticker) => sticker.node.style.removeProperty('translate'));
    };
  });
}
