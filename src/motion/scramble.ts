// Text scramble (SPEC.md 6.1.4): letters flicker through symbols, then settle left to right.
// Only Latin letters and digits change; spaces, dashes and other marks stay as they are.
import { canAnimate } from './state';

const SYMBOLS = '~!@$%^&*()-+=[]{}<>?';
const TICK_MS = 60;
const MIN_MS = 500;
const MAX_MS = 1000;
const MS_PER_CHAR = 45;

const SCRAMBLED = /[A-Za-z0-9]/;
// Japanese text is never scrambled.
const JAPANESE = /[぀-ヿ㐀-鿿]/;

const running = new WeakSet<HTMLElement>();

// Only elements that hold plain text (no child elements) are safe to rewrite.
const isPlainText = (node: HTMLElement) => node.children.length === 0 && !JAPANESE.test(node.textContent ?? '');

const randomSymbol = () => SYMBOLS.charAt(Math.floor(Math.random() * SYMBOLS.length));

export function scramble(node: HTMLElement): void {
  if (!canAnimate() || running.has(node) || !isPlainText(node)) return;
  const original = node.textContent ?? '';
  if (original.trim() === '') return;
  running.add(node);

  // Screen readers get the real text; the flickering copy is hidden from them.
  const real = document.createElement('span');
  real.className = 'visually-hidden';
  real.textContent = original;
  const shown = document.createElement('span');
  shown.setAttribute('aria-hidden', 'true');
  node.replaceChildren(real, shown);

  const duration = Math.min(MAX_MS, Math.max(MIN_MS, original.length * MS_PER_CHAR));
  const startedAt = performance.now();

  const restore = () => {
    clearInterval(timer);
    node.textContent = original;
    running.delete(node);
  };

  const step = () => {
    const progress = (performance.now() - startedAt) / duration;
    if (progress >= 1) {
      restore();
      return;
    }
    let text = '';
    for (let i = 0; i < original.length; i++) {
      const char = original.charAt(i);
      const settled = progress >= i / original.length;
      text += settled || !SCRAMBLED.test(char) ? char : randomSymbol();
    }
    shown.textContent = text;
  };

  const timer = window.setInterval(step, TICK_MS);
  step();
}

export function initScramble(): void {
  // Labels scramble once, when they first come into view.
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        scramble(entry.target as HTMLElement);
      });
    },
    { threshold: 0.6 },
  );
  // Camera timestamps rewrite themselves every second, so they are left alone.
  document.querySelectorAll<HTMLElement>('#app .label:not(.cctv__time)').forEach((node) => {
    if (isPlainText(node)) observer.observe(node);
  });

  // Menu links scramble on hover.
  document.querySelectorAll<HTMLElement>('.site-header__nav a').forEach((link) => {
    link.addEventListener('pointerenter', () => scramble(link));
  });
}
