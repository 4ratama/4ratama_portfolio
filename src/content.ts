// All copy lives here, in Japanese and English. Everything is placeholder for now.
// Do not put personal details here until they are final: this file is public.

export type Lang = 'ja' | 'en';
export type Text = Record<Lang, string>;

export type SectionId = 'about' | 'strengths' | 'history' | 'works' | 'contact';

export const content = {
  meta: {
    ticketNo: 'No.000126',
    name: '4RATAMA',
  },

  // History is optional (SPEC.md 5.5), so it is not in the menu yet.
  nav: ['about', 'strengths', 'works', 'contact'] as SectionId[],

  band: 'SELF INTRODUCTION ✳ 2026 ✳ 4RATAMA ✳ ',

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

  footer: {
    copyright: '© 2026 4ratama',
  },
};
