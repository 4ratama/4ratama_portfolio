// Scan line (SPEC.md 6.2.3): a thin lime line runs down over photos and videos as they scroll
// through the screen, and back up when scrolling back. Just around the line the image is
// shifted sideways a few px. Built with CSS and DOM, so it adds no WebGL context.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// Round trips of the line (top → bottom → top) while the photo crosses the screen (SPEC.md 6.2.3).
// More than one keeps the line sweeping the whole photo even for a short scroll.
const ROUND_TRIPS = 3;

// 0 → 1 → 0 for each round trip.
function sweep(progress: number): number {
  const t = (progress * ROUND_TRIPS) % 1;
  return t < 0.5 ? t * 2 : 2 - t * 2;
}

// The displaced band needs a copy of the image. Videos are not copied (decoding twice is costly).
function addSlice(frame: HTMLElement): void {
  const image = frame.querySelector<HTMLImageElement>(':scope > img');
  if (!image) return;
  const copy = image.cloneNode() as HTMLImageElement;
  copy.alt = '';
  const slice = document.createElement('span');
  slice.className = 'scan__slice';
  slice.setAttribute('aria-hidden', 'true');
  slice.append(copy);
  frame.append(slice);
}

export function setupScan(frame: HTMLElement): void {
  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    if (!frame.querySelector('.scan__slice')) addSlice(frame);
    frame.classList.add('is-scanning');
    const trigger = ScrollTrigger.create({
      trigger: frame,
      start: 'top bottom',
      end: 'bottom top',
      onUpdate: ({ progress }) => frame.style.setProperty('--scan', sweep(progress).toFixed(4)),
    });
    return () => {
      trigger.kill();
      frame.classList.remove('is-scanning');
    };
  });
}

export function initScan(): void {
  document.querySelectorAll<HTMLElement>('.scan').forEach(setupScan);
}
