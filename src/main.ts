// Entry point. Modules are initialized here.
import './styles/tokens.css';
import './styles/base.css';
import './styles/sections.css';
import './styles/collage.css';
import './styles/loader.css';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createLoader } from './loader';
import { layers } from './hero/layers';
import { content, type Lang, type SectionId, type Text } from './content';
import { renderCollage } from './collage';
import { el, type Child } from './dom';
import { initReveal } from './scroll/reveal';

// Language switching comes in stage 6 (SPEC.md 6.5).
const lang: Lang = 'ja';
const t = (text: Text) => text[lang];

// Page order (SPEC.md 3). Labels are numbered in this order.
const order: SectionId[] = ['about', 'strengths', 'history', 'works', 'contact'];

// Background per section (SPEC.md 4.1.1). `dark` switches outline text to white.
const backgrounds: Record<SectionId, { className: string; dark: boolean }> = {
  about: { className: 'pattern-dots', dark: true },
  strengths: { className: 'pattern-grid', dark: false },
  history: { className: 'pattern-ruled', dark: false },
  works: { className: 'pattern-stripe', dark: true },
  contact: { className: '', dark: true },
};

function label(id: SectionId): HTMLElement {
  const no = String(order.indexOf(id) + 1).padStart(2, '0');
  return el('p', 'label', [`${content.sections[id].title} — ${no}`]);
}

function section(id: SectionId, children: Child[]): HTMLElement {
  const { className, dark } = backgrounds[id];
  const outline = el('span', `outline-text section__outline${dark ? ' outline-text--white' : ''}`, [
    content.sections[id].title.toUpperCase(),
  ]);
  outline.setAttribute('aria-hidden', 'true');

  const pieces = content.collage[id];
  const collage = pieces.length > 0 ? [renderCollage(pieces)] : [];
  const node = el('section', `section ${id} ${className}${pieces.length > 0 ? ' has-collage' : ''}`, [
    outline,
    ...collage,
    ...children,
  ]);
  node.id = id;
  node.dataset.pasteGroup = '';
  node.setAttribute('aria-labelledby', `${id}-heading`);
  return node;
}

// Body text sheet. It is pasted like the other pieces but ends untilted (SPEC.md 4.3).
function sheet(children: Child[]): HTMLElement {
  const tape = el('span', 'tape');
  tape.setAttribute('aria-hidden', 'true');
  const node = el('div', 'sheet', [...children, tape]);
  node.dataset.paste = '';
  return node;
}

function heading(id: SectionId): HTMLElement {
  const node = el('h2', 'section__heading', [content.sections[id].title]);
  node.id = `${id}-heading`;
  return node;
}

function renderHeader(): void {
  const header = document.querySelector<HTMLElement>('#site-header')!;
  const links = content.nav.map((id) => {
    const a = el('a', 'label', [content.sections[id].title]);
    a.setAttribute('href', `#${id}`);
    return el('li', '', [a]);
  });

  header.append(
    el('div', 'site-header__ticket label', [
      el('span', '', [content.meta.ticketNo]),
      el('span', '', [`Date ${__BUILD_DATE__}`]),
    ]),
    el('nav', 'site-header__nav', [el('ul', '', links)]),
  );
}

function renderHero(): HTMLElement {
  const { hero, meta } = content;
  const words = el(
    'div',
    'hero__words',
    hero.words.map((word) => el('span', 'outline-text', [word])),
  );
  words.setAttribute('aria-hidden', 'true');

  // The Three.js diorama is mounted here (src/hero/diorama.ts).
  const stage = el('div', 'hero__stage');
  stage.id = 'hero-stage';
  stage.setAttribute('aria-hidden', 'true');

  const corners = hero.corners.map((text) => el('span', 'hero__corner label', [text]));

  const node = el('section', 'section hero pattern-grid', [
    words,
    stage,
    el('h1', 'hero__name', [meta.name]),
    el('p', 'visually-hidden', [t(hero.description)]),
    ...corners,
  ]);
  node.id = 'hero';
  return node;
}

function renderBand(): HTMLElement {
  const node = el('div', 'band', [content.band.repeat(4)]);
  node.setAttribute('aria-hidden', 'true');
  return node;
}

