// Background videos (SPEC.md 6.2.4). Set per section in content.ts (`videos`).
// Muted loops that play only while on screen and while motion is playing.
// With reduced motion they never play and the poster image is shown instead.
import { content, type VideoSource } from '../content';
import { canAnimate, motion, reducedMotion } from './state';
import { setupScan } from './scan';

const assetUrl = (file: string) => `${import.meta.env.BASE_URL}assets/video/${file}`;

function createVideo(source: VideoSource): { frame: HTMLElement; video: HTMLVideoElement } {
  const video = document.createElement('video');
  video.className = 'section-video__media';
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  video.preload = reducedMotion ? 'none' : 'metadata';
  video.poster = assetUrl(source.poster);
  video.setAttribute('aria-hidden', 'true');
  video.tabIndex = -1;

  // WebM first (smaller), MP4 as the fallback every browser plays.
  for (const [file, type] of [
    [source.webm, 'video/webm'],
    [source.mp4, 'video/mp4'],
  ] as const) {
    if (!file) continue;
    const element = document.createElement('source');
    element.src = assetUrl(file);
    element.type = type;
    video.append(element);
  }

  const frame = document.createElement('div');
  frame.className = 'section-video scan';
  frame.append(video);
  return { frame, video };
}

export function initVideos(): void {
  const entries = Object.entries(content.videos) as [string, VideoSource][];
  if (entries.length === 0) return;

  const players: { frame: HTMLElement; video: HTMLVideoElement; inView: boolean }[] = [];

  const update = (player: (typeof players)[number]) => {
    if (player.inView && canAnimate()) {
      // Autoplay can still be refused (e.g. low-power mode); the poster then stays.
      player.video.play().catch(() => {});
    } else {
      player.video.pause();
    }
  };

  const observer = new IntersectionObserver((records) => {
    records.forEach((record) => {
      const player = players.find((p) => p.frame === record.target);
      if (!player) return;
      player.inView = record.isIntersecting;
      update(player);
    });
  });

  for (const [id, source] of entries) {
    const section = document.getElementById(id);
    if (!section) continue;
    const { frame, video } = createVideo(source);
    section.prepend(frame);
    section.classList.add('has-video');
    setupScan(frame);
    const player = { frame, video, inView: false };
    players.push(player);
    observer.observe(frame);
  }

  motion.subscribe(() => players.forEach(update));
}
