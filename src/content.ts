// All copy lives here, in Japanese and English. Everything is placeholder for now.
// Do not put personal details here until they are final: this file is public.
import type { Piece } from './collage';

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
