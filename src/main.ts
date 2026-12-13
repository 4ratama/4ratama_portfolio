// Entry point. Modules are initialized here.
import './styles/tokens.css';
import './styles/base.css';
import './styles/sections.css';
import './styles/collage.css';
import './styles/loader.css';
import './styles/motion.css';
import './styles/frames.css';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createLoader } from './loader';
import { layers } from './hero/layers';
import { content, type Lang, type SectionId, type Text } from './content';
import { renderCollage } from './collage';
import { dashedCross, el, miniBarcode, type Child } from './dom';
import { initReveal } from './scroll/reveal';
import { initParallax } from './scroll/parallax';
import { createMotionControl } from './motion/control';
import { initGlitch } from './motion/glitch';
import { initIdle } from './motion/idle';
import { initScramble } from './motion/scramble';
import { createClock } from './motion/clock';
import { initNavCurrent } from './motion/navCurrent';
import { initScan } from './motion/scan';
import { initStickerPush } from './motion/stickerPush';
import { initTyping, prepareTyping } from './motion/typing';
import { initVideos } from './motion/video';
import { initFrames } from './motion/frames';
import { initViewfinder } from './motion/viewfinder';
import { camName, cctvFrame, filmStrip, scopeFrame } from './frames';
import { createToc, initToc } from './motion/toc';
import { reducedMotion } from './motion/state';
import type { PatternType } from './gl/patternBackground';

// Language switching comes in stage 6 (SPEC.md 6.5).
const lang: Lang = 'ja';
const t = (text: Text) => text[lang];

// Page order (SPEC.md 3). Labels are numbered in this order.
const order: SectionId[] = ['about', 'strengths', 'history', 'works', 'contact'];

// Background per section (SPEC.md 4.1.1). `dark` switches outline text to white.
// `gl` is the shader pattern that replaces the CSS one when WebGL runs (SPEC.md 6.1.1).
const backgrounds: Record<SectionId, { className: string; dark: boolean; gl?: PatternType }> = {
  about: { className: 'pattern-dots', dark: true, gl: 'dots' },
  strengths: { className: 'pattern-grid', dark: false, gl: 'grid' },
  history: { className: 'pattern-ruled', dark: false, gl: 'ruled' },
  works: { className: 'pattern-stripe', dark: true, gl: 'stripe' },
  contact: { className: '', dark: true },
};

// Parallax depth of the big outline words: they sit at the back (SPEC.md 6.1.6).
function setDepth(node: HTMLElement, depth: number): void {
  node.dataset.depth = String(depth);
  node.style.setProperty('--depth', String(depth));
}

function label(id: SectionId): HTMLElement {
  const no = String(order.indexOf(id) + 1).padStart(2, '0');
  // The barcode beside the label is decoration (SPEC.md 6.2.2).
  return el('div', 'label-row', [el('p', 'label', [`${content.sections[id].title} — ${no}`]), miniBarcode(id)]);
}

function section(id: SectionId, children: Child[]): HTMLElement {
  const { className, dark, gl } = backgrounds[id];
  // Typed in like the headings when scrolled into view (SPEC.md 6.2.1).
  const outline = el('span', `outline-text section__outline type-heading${dark ? ' outline-text--white' : ''}`, [
    content.sections[id].title.toUpperCase(),
  ]);
  outline.setAttribute('aria-hidden', 'true');
  setDepth(outline, -1);

  const pieces = content.collage[id];
  const collage = pieces.length > 0 ? [renderCollage(pieces)] : [];
  const node = el('section', `section ${id} ${className}${pieces.length > 0 ? ' has-collage' : ''}`, [
    outline,
    ...collage,
    ...children,
  ]);
  node.id = id;
  node.dataset.pasteGroup = '';
  if (gl) node.dataset.glPattern = gl;
  node.setAttribute('aria-labelledby', `${id}-heading`);
  return node;
}


function heading(id: SectionId): HTMLElement {
  // Typed in when it comes into view (SPEC.md 6.2.1).
  const node = el('h2', 'section__heading type-heading', [content.sections[id].title]);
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
      createMotionControl(t(content.motion.toggle)),
    ]),
    el('nav', 'site-header__nav', [el('ul', '', links)]),
  );
}

function renderHero(): HTMLElement {
  const { hero, meta } = content;
  const words = el(
    'div',
    'hero__words',
    hero.words.map((word) => el('span', 'outline-text type-heading', [word])),
  );
  words.setAttribute('aria-hidden', 'true');
  setDepth(words, -0.6);

  // The Three.js diorama is mounted here (src/hero/diorama.ts).
  const stage = el('div', 'hero__stage');
  stage.id = 'hero-stage';
  stage.setAttribute('aria-hidden', 'true');

  const corners = hero.corners.map((text) => el('span', 'hero__corner label', [text]));

  const node = el('section', 'section hero pattern-grid', [
    words,
    stage,
    el('h1', 'hero__name type-heading', [meta.name]),
    el('p', 'visually-hidden', [t(hero.description)]),
    ...corners,
  ]);
  node.id = 'hero';
  node.dataset.glPattern = 'grid';
  return node;
}

