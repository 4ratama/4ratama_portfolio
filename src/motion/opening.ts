// Opening (SPEC.md 6.1.2): the receipt's outline grows into a frame around the screen
// while the page shrinks from 1.3x into place. The frame then stays as the page border.
import { gsap } from 'gsap';

const SVG_NS = 'http://www.w3.org/2000/svg';
// Distance between the frame and the screen edge, in CSS px.
const INSET = 12;
const DURATION = 1.4;

export const OPENING_END = 'opening-end';

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

const finalBox = (): Box => ({
  x: INSET,
  y: INSET,
  width: Math.max(0, window.innerWidth - INSET * 2),
  height: Math.max(0, window.innerHeight - INSET * 2),
});

function setBox(rect: SVGRectElement, box: Box): void {
  rect.setAttribute('x', String(box.x));
  rect.setAttribute('y', String(box.y));
  rect.setAttribute('width', String(box.width));
  rect.setAttribute('height', String(box.height));
}

function createFrame(): SVGRectElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('class', 'page-frame');
  svg.setAttribute('aria-hidden', 'true');
  const rect = document.createElementNS(SVG_NS, 'rect');
  rect.setAttribute('class', 'page-frame__rect');
  svg.append(rect);
  document.body.append(svg);
  return rect;
}

function keepFitted(rect: SVGRectElement): void {
  window.addEventListener('resize', () => setBox(rect, finalBox()));
}

// Reduced motion: the frame is simply there from the start.
export function showFrame(): void {
  const rect = createFrame();
  setBox(rect, finalBox());
  keepFitted(rect);
  window.dispatchEvent(new CustomEvent(OPENING_END));
}

// `from` is the receipt's box; `cover` is the loading screen, faded out underneath.
export function playOpening(from: DOMRect, cover: HTMLElement): Promise<void> {
  const rect = createFrame();
  const page = document.querySelector<HTMLElement>('#app')!;
  const box: Box = { x: from.left, y: from.top, width: from.width, height: from.height };
  setBox(rect, box);

  return new Promise((resolve) => {
    const tl = gsap.timeline({
      onComplete: () => {
        // A leftover transform would break position: fixed and sticky inside the page.
        gsap.set(page, { clearProps: 'transform,transformOrigin' });
        keepFitted(rect);
        window.dispatchEvent(new CustomEvent(OPENING_END));
        resolve();
      },
    });

    tl.to(box, {
      ...finalBox(),
      duration: DURATION,
      ease: 'power4.out',
      onUpdate: () => setBox(rect, box),
    });
    tl.to(cover, { autoAlpha: 0, duration: 0.5, ease: 'power2.out' }, 0);
    // Scale around the middle of what is on screen, not the top of the page.
    gsap.set(page, { transformOrigin: `50% ${window.scrollY + window.innerHeight / 2}px` });
    tl.from(page, { scale: 1.3, duration: DURATION, ease: 'power4.out', force3D: true }, 0);
  });
}
