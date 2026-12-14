// Entry point. Modules are initialized here.

import './styles/tokens.css';
import './styles/base.css';
import './styles/sections.css';
import './styles/collage.css';
import './styles/loader.css';
import './styles/motion.css';
import './styles/frames.css';
import './styles/hero-collage.css';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createLoader } from './loader';
import { layers, layerName } from './hero/layers';
import { imageReady, renderHeroCollage, renderSectionPieces } from './hero/collage';
import { initCollageDrop } from './scroll/collageDrop';
import { initSectionDrop } from './scroll/sectionDrop';
import { content, type Lang, type SectionId, type Text } from './content';
import { renderCollage, type Piece } from './collage';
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
import { camName, cctvFrame, filmStrip, receipt, scopeFrame, ticketStub } from './frames';
import { createToc, initToc } from './motion/toc';
import { reducedMotion } from './motion/state';
import type { PatternType } from './gl/patternBackground';

// Language switching comes in stage 6 (SPEC.md 6.5).
const lang: Lang = 'ja';
const t = (text: Text) => text[lang];

// Page order (SPEC.md 3). Labels are numbered in this order.
// History is hidden for now (SPEC.md 5.5).
const order: SectionId[] = ['about', 'strengths', 'skills', 'certifications', 'works', 'making', 'now', 'contact'];

