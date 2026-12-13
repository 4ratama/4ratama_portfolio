# 4ratama_portfolio

自己紹介ポートフォリオサイト。仕様はすべて `SPEC.md` にある。実装の前に該当する節を読むこと。

経歴・趣味などの個人情報は `PRIVATE.md` にある（`.gitignore` で除外。リポジトリは PUBLIC）。個人情報は `SPEC.md`・`CLAUDE.md`・コミットメッセージ・PR に書かない。

## 技術スタック

- Vite + TypeScript（フレームワークなし）
- Three.js（ヒーローの紙のジオラマと、ローディングの読み込み率）
- GSAP + ScrollTrigger（スクロール連動）
- Planck.js（ヒーローから散らばった素材が各セクションに落ちて積み重なる物理演算。SPEC.md 5.2.1）
- Google Fonts: Archivo Black / Space Mono / Zen Kaku Gothic New / Shippori Mincho B1
- ホスティング: GitHub Pages（`base: '/4ratama_portfolio/'`）

上記以外のライブラリ・パッケージは、追加する前に必ず確認する。

## コマンド（PowerShell）

```powershell
npm install
npm run dev
npm run build
npm run preview
```

## 構成

- `src/main.ts` … エントリー
- `src/loader.ts` … ローディング（`LoadingManager` の読み込み率、レシートの印字）
- `public/assets/diorama/` … ジオラマの層。段階5までは仮の SVG（`diorama-XX-*.svg`）。実素材は同じ名前の `.webp` に置き換え、`src/hero/layers.ts` の拡張子を変える
- `src/hero/` … ジオラマ（`diorama.ts` / `tilt.ts` / `interact.ts`）。ヒーローのコラージュは `collage.ts`（SPEC.md 5.2.1。配置は `content.ts` の `heroCollage`、素材は `public/assets/collage/collage-*.webp`）
- `src/scroll/` … スクロール演出（`heroZoom.ts` / `reveal.ts` / `parallax.ts` / `collageDrop.ts`。コラージュがまとまって落ちてジオラマが現れる / `sectionDrop.ts`。散らばった素材が各セクションに物理演算で落ちて積み重なる）
- `src/motion/` … 追加の動き（SPEC.md 6.1）。`state.ts` は再生・一時停止の状態（`<html data-motion>`）、`control.ts` はヘッダーのボタンとストップウォッチ、`opening.ts` はオープニングと外枠、`scramble.ts` / `idle.ts` / `glitch.ts`。6.2 の小さな工夫は `typing.ts`（見出しのタイプ表示・バーコード）、`scan.ts`（スキャンライン）、`video.ts`（背景動画）、`stickerPush.ts`、`navCurrent.ts`、`clock.ts`、`toc.ts`（目次と現在地の矢印）
- `src/gl/patternBackground.ts` … 背景の模様のシェーダーとマウスのレンズ（セクションごとのキャンバス。画面の近くのものだけ作り、WebGL のコンテキストはジオラマと合わせて同時に4つまで）
- `src/styles/motion.css` … 6.1 の動きのスタイル
- `src/frames.ts` / `src/styles/frames.css` … セクションの見せ方（SPEC.md 6.3。スコープ・防犯カメラ・フィルム）。動きは `src/motion/frames.ts`。画面全体ののぞき窓は `src/motion/viewfinder.ts`（6.3.1）
- `src/content.ts` … 文章データ（日・英）とコラージュの紙片の配置
- `src/collage.ts` … コラージュの紙片（ポラロイド・ポスター片・ステッカー・チケット）の生成
- `src/dom.ts` … DOM 生成の小さなヘルパー
- `src/styles/collage.css` … 紙片・テープ・ネオンのスタイル
- `src/styles/hero-collage.css` … ヒーローのコラージュ（SPEC.md 5.2.1）
- `src/styles/tokens.css` … 色・フォント・余白の変数
- `public/assets/` … 画像素材（`diorama/` `photos/` `paper/` `stickers/` `doodles/`）。背景動画は `video/`（設定は `content.ts` の `videos`）

## ルール

- 色・フォントは `tokens.css` の変数だけを使う。値を直接書かない（色は SPEC.md 4.2 の8色のみ）。
- 文章は `content.ts` に置き、コンポーネントに直接書かない。
- 素材のファイル名は小文字の英数字とハイフンのみ（例: `diorama-01-back-paper.webp`）。
- `prefers-reduced-motion` への対応を、動きを追加するたびに入れる。
- 自動で動き続ける演出は、`canAnimate()`（`src/motion/state.ts`）か CSS の `[data-motion='playing']` で、一時停止に従わせる。
- 仕様を変えるときは、先に `SPEC.md` を更新してから実装する。
- ブランチを切って作業し、PR を作る。main へ直接 push しない（例外はリポジトリ作成直後の初回コミット1回のみ。SPEC.md 9.2）。
- コード内コメントとコミットメッセージは英語。
