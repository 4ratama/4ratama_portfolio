// Menu current position (SPEC.md 6.2.6): an ink box slides under the menu item of the
// section on screen, and that item's text turns light.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { reducedMotion } from './state';

gsap.registerPlugin(ScrollTrigger);

export function initNavCurrent(): void {
  const list = document.querySelector<HTMLElement>('.site-header__nav ul');
  if (!list) return;
  const links = [...list.querySelectorAll<HTMLAnchorElement>('a')];

  const indicator = document.createElement('span');
  indicator.className = 'site-header__current';
  indicator.setAttribute('aria-hidden', 'true');
  list.prepend(indicator);

  let current: HTMLAnchorElement | null = null;

  const moveTo = (link: HTMLAnchorElement | null, instant = false) => {
    current?.classList.remove('is-current');
    current?.removeAttribute('aria-current');
    current = link;
    if (!link) {
      gsap.to(indicator, { autoAlpha: 0, duration: reducedMotion ? 0 : 0.2 });
      return;
    }
    link.classList.add('is-current');
    link.setAttribute('aria-current', 'location');
    const box = link.getBoundingClientRect();
    const parent = list.getBoundingClientRect();
    gsap.to(indicator, {
      x: box.left - parent.left,
      y: box.top - parent.top,
      width: box.width,
      height: box.height,
      autoAlpha: 1,
      duration: reducedMotion || instant ? 0 : 0.35,
      ease: 'power3.out',
      overwrite: true,
    });
  };

  links.forEach((link) => {
    const section = document.querySelector(link.getAttribute('href') ?? '');
    if (!section) return;
    ScrollTrigger.create({
      trigger: section,
      start: 'top center',
      end: 'bottom center',
      onToggle: ({ isActive }) => {
        if (isActive) moveTo(link);
        else if (current === link) moveTo(null);
      },
    });
  });

  window.addEventListener('resize', () => moveTo(current, true));
}
