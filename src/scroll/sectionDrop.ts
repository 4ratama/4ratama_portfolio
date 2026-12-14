// Collage pieces scattered from the hero drop into their sections and pile up, using a physics
// world per section (Planck.js). The floor is the section's bottom, the walls are its sides, and
// on mouse devices the pointer is a small body that pushes pieces around (SPEC.md 5.2.1).
import { Circle, Edge, Polygon, Vec2, World, type Body } from 'planck';
import { gsap } from 'gsap';
import { canAnimate, motion, reducedMotion } from '../motion/state';

// Pixels per metre is 100: the simulation runs in metres for stable numbers.
const SCALE = 0.01;
const GRAVITY = 20;
// Drop when the section's top is 30% up from the bottom of the screen.
const TRIGGER_AT = 0.7;
const POINTER_RADIUS = 24;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

interface Piece {
  el: HTMLElement;
  body: Body;
  w: number;
  h: number;
}

// Octagon: a box with its corners cut, so pieces tip and slide over each other naturally.
function octagon(hw: number, hh: number): Polygon {
  const cx = hw * 0.3;
  const cy = hh * 0.3;
  return new Polygon([
    new Vec2(-hw + cx, -hh), new Vec2(hw - cx, -hh), new Vec2(hw, -hh + cy), new Vec2(hw, hh - cy),
    new Vec2(hw - cx, hh), new Vec2(-hw + cx, hh), new Vec2(-hw, hh - cy), new Vec2(-hw, -hh + cy),
  ]);
}

function loaded(img: HTMLImageElement): Promise<void> {
  if (img.complete && img.naturalWidth > 0) return Promise.resolve();
  img.loading = 'eager';
  return new Promise((resolve) => {
    img.addEventListener('load', () => resolve(), { once: true });
    img.addEventListener('error', () => resolve(), { once: true });
  });
}

class SectionWorld {
  private world: World | null = null;
  private pieces: Piece[] = [];
  private pointer: Body | null = null;
  private pointerPx = { x: -9999, y: -9999, vx: 0, vy: 0 };
  private width = 0;
  private height = 0;
  onScreen = false;
  private section: HTMLElement;
  private layer: HTMLElement;

  constructor(section: HTMLElement, layer: HTMLElement) {
    this.section = section;
    this.layer = layer;
  }

  async drop(): Promise<void> {
    const els = [...this.layer.children] as HTMLElement[];
    await Promise.all(els.map((el) => loaded(el.querySelector('img')!)));
    // Sizes are read in the normal layout, before physics mode moves the pieces.
    const sizes = els.map((el) => ({ w: el.offsetWidth, h: el.offsetHeight }));
    this.layer.classList.add('travel--physics');
    this.build(els, sizes);
  }

  // Rebuild from scratch and drop again, for a new section width.
  async reset(): Promise<void> {
    if (!this.world) return;
    this.world = null;
    this.pieces = [];
    this.layer.classList.remove('travel--physics');
    [...this.layer.children].forEach((el) => {
      (el as HTMLElement).style.transform = '';
      el.classList.remove('is-dropped');
    });
    await this.drop();
  }

  private build(els: HTMLElement[], sizes: { w: number; h: number }[]): void {
    this.width = this.section.clientWidth;
    this.height = this.section.clientHeight;
    const world = new World({ gravity: new Vec2(0, GRAVITY) });
    const W = this.width * SCALE;
    const H = this.height * SCALE;

    const bounds = world.createBody({ type: 'static' });
    bounds.createFixture(new Edge(new Vec2(-W, H), new Vec2(2 * W, H)), { friction: 0.6 });
    bounds.createFixture(new Edge(new Vec2(0, -10 * H), new Vec2(0, H)), { friction: 0.2 });
    bounds.createFixture(new Edge(new Vec2(W, -10 * H), new Vec2(W, H)), { friction: 0.2 });

    this.pieces = els.map((el, i) => {
      const { w, h } = sizes[i];
      // Spread evenly across the whole width with a little jitter, kept inside the walls.
      const jitter = (Math.sin((i + 1) * 12.9898) * 43758.5453) % 1;
      const slot = this.width * ((i + 0.5) / els.length) + jitter * this.width * 0.08;
      const x = Math.min(this.width - w / 2, Math.max(w / 2, slot));
      // Staggered heights above the section, so they fall one after another.
      const y = -h - 120 - i * 220;
      const body = world.createDynamicBody({
        position: new Vec2(x * SCALE, y * SCALE),
        angle: (Number(el.dataset.rot ?? 0) * Math.PI) / 180,
      });
      body.createFixture(octagon((w * SCALE) / 2, (h * SCALE) / 2), { density: 1, friction: 0.4, restitution: 0.35 });
      el.classList.add('is-dropped');
      return { el, body, w, h };
    });

    if (finePointer.matches) {
      this.pointer = world.createKinematicBody({ position: new Vec2(-100, -100) });
      this.pointer.createFixture(new Circle(POINTER_RADIUS * SCALE), { friction: 0.1, restitution: 0.4 });
    }
    this.world = world;
    this.draw();
  }

