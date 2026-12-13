// Heading type-in (SPEC.md 6.2.1) and barcode reveal (SPEC.md 6.2.2).
// Headings grow one character at a time; characters not yet settled flicker through symbols
// and settle left to right. A blinking "_" cursor follows the last character (CSS).
import { canAnimate } from './state';

const SYMBOLS = '~!@$%^&*()-+=[]{}<>?';
const TICK_MS = 60;
// Time for one character to settle; the whole heading takes length x this.
const SETTLE_MS_PER_CHAR = 110;
const BAR_TICK_MS = 40;

const PENDING = 'is-type-pending';

const randomSymbol = () => SYMBOLS.charAt(Math.floor(Math.random() * SYMBOLS.length));

function typeIn(node: HTMLElement): void {
  const original = node.textContent ?? '';
  node.classList.remove(PENDING);
  if (!canAnimate() || original.trim() === '') return;

  // Screen readers get the real text; the typing copy is hidden from them.
  const real = document.createElement('span');
  real.className = 'visually-hidden';
  real.textContent = original;
  const shown = document.createElement('span');
  shown.className = 'type__shown';
  shown.setAttribute('aria-hidden', 'true');
  node.replaceChildren(real, shown);

  const startedAt = performance.now();
  const duration = original.length * SETTLE_MS_PER_CHAR;
  let visible = 0;

  const step = () => {
    const progress = (performance.now() - startedAt) / duration;
    if (progress >= 1) {
      clearInterval(timer);
      node.textContent = original;
      return;
    }
    visible = Math.min(original.length, visible + 1);
    let text = '';
    for (let i = 0; i < visible; i++) {
      const char = original.charAt(i);
      text += progress >= i / original.length || char === ' ' ? char : randomSymbol();
    }
    shown.textContent = text;
  };

  const timer = window.setInterval(step, TICK_MS);
  step();
}

// Bars appear one by one in random order.
function revealBars(barcode: HTMLElement): void {
  barcode.classList.remove(PENDING);
  if (!canAnimate()) return;
  const bars = [...barcode.children] as HTMLElement[];
  bars.forEach((bar) => bar.classList.add('is-hidden'));
  const order = bars.map((_, i) => i).sort(() => Math.random() - 0.5);
  let index = 0;
  const timer = window.setInterval(() => {
    const bar = bars[order[index++]];
    bar?.classList.remove('is-hidden');
    if (index >= order.length) clearInterval(timer);
  }, BAR_TICK_MS);
}

// Called before the page is shown, so headings start hidden only when they will be typed.
export function prepareTyping(): void {
  if (!canAnimate()) return;
  document.querySelectorAll('.type-heading, .barcode-mini').forEach((node) => node.classList.add(PENDING));
}

export function initTyping(): void {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        const node = entry.target as HTMLElement;
        if (node.classList.contains('barcode-mini')) revealBars(node);
        else typeIn(node);
      });
    },
    // Huge outline words are mostly clipped by their section, so a ratio threshold would never
    // be met. Start once any part is 20% above the bottom of the screen instead.
    { rootMargin: '0px 0px -20% 0px', threshold: 0 },
  );
  document.querySelectorAll('.type-heading, .barcode-mini').forEach((node) => observer.observe(node));
}