function renderAbout(): HTMLElement {
  const { about } = content.sections;
  return section('about', [
    sheet([
      label('about'),
      heading('about'),
      el('p', 'about__catch', [t(about.catch)]),
      el('p', 'about__body', [t(about.body)]),
    ]),
  ]);
}

function renderStrengths(): HTMLElement {
  const { strengths } = content.sections;
  const items = strengths.items.map((item, i) =>
    el('li', 'strengths__item', [
      el('p', 'label', [String(i + 1).padStart(2, '0')]),
      el('h3', 'strengths__title', [item.heading]),
      el('p', '', [t(item.description)]),
      el('p', 'strengths__basis label', [t(item.basis)]),
    ]),
  );
  return section('strengths', [
    sheet([label('strengths'), heading('strengths'), el('ol', 'strengths__list', items)]),
  ]);
}

function renderHistory(): HTMLElement {
  const { history } = content.sections;
  const items = history.items.map((item) =>
    el('li', 'history__item', [el('span', 'label', [item.date]), el('span', '', [t(item.text)])]),
  );
  return section('history', [
    sheet([label('history'), heading('history'), el('ul', 'history__list', items)]),
  ]);
}

function renderWorks(): HTMLElement {
  const { works } = content.sections;
  const dialog = el('dialog', 'works__dialog') as HTMLDialogElement;

  // Close on backdrop click (SPEC.md 5.6). Esc is handled by <dialog>.
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });

  // Card tilts alternate within ±2–8 degrees (SPEC.md 6).
  const tilts = [-3, 2, -2];

  const cards = works.items.map((item, i) => {
    const card = el('button', 'works__card', [
      el('div', 'works__thumb'),
      el('p', 'label', [item.title]),
      el('p', '', [t(item.summary)]),
    ]);
    card.setAttribute('type', 'button');
    card.addEventListener('click', () => {
      dialog.replaceChildren(
        el('div', 'sheet', [el('p', 'label', [item.title]), el('p', '', [t(item.summary)])]),
      );
      dialog.showModal();
    });

    const tape = el('span', 'tape');
    tape.setAttribute('aria-hidden', 'true');
    const piece = el('li', 'works__item', [card, tape]);
    piece.style.setProperty('--tilt', `${tilts[i % tilts.length]}deg`);
    piece.dataset.paste = '';
    return piece;
  });

  return section('works', [label('works'), heading('works'), el('ul', 'works__list', cards), dialog]);
}

function renderContact(): HTMLElement {
  const { contact } = content.sections;
  const links = contact.links.map((link) => {
    const a = el('a', '', [link.label]);
    a.setAttribute('href', link.href);
    return el('li', '', [a]);
  });
  return section('contact', [
    label('contact'),
    heading('contact'),
    el('p', '', [t(contact.lead)]),
    el('ul', 'contact__links', links),
  ]);
}

function renderFooter(): void {
  const footer = document.querySelector<HTMLElement>('#site-footer')!;
  const barcode = el('div', 'barcode');
  barcode.setAttribute('aria-hidden', 'true');
  footer.append(barcode, el('small', 'label', [content.footer.copyright]));
}

const renderers: Record<SectionId, () => HTMLElement> = {
  about: renderAbout,
  strengths: renderStrengths,
  history: renderHistory,
  works: renderWorks,
  contact: renderContact,
};

document.documentElement.lang = lang;
renderHeader();
document
  .querySelector<HTMLElement>('#app')!
  .append(renderHero(), ...order.flatMap((id) => [renderBand(), renderers[id]()]));
renderFooter();
initReveal();

// Loading and the diorama run in both motion modes; reduced motion only drops the animation.
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
// Items: three.js + fonts + every diorama layer.
const loader = createLoader({ reducedMotion, expectedItems: layers.length + 2 });

// three.js is split out so the loading screen shows first. Downloading it counts as one item,
// and the diorama starts its texture loads before that item ends, so onLoad cannot fire early.
const diorama = loader.track(
  'three.js',
  import('./hero/diorama').then(({ createDiorama }) =>
    createDiorama(document.querySelector<HTMLElement>('#hero-stage')!, loader.manager, { reducedMotion }),
  ),
);

void Promise.all([diorama, loader.done]).then(([hero]) => {
  // Scrolling was locked while loading, so positions may need recalculating.
  ScrollTrigger.refresh();
  hero.start();
}).catch((error: unknown) => console.error(error));
