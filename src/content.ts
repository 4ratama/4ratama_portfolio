// All copy lives here, in Japanese and English. Everything is placeholder for now.
// Do not put personal details here until they are final: this file is public.
import type { Piece } from './collage';
import type { HeroCollageItem, TravelItem } from './hero/collage';

export type Lang = 'ja' | 'en';
export type Text = Record<Lang, string>;

export type SectionId =
  | 'about'
  | 'strengths'
  | 'skills'
  | 'certifications'
  | 'history'
  | 'works'
  | 'making'
  | 'now'
  | 'contact';

// Background video files in public/assets/video/ (SPEC.md 6.2.4).
export interface VideoSource {
  mp4: string;
  webm?: string;
  poster: string;
}

export const content = {
  meta: {
    ticketNo: 'No.000126',
    name: '4RATAMA',
  },

  // History is optional (SPEC.md 5.5), so it is not in the menu yet.
  nav: ['about', 'strengths', 'works', 'contact'] as SectionId[],

  // The separator was ✳; changed to ● (SPEC.md 5.8).
  band: 'SELF INTRODUCTION ● 2026 ● 4RATAMA ● ',

  // Play / pause button for automatic animations (SPEC.md 6.1.3)
  motion: {
    toggle: { ja: 'アニメーションを止める', en: 'Stop animations' },
  },

  // Background videos per section, e.g. hero: { mp4: 'hero-loop.mp4', webm: 'hero-loop.webm', poster: 'hero-loop.webp' }.
  // None yet: sections without an entry keep their pattern background.
  videos: {} as Partial<Record<'hero' | SectionId, VideoSource>>,

  // Footer clock (SPEC.md 6.2.11)
  clock: 'LOCAL TIME',

  // Section frames (SPEC.md 6.3). Readouts are decoration.
  frames: {
    scope: {
      readouts: ['ZOOM 8.0×', 'F/5.6', 'DIST 4.2M'],
      focus: 'FOCUS',
    },
    cctv: {
      cam: 'CAM',
      rec: 'REC',
      live: 'LIVE',
    },
    film: {
      edge: '4RATAMA FILM 400 ▶ SAFETY FILM',
    },
    receipt: {
      head: 'SKILL RECEIPT',
      total: 'TOTAL',
      items: 'ITEMS',
      level: { ja: '5段階中', en: 'out of 5' },
    },
    ticket: {
      admit: 'ADMIT ONE',
    },
    nowNext: {
      now: 'NOW',
      next: 'NEXT',
      standby: 'STANDBY',
    },
    caseStudy: {
      role: 'ROLE',
      period: 'PERIOD',
      tech: 'TECH',
      problem: 'PROBLEM',
      approach: 'APPROACH',
      learned: 'LEARNED',
      links: 'LINKS',
      close: { ja: '閉じる', en: 'Close' },
    },
  },

  // Table of contents (SPEC.md 6.2.12)
  toc: {
    heading: 'CONTENTS',
    label: { ja: '目次', en: 'Contents' },
  },

  // Loading receipt (SPEC.md 5.0)
  loading: {
    title: 'NOW LOADING…',
    receiptHead: '4RATAMA PORTFOLIO ✳ RECEIPT',
    receiptFoot: 'THANK YOU FOR VISITING',
    ok: 'OK',
    ng: 'NG',
  },

  hero: {
    words: ['SELF', 'INTRO'],
    corners: ['PORTFOLIO', 'VOL.01', 'PAPER DIORAMA', 'SCROLL ↓'],
    // Text alternative for the 3D hero (SPEC.md 8.4).
    description: {
      ja: '紙の層を重ねてつくった自画像のジオラマ。',
      en: 'A self-portrait diorama made of layered paper.',
    },
    // Spec card beside the diorama on wide screens (SPEC.md 5.2). Layers and date are filled in.
    specTitle: 'SPEC SHEET ✳ VOL.01',
    spec: [
      ['TYPE', 'SELF INTRO'],
      ['FORMAT', 'PAPER DIORAMA'],
      ['SCALE', '1:1'],
    ] as [string, string][],
    specLayers: 'LAYERS',
    specDate: 'DATE',
    // PC-only pieces on the right of the diorama (SPEC.md 4.5).
    collage: [
      { kind: 'poster', tilt: 6, slot: 'slot-hero1', wide: true },
      { kind: 'window', tilt: -3, slot: 'slot-hero2', text: 'README.TXT', note: 'SCROLL TO ENTER ↓', wide: true },
      { kind: 'stamp', tilt: -12, slot: 'slot-hero3', text: 'VOL.01', note: '2026 ✳ 4RATAMA', wide: true },
    ] satisfies Piece[],
  },

  // Hero collage (SPEC.md 5.2.1). One 1440 x 900 picture, back to front.
  // Pieces fall away on scroll, front first, and reveal the diorama behind.
  // Numbers are px on that 1440 x 900 board. `file` is in public/assets/collage/.
  heroCollage: {
    width: 1440,
    height: 900,
    label: 'OSAKA ⇄ WORLD',
    // Plate on the ground below the board, on tall screens only (SPEC.md 5.2.1).
    intro: { label: 'SELF INTRODUCTION — 2026', scroll: 'SCROLL ↓' },
    mask: '××××',
    note: 'OSAKA',
    items: [
      { type: 'circle', x: 1000, y: -10, size: 390, color: 'pink' },
      { type: 'circle', x: 30, y: 70, size: 360, color: 'lime' },
      // Big buildings stand on the same ground line (y = 830, under the band).
      { type: 'piece', goto: { section: 'history', top: 4, right: 8, size: 170, rot: -3 }, file: 'collage-tokyo-tower.webp', x: -190, y: -40, w: 495, flip: true, tone: 'vivid' },
      { type: 'piece', goto: { section: 'works', top: 6, right: 10, size: 140, rot: 5 }, file: 'collage-eiffel-night.webp', x: 300, y: 40, w: 314 },
      { type: 'piece', goto: { section: 'contact', top: 48, right: 2, size: 220, rot: 6 }, file: 'collage-palm.webp', x: 1180, y: 90, w: 424, rot: 4 },
      { type: 'piece', goto: { section: 'history', top: 74, right: 12, size: 190, rot: 0 }, file: 'collage-globe.webp', x: 495, y: 30, w: 450 },
      { type: 'piece', goto: { section: 'contact', top: 30, right: 18, size: 140, rot: -10 }, file: 'collage-moon-hand.webp', x: 880, y: 22, w: 125, rot: -8 },
      { type: 'piece', goto: { section: 'history', top: 48, right: 2, size: 280, rot: 4 }, file: 'collage-torii.webp', x: 110, y: 530, w: 536 },
      { type: 'piece', goto: { section: 'strengths', top: 38, right: 12, size: 190, rot: 5 }, file: 'collage-moai.webp', x: 230, y: 410, w: 274, rot: -2 },
      { type: 'piece', goto: { section: 'certifications', top: 6, right: 4, size: 210, rot: 4 }, file: 'collage-nike.webp', x: 890, y: 40, w: 381, rot: 4 },
      {
        type: 'piece', goto: { section: 'contact', top: 4, right: 4, size: 240, rot: 2 }, file: 'collage-tsutenkaku.webp', x: 950, y: 80, w: 505,
        // Company name on the tower and shop signs are hidden (SPEC.md 5.2.1).
        marks: [
          { kind: 'scribble', x: 47.5, y: 28, w: 10, h: 39, color: 'ink', weight: 10, lines: 26 },
          { kind: 'scribble', x: 48, y: 29, w: 9, h: 37, color: 'ink', weight: 7, lines: 18, rot: 3 },
          { kind: 'scribble', x: 47, y: 30, w: 11, h: 35, color: 'pink', weight: 4, lines: 10, rot: -2 },
          { kind: 'note', x: 5, y: 40, w: 22, h: 20, rot: -6 },
          { kind: 'mask', x: 64, y: 60, rot: 84, color: 'pink', size: 14 },
        ],
      },
      { type: 'piece', goto: { section: 'contact', top: 74, right: 8, size: 250, rot: -3 }, file: 'collage-mbs.webp', x: 925, y: 530, w: 383 },
      { type: 'piece', goto: { section: 'skills', top: 4, right: 16, size: 70, rot: 6 }, file: 'collage-signal.webp', x: 985, y: 270, w: 89 },
      { type: 'piece', goto: { section: 'skills', top: 36, right: 3, size: 190, rot: -5 }, file: 'collage-tram.webp', x: 1150, y: 615, w: 188, marks: [{ kind: 'mask', x: 40, y: 12, rot: -4, size: 11 }] },
      // Framed paintings hang from the same top line.
      { type: 'piece', goto: { section: 'about', top: 66, right: 2, size: 240, rot: 4 }, file: 'collage-hands-ring.webp', x: 133, y: 92, w: 360, rot: -3 },
      { type: 'piece', goto: { section: 'about', top: 6, right: 4, size: 170, rot: -6 }, file: 'collage-mona-lisa.webp', x: 225, y: 120, w: 140, rot: -4 },
      { type: 'piece', goto: { section: 'works', top: 38, right: 2, size: 250, rot: -4 }, file: 'collage-tiger.webp', x: 95, y: 372, w: 182, rot: -6 },
      { type: 'piece', goto: { section: 'about', top: 40, right: 14, size: 130, rot: 0 }, file: 'collage-moon.webp', x: 1285, y: 40, w: 140 },
      { type: 'flight' },
      { type: 'ground' },
      { type: 'piece', goto: { section: 'now', top: 10, right: 4, size: 240, rot: -4 }, file: 'collage-suitcase.webp', x: 470, y: 160, w: 503, lowAngle: true },
      // Front row stands on the bottom line (y = 885).
      { type: 'piece', goto: { section: 'works', top: 68, right: 8, size: 190, rot: 3 }, file: 'collage-statue.webp', x: 0, y: 545, w: 252, rot: -2, tone: 'warm' },
      { type: 'piece', goto: { section: 'strengths', top: 8, right: 3, size: 230, rot: -4 }, file: 'collage-lion.webp', x: 190, y: 715, w: 202 },
      { type: 'piece', goto: { section: 'strengths', top: 68, right: 2, size: 160, rot: -3 }, file: 'collage-bust.webp', x: 345, y: 645, w: 162 },
      { type: 'piece', goto: { section: 'skills', top: 70, right: 8, size: 250, rot: 3 }, file: 'collage-car.webp', x: 945, y: 720, w: 242, marks: [{ kind: 'note', x: 40, y: 12, w: 46, h: 20, rot: -4, mask: true }] },
      // Scraps pouring out of the Merlion's mouth.
      { type: 'stream' },
      { type: 'piece', goto: { section: 'certifications', top: 72, right: 6, size: 100, rot: 8 }, file: 'collage-eye.webp', x: 1150, y: 425, w: 74, rot: -12 },
      { type: 'piece', goto: { section: 'making', top: 10, right: 8, size: 200, rot: 6 }, file: 'collage-latte.webp', x: 1078, y: 380, w: 80, rot: 18 },
      { type: 'piece', goto: { section: 'making', top: 36, right: 3, size: 110, rot: -8 }, file: 'collage-pineapple.webp', x: 985, y: 370, w: 80, rot: -20 },
      { type: 'piece', goto: { section: 'certifications', top: 44, right: 14, size: 170, rot: -12 }, file: 'collage-stone-hand.webp', x: 870, y: 440, w: 120, rot: -28 },
      { type: 'piece', goto: { section: 'making', top: 66, right: 6, size: 230, rot: -10 }, file: 'collage-legs.webp', x: 820, y: 520, w: 150, rot: -30 },
      { type: 'mask', x: 1050, y: 475, rot: 14 },
      { type: 'piece', goto: { section: 'now', top: 56, right: 8, size: 170, rot: 5 }, file: 'collage-merlion.webp', x: 1200, y: 445, w: 235 },
      { type: 'label', x: 505, y: 600, rot: -7 },
      { type: 'plane', x: 250, y: 85, size: 130, rot: -22 },
    ] satisfies HeroCollageItem[],
  },

  // Pieces that only appear in the sections, not in the hero collage (SPEC.md 5.2.1).
  travelExtras: [
    { file: 'collage-sunflowers.webp', goto: { section: 'about', top: 40, right: 30, size: 200, rot: 5 } },
    { file: 'collage-bocca.webp', goto: { section: 'strengths', top: 40, right: 24, size: 210, rot: -4 } },
    { file: 'collage-ship-a.webp', goto: { section: 'skills', top: 40, right: 20, size: 260, rot: 3 } },
    { file: 'collage-seal.webp', goto: { section: 'skills', top: 10, right: 52, size: 200, rot: -6 } },
    { file: 'collage-jellyfish.webp', goto: { section: 'certifications', top: 40, right: 26, size: 190, rot: 4 } },
    { file: 'collage-parliament.webp', goto: { section: 'history', top: 40, right: 22, size: 300, rot: -3 } },
    { file: 'collage-supertree.webp', goto: { section: 'works', top: 40, right: 24, size: 180, rot: -5 } },
    { file: 'collage-crucifix.webp', goto: { section: 'works', top: 4, right: 52, size: 130, rot: 6 } },
    { file: 'collage-straw-hat.webp', goto: { section: 'making', top: 40, right: 30, size: 230, rot: -4 } },
    { file: 'collage-hawaii.webp', goto: { section: 'now', top: 40, right: 30, size: 280, rot: 3 } },
    { file: 'collage-fireworks.webp', goto: { section: 'now', top: 6, right: 34, size: 200, rot: -5 } },
    { file: 'collage-enoshima.webp', goto: { section: 'contact', top: 40, right: 30, size: 260, rot: -4 } },
  ] satisfies TravelItem[],

  sections: {
    about: {
      title: 'About',
      catch: { ja: 'ここにキャッチコピーが入ります。', en: 'Catchphrase goes here.' },
      body: {
        ja: '紹介文の1行目が入ります。\n紹介文の2行目が入ります。\n紹介文の3行目が入ります。',
        en: 'First line of the introduction.\nSecond line of the introduction.\nThird line of the introduction.',
      },
    },
    strengths: {
      title: 'Strengths',
      items: [1, 2, 3].map((n) => ({
        heading: `STRENGTH ${n}`,
        description: { ja: `強み${n}の説明が入ります。`, en: `Description of strength ${n}.` },
        basis: { ja: `根拠${n}`, en: `Basis ${n}` },
      })),
    },
    // Receipt of skills (SPEC.md 5.9). Level is 1–5.
    skills: {
      title: 'Skills',
      groups: [
        { name: 'WEB', items: [{ name: 'SKILL A', level: 4 }, { name: 'SKILL B', level: 3 }, { name: 'SKILL C', level: 3 }] },
        { name: 'PROGRAMMING', items: [{ name: 'SKILL D', level: 3 }, { name: 'SKILL E', level: 2 }] },
        { name: 'TOOLS', items: [{ name: 'SKILL F', level: 4 }, { name: 'SKILL G', level: 3 }] },
      ],
    },
    // Ticket stubs (SPEC.md 5.10)
    certifications: {
      title: 'Certifications',
      items: [1, 2, 3].map((n) => ({
        name: `CERTIFICATE ${n}`,
        score: { ja: `級・スコア${n}`, en: `Grade / score ${n}` },
        date: '20XX.XX',
      })),
    },
    history: {
      title: 'History',
      items: [
        { date: '20XX.04', text: { ja: '出来事が入ります。', en: 'Event goes here.' } },
        { date: '20XX.04', text: { ja: '出来事が入ります。', en: 'Event goes here.' } },
        { date: '20XX.04', text: { ja: '出来事が入ります。', en: 'Event goes here.' } },
      ],
    },
    works: {
      title: 'Works',
      // Each work opens as a case study (SPEC.md 5.6). Leave `links` empty when there is nothing public.
      items: [1, 2, 3].map((n) => ({
        title: `WORK ${String(n).padStart(2, '0')}`,
        summary: { ja: `作品${n}の概要が入ります。`, en: `Summary of work ${n}.` },
        role: { ja: '役割が入ります。', en: 'Role goes here.' },
        period: '20XX.XX – 20XX.XX',
        tech: ['TECH A', 'TECH B'],
        problem: { ja: '解決したかった課題が入ります。', en: 'The problem it solves.' },
        approach: { ja: '工夫したことが入ります。', en: 'What was done and why.' },
        learned: { ja: '学んだことが入ります。', en: 'What was learned.' },
        links: [] as { label: string; href: string }[],
      })),
    },
    // How this site was made, one film frame per step (SPEC.md 5.11). About the site only.
    making: {
      title: 'Making',
      steps: [
        {
          heading: 'SPEC',
          text: { ja: '仕様書を先に書き、変えるときも仕様から直す。', en: 'Write the spec first, and change it before the code.' },
          tags: ['SPEC.md', 'CLAUDE.md'],
        },
        {
          heading: 'DESIGN',
          text: { ja: '8色と4書体に絞り、コラージュとのぞき窓で組み立てる。', en: 'Eight colors, four typefaces, collage and viewfinders.' },
          tags: ['COLLAGE', 'TYPE'],
        },
        {
          heading: 'BUILD',
          text: { ja: 'フレームワークなしの TypeScript と、AI との共同開発。', en: 'Plain TypeScript, built together with an AI pair.' },
          tags: ['VITE', 'TYPESCRIPT', 'CLAUDE CODE'],
        },
        {
          heading: 'SHADER',
          text: { ja: '背景の歪む模様と紙のジオラマを WebGL で自作。', en: 'Hand-written WebGL for the wobbling patterns and the paper diorama.' },
          tags: ['THREE.JS', 'GLSL'],
        },
        {
          heading: 'SHIP',
          text: { ja: 'ブランチと PR で進め、GitHub Pages に自動で公開。', en: 'Branches and pull requests, deployed to GitHub Pages.' },
          tags: ['GITHUB ACTIONS', 'PAGES'],
        },
      ],
    },
    // Two camera feeds: what is on now, and what comes next (SPEC.md 5.12)
    now: {
      title: 'Now / Next',
      now: [1, 2].map((n) => ({ ja: `今取り組んでいること${n}`, en: `Current focus ${n}` })),
      next: [1, 2].map((n) => ({ ja: `これからの目標${n}`, en: `Next goal ${n}` })),
    },
    contact: {
      title: 'Contact',
      lead: { ja: '連絡先が入ります。', en: 'Contact details go here.' },
      links: [
        { label: 'MAIL', href: '#' },
        { label: 'GITHUB', href: '#' },
      ],
    },
  },

  // Collage pieces around each section (placeholders until stage 5).
  collage: {
    about: [
      { kind: 'polaroid', tilt: -6, slot: 'slot-a1', text: 'ME, 2026', tape: true },
      { kind: 'poster', tilt: 4, slot: 'slot-a2' },
      { kind: 'sticker', tilt: 8, slot: 'slot-a3', text: 'HELLO!', neon: true },
    ],
    strengths: [
      { kind: 'ticket', tilt: -4, slot: 'slot-s1', text: 'ADMIT ONE ✳ NO.02', tape: true, neon: true },
      { kind: 'sticker', tilt: 6, slot: 'slot-s2', text: '×3' },
      { kind: 'window', tilt: -2, slot: 'slot-s3', text: 'NOTICE.TXT', note: "DON'T CLOSE ME" },
    ],
    history: [
      { kind: 'sticker', tilt: -5, slot: 'slot-h1', text: 'SINCE 20XX' },
      { kind: 'window', tilt: -3, slot: 'slot-side2', text: 'LOG.TXT', note: 'REC ▶ 3 EVENTS', wide: true },
      { kind: 'poster', tilt: 5, slot: 'slot-side3', wide: true },
    ],
    works: [
      { kind: 'poster', tilt: 5, slot: 'slot-w1' },
      { kind: 'sticker', tilt: -7, slot: 'slot-w2', text: 'NEW', neon: true },
    ],
    // Pieces marked `wide` fill the decoration column on PC only (SPEC.md 4.5).
    skills: [
      { kind: 'polaroid', tilt: 5, slot: 'slot-side1', text: 'DESK, 2026', tape: true, wide: true },
      { kind: 'stamp', tilt: -10, slot: 'slot-side2', text: 'CHECKED', note: 'SKILL ✳ RECEIPT', wide: true },
      { kind: 'tag', tilt: 4, slot: 'slot-side3', text: 'ITEM ✳ 007', note: 'PRICE: TIME', wide: true },
    ],
    certifications: [
      { kind: 'stamp', tilt: 8, slot: 'slot-side1', text: 'PASSED', note: 'ADMIT ✳ 2026', wide: true },
      { kind: 'tag', tilt: -5, slot: 'slot-side2', text: 'NO.001—003', note: 'KEEP THIS STUB', wide: true },
      { kind: 'sticker', tilt: 6, slot: 'slot-side3', text: 'SCORE', wide: true },
    ],
    making: [
      { kind: 'window', tilt: 3, slot: 'slot-side1', text: 'BUILD.LOG', note: '✓ 5 STEPS DONE', wide: true },
      { kind: 'poster', tilt: -6, slot: 'slot-side2', wide: true },
      { kind: 'stamp', tilt: 10, slot: 'slot-side3', text: 'SHIPPED', note: 'GITHUB ✳ PAGES', wide: true },
      { kind: 'polaroid', tilt: -4, slot: 'slot-side4', text: 'WIP, 2026', tape: true, wide: true },
    ],
    now: [
      { kind: 'stamp', tilt: -8, slot: 'slot-side1', text: 'ON AIR', note: 'NOW ✳ NEXT', wide: true },
      { kind: 'tag', tilt: 5, slot: 'slot-side2', text: 'NEXT STOP', note: '20XX ✳ ?', wide: true },
    ],
    contact: [
      { kind: 'tag', tilt: -6, slot: 'slot-side1', text: 'SEE YOU', note: 'THANK YOU FOR VISITING', wide: true },
    ],
  } satisfies Record<SectionId, Piece[]>,

  footer: {
    copyright: '© 2026 4ratama',
  },
};
