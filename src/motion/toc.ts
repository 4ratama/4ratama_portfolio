// Table of contents with a blinking "←" at the current section (SPEC.md 6.2.12).
// PC: the whole list, fixed at the top left. Phones and tablets: only the current line,
// fixed at the bottom left (CSS). Hidden while the hero is on screen.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { content, type Lang, type SectionId } from '../content';
import { el } from '../dom';

gsap.registerPlugin(ScrollTrigger);

const SVG_NS = 'http://www.w3.org/2000/svg';

// Arrow pointing left, drawn as a path so it matches the line weight of the labels.
function arrow(): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('class', 'toc__arrow');
  svg.setAttribute('viewBox', '0 0 12 10');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('d', 'M11 5H2M5.5 1.5 2 5l3.5 3.5');
  svg.append(path);
  return svg;
}

export function createToc(order: SectionId[], lang: Lang): HTMLElement {
  const links = order.map((id, i) => {
    const link = el('a', 'toc__link', [
      el('span', 'toc__no', [`${i + 1}:`]),
      el('span', 'toc__title', [content.sections[id].title]),
      arrow(),
    ]);
    link.setAttribute('href', `#${id}`);
    return el('li', 'toc__item', [link]);
  });

  const nav = el('nav', 'toc', [
    el('p', 'toc__heading label', [content.toc.heading]),
    el('ol', 'toc__list label', links),
  ]);
  nav.setAttribute('aria-label', content.toc.label[lang]);
  return nav;
}

export function initToc(toc: HTMLElement, order: SectionId[]): void {
  const items = [...toc.querySelectorAll<HTMLElement>('.toc__item')];

  const setCurrent = (index: number) => {
    items.forEach((item, i) => {
      const link = item.querySelector('a')!;
      const active = i === index;
      item.classList.toggle('is-current', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  };

  order.forEach((id, index) => {
    const section = document.getElementById(id);
    if (!section) return;
    ScrollTrigger.create({
      trigger: section,
      start: 'top center',
      end: 'bottom center',
      onToggle: ({ isActive }) => {
        if (isActive) setCurrent(index);
      },
    });
  });

  // Shown from the first section on; hidden while the hero fills the screen.
  const first = document.getElementById(order[0]);
  if (first) {
    ScrollTrigger.create({
      trigger: first,
      start: 'top center',
      end: 'max',
      onToggle: ({ isActive }) => toc.classList.toggle('is-visible', isActive),
    });
  }
}
