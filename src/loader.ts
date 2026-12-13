// Loading screen (SPEC.md 5.0). The percentage is the real progress of LoadingManager:
// the 3D engine, every diorama layer and the web fonts. Loading always happens, even with reduced motion.
// LoadingManager is imported from its own file so this screen shows before the rest of three.js arrives.
import { LoadingManager } from 'three/src/loaders/LoadingManager.js';
import { gsap } from 'gsap';
import { content } from './content';
import { el } from './dom';
import { layerName } from './hero/layers';
import { playOpening, showFrame } from './motion/opening';

const VISITED_KEY = 'visited';
const MIN_DURATION_MS = 1200;
// Fast blink of the full bar before the opening (SPEC.md 6.2.9).
const COMPLETE_BLINK_MS = 400;
// Pseudo URLs for work that is not a file load but still counts as one item.
const ITEM_PREFIX = 'item://';

interface Options {
  reducedMotion: boolean;
  // Items known up front. Some loads start late (after three.js arrives), and without this
  // the total would grow mid-way and the percentage would jump backwards.
  expectedItems: number;
}

export interface Loader {
  manager: LoadingManager;
  // Counts a promise as one loading item, printed under `name`.
  track<T>(name: string, promise: Promise<T>): Promise<T>;
  // Resolves once the loading screen is gone.
  done: Promise<void>;
}

function readVisited(): boolean {
  try {
    return localStorage.getItem(VISITED_KEY) === '1';
  } catch {
    return false;
  }
}

function writeVisited(): void {
  try {
    localStorage.setItem(VISITED_KEY, '1');
  } catch {
    // Storage can be blocked (private mode). The next visit just plays the full version again.
  }
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function createLoader({ reducedMotion, expectedItems }: Options): Loader {
  const { loading } = content;
  const firstVisit = !readVisited();
  // The receipt printing only plays on the first visit and with motion allowed.
  const printing = firstVisit && !reducedMotion;
  const startedAt = performance.now();

  const percent = el('span', 'loader__percent', ['0%']);
  const bar = el('div', 'loader__bar', [el('div', 'loader__bar-fill')]);
  bar.setAttribute('role', 'progressbar');
  bar.setAttribute('aria-label', loading.title);
  bar.setAttribute('aria-valuemin', '0');
  bar.setAttribute('aria-valuemax', '100');
  bar.setAttribute('aria-valuenow', '0');

  const lines = el('ol', 'loader__lines');
  const receipt = el('div', 'loader__receipt', [
    el('p', 'loader__head label', [loading.receiptHead]),
    el('p', 'loader__title', [`${loading.title} `, percent]),
    bar,
    lines,
    el('p', 'loader__foot label', [loading.receiptFoot]),
  ]);
  const root = el('div', `loader${printing ? ' loader--printing' : ''}`, [receipt]);
  document.body.append(root);
  document.documentElement.classList.add('is-loading');

  // The number eases toward the real progress instead of jumping (SPEC.md 6.2.9).
  let target = 0;
  const shown = { value: 0 };
  const render = () => {
    const value = Math.round(shown.value);
    percent.textContent = `${value}%`;
    bar.setAttribute('aria-valuenow', String(value));
    root.style.setProperty('--progress', String(shown.value / 100));
  };
  let tween: gsap.core.Tween | null = null;
  const setProgress = (loaded: number, total: number) => {
    target = Math.max(target, Math.round((loaded / Math.max(total, expectedItems)) * 100));
    tween = gsap.to(shown, {
      value: target,
      duration: reducedMotion ? 0 : 0.4,
      ease: 'power2.out',
      overwrite: true,
      onUpdate: render,
    });
  };

  const print = (name: string, status: string) => {
    if (!printing) return;
    lines.append(el('li', 'loader__line label', [el('span', '', [name]), el('span', '', [status])]));
  };

  let resolveDone: () => void;
  const done = new Promise<void>((resolve) => (resolveDone = resolve));

  const finish = async () => {
    if (printing) await wait(Math.max(0, MIN_DURATION_MS - (performance.now() - startedAt)));
    // Let the number reach 100% before anything else happens.
    if (tween) await tween;
    if (!reducedMotion) {
      root.classList.add('is-complete');
      await wait(COMPLETE_BLINK_MS);
    }
    writeVisited();
    document.documentElement.classList.remove('is-loading');

    if (reducedMotion) {
      showFrame();
    } else {
      // The receipt becomes the page frame (SPEC.md 6.1.2), so hide it before the frame takes over.
      const from = receipt.getBoundingClientRect();
      receipt.style.visibility = 'hidden';
      await playOpening(from, root);
    }
    root.remove();
    resolveDone();
  };

  const failed = new Set<string>();
  const manager = new LoadingManager();
  manager.onProgress = (url, loaded, total) => {
    setProgress(loaded, total);
    const name = url.startsWith(ITEM_PREFIX) ? url.slice(ITEM_PREFIX.length) : layerName(url.split('/').pop() ?? url);
    print(name, failed.has(url) ? loading.ng : loading.ok);
  };
  manager.onError = (url) => {
    // Keep going: the item still counts as finished and is printed as NG.
    failed.add(url);
    console.error(`Failed to load ${url}`);
  };
  manager.onLoad = () => {
    setProgress(1, 1);
    void finish();
  };

  const track = <T>(name: string, promise: Promise<T>): Promise<T> => {
    const item = `${ITEM_PREFIX}${name}`;
    manager.itemStart(item);
    promise.then(
      () => manager.itemEnd(item),
      () => {
        manager.itemError(item);
        manager.itemEnd(item);
      },
    );
    return promise;
  };

  void track('fonts', document.fonts.ready);

  return { manager, track, done };
}
