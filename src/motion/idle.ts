// Small motions that keep running (SPEC.md 6.1.5).
// The band and the sticker wobble are CSS; this file only switches them on while on screen
// and drives the neon flicker, which needs random timing.
import { canAnimate, motion } from './state';

const FLICKER_MIN_MS = 4000;
const FLICKER_MAX_MS = 8000;
const FLICKER_CLASS = 'is-flickering';

// Adds `is-inview` while an element is on screen, so CSS animations run only then.
function watchInView(selector: string): void {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => entry.target.classList.toggle('is-inview', entry.isIntersecting));
  });
  document.querySelectorAll(selector).forEach((node) => observer.observe(node));
}

function scheduleFlicker(node: HTMLElement): void {
  const delay = FLICKER_MIN_MS + Math.random() * (FLICKER_MAX_MS - FLICKER_MIN_MS);
  window.setTimeout(() => {
    if (canAnimate() && node.classList.contains('is-inview')) {
      node.classList.add(FLICKER_CLASS);
    }
    scheduleFlicker(node);
  }, delay);
}

export function initIdle(): void {
  watchInView('.piece--sticker, .neon, .band');

  document.querySelectorAll<HTMLElement>('.neon').forEach((node) => {
    node.addEventListener('animationend', (event) => {
      if (event.animationName === 'neon-flicker') node.classList.remove(FLICKER_CLASS);
    });
    scheduleFlicker(node);
  });

  // Pausing stops a flicker that is in progress.
  motion.subscribe(() => {
    document.querySelectorAll(`.${FLICKER_CLASS}`).forEach((node) => node.classList.remove(FLICKER_CLASS));
  });
}
