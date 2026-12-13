// All copy lives here, in Japanese and English. Everything is placeholder for now.
// Do not put personal details here until they are final: this file is public.
import type { Piece } from './collage';

export type Lang = 'ja' | 'en';
export type Text = Record<Lang, string>;

export type SectionId = 'about' | 'strengths' | 'history' | 'works' | 'contact';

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
      items: [1, 2, 3].map((n) => ({
        title: `WORK ${String(n).padStart(2, '0')}`,
        summary: { ja: `作品${n}の概要が入ります。`, en: `Summary of work ${n}.` },
      })),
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
    history: [{ kind: 'sticker', tilt: -5, slot: 'slot-h1', text: 'SINCE 20XX' }],
    works: [
      { kind: 'poster', tilt: 5, slot: 'slot-w1' },
      { kind: 'sticker', tilt: -7, slot: 'slot-w2', text: 'NEW', neon: true },
    ],
    contact: [],
  } satisfies Record<SectionId, Piece[]>,

  footer: {
    copyright: '© 2026 4ratama',
  },
};