// Background per section (SPEC.md 4.1.1). `dark` switches outline text to white.
// `gl` is the shader pattern that replaces the CSS one when WebGL runs (SPEC.md 6.1.1).
const backgrounds: Record<SectionId, { className: string; dark: boolean; gl?: PatternType }> = {
  about: { className: 'pattern-dots', dark: true, gl: 'dots' },
  strengths: { className: 'pattern-grid', dark: false, gl: 'grid' },
  skills: { className: 'pattern-stripe', dark: true, gl: 'stripe' },
  certifications: { className: 'pattern-ruled', dark: false, gl: 'ruled' },
  history: { className: 'pattern-grid', dark: false, gl: 'grid' },
  works: { className: 'pattern-stripe', dark: true, gl: 'stripe' },
  making: { className: 'pattern-ruled', dark: false, gl: 'ruled' },
  now: { className: 'pattern-dots', dark: true, gl: 'dots' },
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

  const pieces: Piece[] = content.collage[id];
  // Only edge pieces need the band above the sheet; PC-only pieces sit in their own column.
  const hasEdgePieces = pieces.some((piece) => !piece.wide);
  // Hero collage pieces that land in this section, behind everything else (SPEC.md 5.2.1).
  const travel = renderSectionPieces(id);
  const node = el('section', `section ${id} ${className}${hasEdgePieces ? ' has-collage' : ''}`, [
    ...(travel ? [travel] : []),
    outline,
    ...renderCollage(pieces),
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

  // Spec card beside the diorama on wide screens (SPEC.md 5.2). Decoration only.
  const specRows: [string, string][] = [
    ...hero.spec,
    [hero.specLayers, String(layers.length).padStart(2, '0')],
    [hero.specDate, __BUILD_DATE__],
  ];
  const spec = el('div', 'hero__spec', [
    el('p', 'hero__spec-head label', [hero.specTitle]),
    el('dl', 'hero__spec-list', specRows.flatMap(([term, value]) => [el('dt', 'label', [term]), el('dd', 'label', [value])])),
    miniBarcode(meta.ticketNo, 30),
  ]);
  spec.setAttribute('aria-hidden', 'true');
  setDepth(spec, 0.4);

  const node = el('section', 'section hero pattern-grid', [
    words,
    stage,
    el('h1', 'hero__name type-heading', [meta.name]),
    el('p', 'visually-hidden', [t(hero.description)]),
    ...corners,
    spec,
    ...renderCollage(hero.collage),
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

type WorkItem = (typeof content.sections.works.items)[number];

// Case study inside the work dialog, shown as a camera feed (SPEC.md 5.6).
function caseStudy(item: WorkItem, close: () => void): HTMLElement {
  const labels = content.frames.caseStudy;
  const row = (term: string, value: Child[]) => [el('dt', 'label', [term]), el('dd', '', value)];
  const rows = [
    ...row(labels.role, [t(item.role)]),
    ...row(labels.period, [item.period]),
    ...row(labels.tech, [el('span', 'case__tags', item.tech.map((tag) => el('span', 'case__tag label', [tag])))]),
    ...row(labels.problem, [t(item.problem)]),
    ...row(labels.approach, [t(item.approach)]),
    ...row(labels.learned, [t(item.learned)]),
  ];
  if (item.links.length > 0) {
    const links = item.links.map((link) => {
      const a = el('a', '', [link.label]);
      a.setAttribute('href', link.href);
      a.setAttribute('target', '_blank');
      a.setAttribute('rel', 'noopener');
      return a;
    });
    rows.push(...row(labels.links, [el('span', 'case__links', links)]));
  }

  const closeButton = el('button', 'case__close label', ['×']) as HTMLButtonElement;
  closeButton.type = 'button';
  closeButton.setAttribute('aria-label', t(labels.close));
  closeButton.addEventListener('click', close);

  const index = content.sections.works.items.indexOf(item) + 1;
  return cctvFrame(camName(index), [
    closeButton,
    el('h3', 'case__title', [item.title]),
    el('p', 'case__summary', [t(item.summary)]),
    el('dl', 'case__list', rows),
  ], 'div', 'case');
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
      dialog.replaceChildren(caseStudy(item, () => dialog.close()));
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

// Receipt of skills (SPEC.md 5.9)
function renderSkills(): HTMLElement {
  return section('skills', [label('skills'), heading('skills'), receipt(content.sections.skills.groups, lang)]);
}

// Ticket stubs (SPEC.md 5.10)
function renderCertifications(): HTMLElement {
  const { items } = content.sections.certifications;
  const tickets = items.map((item, i) => ticketStub(item.name, t(item.score), item.date, i + 1));
  return section('certifications', [label('certifications'), heading('certifications'), el('ul', 'tickets', tickets)]);
}

// How the site was made, as a vertical film (SPEC.md 5.11)
function renderMaking(): HTMLElement {
  const { steps } = content.sections.making;
  const frames = steps.map((step) =>
    el('li', 'making__step', [
      el('h3', 'making__heading', [step.heading]),
      el('p', '', [t(step.text)]),
      el('span', 'case__tags', step.tags.map((tag) => el('span', 'case__tag label', [tag]))),
    ]),
  );
  const title = el('li', 'history__title', [label('making'), heading('making')]);
  const film = filmStrip([title, ...frames], false, 'ol', 'making__list');
  film.dataset.paste = '';
  return section('making', [film]);
}

// Two camera feeds, NOW and NEXT (SPEC.md 5.12)
function renderNow(): HTMLElement {
  const { now, next } = content.sections.now;
  const { nowNext } = content.frames;
  const list = (items: typeof now) => el('ul', 'now__list', items.map((item) => el('li', '', [t(item)])));
  const feeds = el('div', 'now__feeds', [
    cctvFrame(nowNext.now, [el('h3', 'now__heading', [nowNext.now]), list(now)], 'div', 'now__feed'),
    cctvFrame(nowNext.next, [el('h3', 'now__heading', [nowNext.next]), list(next)], 'div', 'now__feed', true),
  ]);
  return section('now', [el('div', 'monitor', [label('now'), heading('now'), feeds])]);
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
  skills: renderSkills,
  certifications: renderCertifications,
  history: renderHistory,
  works: renderWorks,
  making: renderMaking,
  now: renderNow,
  contact: renderContact,
};

document.documentElement.lang = lang;
renderHeader();
const heroNode = renderHero();
document
  .querySelector<HTMLElement>('#app')!
  .append(heroNode, ...order.flatMap((id) => [renderBand(), renderers[id]()]));

// Hero collage (SPEC.md 5.2.1): laid over the hero, or a still section before it without motion.
const heroCollage = renderHeroCollage(lang);
if (reducedMotion) {
  heroCollage.root.classList.add('hero-collage--static');
  heroNode.before(heroCollage.root);
} else {
  heroNode.append(heroCollage.root);
}
renderFooter();

// The table of contents sits outside <main> so the opening's scale does not move it.
const toc = createToc(order, lang);
document.querySelector('#app')!.before(toc);
initToc(toc, order);

initReveal();
initParallax();
initSectionDrop();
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
// Items: three.js + fonts + every diorama layer + every collage image.
const loader = createLoader({ reducedMotion, expectedItems: layers.length + 2 + heroCollage.images.length });
heroCollage.images.forEach((img) => {
  void loader.track(layerName(img.src.split('/').pop() ?? img.src), imageReady(img)).catch(() => undefined);
});

// three.js is split out so the loading screen shows first. Downloading it counts as one item,
// and the diorama starts its texture loads before that item ends, so onLoad cannot fire early.
const diorama = loader.track(
  'three.js',
  import('./hero/diorama').then(({ createDiorama }) =>
    createDiorama(document.querySelector<HTMLElement>('#hero-stage')!, loader.manager, { reducedMotion }),
  ),
);

// Always open at the top, with the hero collage whole: the browser's scroll restoration would
// otherwise reopen the page halfway through the drop (SPEC.md 5.2.1). ScrollTrigger keeps its own
// copy of the setting, so it is set through ScrollTrigger. Links to a section still work.
ScrollTrigger.clearScrollMemory('manual');

void Promise.all([diorama, loader.done]).then(([hero]) => {
  if (!location.hash) window.scrollTo(0, 0);
  let syncDrop = () => {};
  if (reducedMotion) {
    hero.start();
  } else {
    // The diorama plays its intro once the collage has fallen away (SPEC.md 5.2.1).
    syncDrop = initCollageDrop(heroNode, heroCollage, () => hero.start());
  }
  // Scrolling was locked while loading, so positions may need recalculating.
  ScrollTrigger.refresh();
  // iOS may still hold the restored position for a frame: go to the top again, re-measure, and
  // snap the drop to where the page really is (SPEC.md 5.2.1).
  const backToTop = () => {
    if (!location.hash) window.scrollTo(0, 0);
    ScrollTrigger.refresh();
    syncDrop();
  };
  requestAnimationFrame(() => requestAnimationFrame(backToTop));
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) backToTop();
  });
  initScramble();
  initTyping();
}).catch((error: unknown) => console.error(error));