  pointerMove(clientX: number, clientY: number, dt: number): void {
    const rect = this.section.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    if (dt > 0 && this.pointerPx.x > -9999) {
      this.pointerPx.vx = (x - this.pointerPx.x) / dt;
      this.pointerPx.vy = (y - this.pointerPx.y) / dt;
    }
    this.pointerPx.x = x;
    this.pointerPx.y = y;
  }

  step(dt: number): void {
    if (!this.world || !this.onScreen) return;
    if (this.pointer) {
      this.pointer.setPosition(new Vec2(this.pointerPx.x * SCALE, this.pointerPx.y * SCALE));
      this.pointer.setLinearVelocity(new Vec2(this.pointerPx.vx * SCALE, this.pointerPx.vy * SCALE));
      this.pointerPx.vx *= 0.8;
      this.pointerPx.vy *= 0.8;
    }
    this.world.step(Math.min(dt, 1 / 30), 8, 3);
    this.draw();
  }

  private draw(): void {
    this.pieces.forEach(({ el, body, w, h }) => {
      const p = body.getPosition();
      el.style.transform = `translate(${p.x / SCALE - w / 2}px, ${p.y / SCALE - h / 2}px) rotate(${body.getAngle()}rad)`;
    });
  }

  get active(): boolean {
    return this.world !== null;
  }

  get sectionWidth(): number {
    return this.width;
  }
}

export function initSectionDrop(): void {
  // Reduced motion: the pieces stay at their spots in the normal layout (SPEC.md 5.2.1).
  if (reducedMotion) return;

  const worlds = new Map<HTMLElement, SectionWorld>();
  document.querySelectorAll<HTMLElement>('.travel').forEach((layer) => {
    const section = layer.parentElement;
    if (section) worlds.set(section, new SectionWorld(section, layer));
  });
  if (worlds.size === 0) return;

  // Drop once, when the section's top reaches the trigger line.
  const trigger = new IntersectionObserver(
    (entries) => {
      entries.forEach(({ target, isIntersecting }) => {
        if (!isIntersecting) return;
        trigger.unobserve(target);
        // Paused before the drop: the pieces just stay at their spots.
        if (!canAnimate()) return;
        void worlds.get(target as HTMLElement)!.drop();
      });
    },
    { rootMargin: `0px 0px -${Math.round((1 - TRIGGER_AT) * 100)}% 0px` },
  );

  // Simulate only sections near the screen.
  const near = new IntersectionObserver(
    (entries) => {
      entries.forEach(({ target, isIntersecting }) => {
        worlds.get(target as HTMLElement)!.onScreen = isIntersecting;
      });
    },
    { rootMargin: '30% 0px' },
  );

  // A new section width drops the pieces again.
  const resize = new ResizeObserver((entries) => {
    entries.forEach(({ target }) => {
      const w = worlds.get(target as HTMLElement);
      if (w?.active && Math.abs((target as HTMLElement).clientWidth - w.sectionWidth) > 1) void w.reset();
    });
  });

  worlds.forEach((_, section) => {
    trigger.observe(section);
    near.observe(section);
    resize.observe(section);
  });

  let lastMove = performance.now();
  if (finePointer.matches) {
    window.addEventListener(
      'pointermove',
      (event) => {
        const now = performance.now();
        const dt = (now - lastMove) / 1000;
        lastMove = now;
        worlds.forEach((w) => {
          if (w.onScreen) w.pointerMove(event.clientX, event.clientY, dt);
        });
      },
      { passive: true },
    );
  }

  // Paused: the simulation stops and the pieces stay where they are.
  gsap.ticker.add((_time, deltaMs) => {
    if (document.hidden || !motion.isPlaying()) return;
    worlds.forEach((w) => w.step(deltaMs / 1000));
  });
}