function renderBand(): HTMLElement {
  // Two identical halves, so sliding by half the width loops seamlessly (SPEC.md 6.1.5).
  const node = el('div', 'band', [el('span', 'band__track', [content.band.repeat(8)])]);
  node.setAttribute('aria-hidden', 'true');
  return node;
}

function renderAbout(): HTMLElement {
  const { about } = content.sections;
  // Seen through a telephoto scope (SPEC.md 6.3).
  return section('about', [
    scopeFrame([
      label('about'),
      heading('about'),
      el('p', 'about__catch', [t(about.catch)]),
      el('p', 'about__body', [t(about.body)]),
    ]),
  ]);
}

function renderStrengths(): HTMLElement {
  const { strengths } = content.sections;
  // Each strength is one security camera feed on a monitor wall (SPEC.md 6.3).
  const items = strengths.items.map((item, i) =>
    cctvFrame(
      camName(i + 1),
      [
        el('h3', 'strengths__title', [item.heading]),
        el('p', '', [t(item.description)]),
        el('p', 'strengths__basis label', [t(item.basis)]),
      ],
      'li',
      'strengths__item',
    ),
  );
  return section('strengths', [
    el('div', 'monitor', [label('strengths'), heading('strengths'), el('ol', 'strengths__list', items)]),
  ]);
}

function renderHistory(): HTMLElement {
  const { history } = content.sections;
  // A vertical film strip: a title frame, then one frame per event (SPEC.md 6.3).
  const items = history.items.map((item) =>
    el('li', 'history__item', [el('span', 'label', [item.date]), el('span', '', [t(item.text)])]),
  );
  const title = el('li', 'history__title', [label('history'), heading('history')]);
  const film = filmStrip([title, ...items], false, 'ol', 'history__list');
  film.dataset.paste = '';
  return section('history', [film]);
}

function renderWorks(): HTMLElement {
  const { works } = content.sections;
  const dialog = el('dialog', 'works__dialog') as HTMLDialogElement;

  // Close on backdrop click (SPEC.md 5.6). Esc is handled by <dialog>.
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });

  // Works are frames of a film strip, so they stay straight and untaped (SPEC.md 6.3).
  const cards = works.items.map((item) => {
    const card = el('button', 'works__card', [
      el('div', 'works__thumb scan', [dashedCross()]),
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

    const piece = el('li', 'works__item', [card]);
    piece.dataset.paste = '';
    return piece;
  });

  return section('works', [label('works'), heading('works'), filmStrip(cards, true, 'ul', 'works__list'), dialog]);
}

function renderContact(): HTMLElement {
  const { contact } = content.sections;
  const links = contact.links.map((link) => {
    const a = el('a', '', [link.label]);
    a.setAttribute('href', link.href);
    return el('li', '', [a]);
  });
  // A live security camera feed (SPEC.md 6.3).
  const { cctv } = content.frames;
  return section('contact', [
    cctvFrame(`${camName(5)} — ${cctv.live}`, [
      label('contact'),
      heading('contact'),
      el('p', '', [t(contact.lead)]),
      el('ul', 'contact__links', links),
    ], 'div', 'cctv--live'),
  ]);
}

function renderFooter(): void {
  const footer = document.querySelector<HTMLElement>('#site-footer')!;
  const barcode = el('div', 'barcode');
  barcode.setAttribute('aria-hidden', 'true');
  footer.append(
    barcode,
    el('div', 'site-footer__meta', [createClock(content.clock), el('small', 'label', [content.footer.copyright])]),
  );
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

// The table of contents sits outside <main> so the opening's scale does not move it.
const toc = createToc(order, lang);
document.querySelector('#app')!.before(toc);
initToc(toc, order);

initReveal();
initParallax();
initIdle();
initGlitch();
initScan();
// The viewfinder adds a camera clock, so it comes before initFrames() starts the clocks.
initViewfinder(order);
initFrames();
initVideos();
initStickerPush();
initNavCurrent();
// Headings that will be typed start hidden, before anything is on screen.
prepareTyping();

// Animated backgrounds need motion; otherwise the CSS patterns stay (SPEC.md 6.1.1).
if (!reducedMotion) {
  void import('./gl/patternBackground')
    .then(({ createPatternBackground }) => createPatternBackground())
    .catch((error: unknown) => console.error(error));
}

// Loading and the diorama run in both motion modes; reduced motion only drops the animation.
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
  // The opening has finished by now (loader.done), so the diorama comes in after it (SPEC.md 6.1.2).
  hero.start();
  initScramble();
  initTyping();
}).catch((error: unknown) => console.error(error));
