// Global play / pause state for automatic animations (SPEC.md 6.1.3).
// Paused stops everything that moves on its own; scroll-driven motion keeps working.
// The state is mirrored to <html data-motion="playing|paused"> so CSS can react to it.

export type MotionState = 'playing' | 'paused';

const STORAGE_KEY = 'motion';

export const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function readStored(): MotionState | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === 'playing' || value === 'paused' ? value : null;
  } catch {
    return null;
  }
}

function writeStored(value: MotionState): void {
  try {
    localStorage.setItem(STORAGE_KEY, value);
  } catch {
    // Storage can be blocked (private mode). The choice then lasts only for this visit.
  }
}

type Listener = (state: MotionState) => void;
const listeners = new Set<Listener>();

// Reduced motion always starts paused, whatever was stored.
let current: MotionState = reducedMotion ? 'paused' : (readStored() ?? 'playing');
document.documentElement.dataset.motion = current;

export const motion = {
  get state(): MotionState {
    return current;
  },

  isPlaying(): boolean {
    return current === 'playing';
  },

  set(next: MotionState): void {
    if (next === current) return;
    current = next;
    document.documentElement.dataset.motion = next;
    writeStored(next);
    listeners.forEach((listener) => listener(next));
  },

  toggle(): void {
    motion.set(current === 'playing' ? 'paused' : 'playing');
  },

  // Returns an unsubscribe function.
  subscribe(listener: Listener): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};

// Automatic animations run only when the user allows motion and has not paused it.
export const canAnimate = () => !reducedMotion && motion.isPlaying();
