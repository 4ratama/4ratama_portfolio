// Motion of the section frames (SPEC.md 6.3): the scope focuses once when it comes into view,
// and security camera timestamps tick every second. The REC blink is CSS.
import { canAnimate, motion, reducedMotion } from './state';

const pad = (n: number) => String(n).padStart(2, '0');

function stamp(date: Date): string {
  const day = `${date.getFullYear()}.${pad(date.getMonth() + 1)}.${pad(date.getDate())}`;
  return `${day} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function initTimestamps(): void {
  const times = [...document.querySelectorAll<HTMLElement>('.cctv__time')];
  if (times.length === 0) return;
  const update = () => {
    const text = stamp(new Date());
    times.forEach((node) => (node.textContent = text));
  };
  update();
  // Reduced motion keeps the time the page was opened; pausing freezes it.
  if (reducedMotion) return;
  window.setInterval(() => {
    if (canAnimate()) update();
  }, 1000);
  motion.subscribe(() => {
    if (canAnimate()) update();
  });
}

function initScopeFocus(): void {
  const scopes = [...document.querySelectorAll<HTMLElement>('.frame--scope')];
  if (!canAnimate()) {
    scopes.forEach((scope) => scope.classList.add('is-focused'));
    return;
  }
  scopes.forEach((scope) => scope.classList.add('is-unfocused'));
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        entry.target.classList.remove('is-unfocused');
        // The FOCUS mark lights once the lens has settled.
        window.setTimeout(() => entry.target.classList.add('is-focused'), 800);
      });
    },
    { threshold: 0.35 },
  );
  scopes.forEach((scope) => observer.observe(scope));
}

export function initFrames(): void {
  initTimestamps();
  initScopeFocus();
}
