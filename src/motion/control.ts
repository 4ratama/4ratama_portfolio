// Play / pause button with a stopwatch, placed in the header (SPEC.md 6.1.3).
// The stopwatch counts only while playing and continues from where it stopped.
import { el } from '../dom';
import { motion } from './state';

const pad = (n: number) => String(Math.floor(n)).padStart(2, '0');

// HH.MM.SS.cc
export function formatStopwatch(ms: number): string {
  const totalSeconds = ms / 1000;
  const hours = totalSeconds / 3600;
  const minutes = (totalSeconds / 60) % 60;
  const seconds = totalSeconds % 60;
  const centis = (ms / 10) % 100;
  return `${pad(hours)}.${pad(minutes)}.${pad(seconds)}.${pad(centis)}`;
}

export function createMotionControl(label: string): HTMLElement {
  const icon = el('span', 'motion-control__icon');
  icon.setAttribute('aria-hidden', 'true');
  const time = el('span', 'motion-control__time', [formatStopwatch(0)]);
  time.setAttribute('aria-hidden', 'true');

  const button = el('button', 'motion-control label', [icon, time]) as HTMLButtonElement;
  button.type = 'button';
  // The button means "stop animations": pressed while paused.
  button.setAttribute('aria-label', label);

  let elapsed = 0;
  let startedAt = 0;
  let frame = 0;

  const draw = () => {
    time.textContent = formatStopwatch(elapsed + (performance.now() - startedAt));
    frame = requestAnimationFrame(draw);
  };

  const sync = () => {
    const playing = motion.isPlaying();
    button.setAttribute('aria-pressed', String(!playing));
    icon.textContent = playing ? '❚❚' : '▶';
    cancelAnimationFrame(frame);
    if (playing) {
      startedAt = performance.now();
      frame = requestAnimationFrame(draw);
    }
  };

  motion.subscribe((state) => {
    // Bank the running time before stopping.
    if (state === 'paused') elapsed += performance.now() - startedAt;
    sync();
  });
  button.addEventListener('click', () => motion.toggle());
  sync();

  return button;
}
