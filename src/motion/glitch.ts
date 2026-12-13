// Photo glitch (SPEC.md 6.1.7): a short sideways slice noise on polaroids and work thumbnails.
// Once when a photo comes into view, and again on hover. CSS only, so no extra WebGL context.
import { canAnimate } from './state';

const SELECTOR = '.polaroid__photo, .works__thumb';
const CLASS = 'is-glitching';

function glitch(node: Element): void {
  if (!canAnimate() || node.classList.contains(CLASS)) return;
  node.classList.add(CLASS);
}

export function initGlitch(): void {
  const photos = document.querySelectorAll(SELECTOR);

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        glitch(entry.target);
      });
    },
    { threshold: 0.5 },
  );

  photos.forEach((photo) => {
    observer.observe(photo);
    photo.addEventListener('animationend', () => photo.classList.remove(CLASS));
    // Collage pieces ignore the pointer, so hover reaches only the work cards.
    photo.closest('button, a')?.addEventListener('pointerenter', () => glitch(photo));
  });
}
