// Animated section backgrounds (SPEC.md 6.1.1): grid, dots, stripes and ruled lines, drawn by a
// shader whose lines wobble slowly with noise. The section edges stay still.
//
// Each section gets its own canvas inside it, so the pattern scrolls with the page. A single fixed
// canvas lagged one frame behind native scrolling and made the background flicker, mostly on phones.
// Canvases exist only for sections near the screen (WebGL contexts are limited), and the CSS pattern
// stays underneath, so creating or dropping a canvas never shows a gap.
// Without WebGL or with reduced motion this module is not used and the CSS patterns stay.
import { Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, Vector3, WebGLRenderer } from 'three';
import { gsap } from 'gsap';
import { motion } from '../motion/state';

export type PatternType = 'grid' | 'dots' | 'stripe' | 'ruled';

const typeId: Record<PatternType, number> = { grid: 0, dots: 1, stripe: 2, ruled: 3 };

// Background and line colors per pattern, as tokens.css variable names (SPEC.md 4.2).
const palette: Record<PatternType, [bg: string, fg: string]> = {
  grid: ['--color-paper', '--color-grid'],
  dots: ['--color-pink', '--color-white'],
  stripe: ['--color-blue', '--color-ink'],
  ruled: ['--color-paper-light', '--color-grid'],
};

// Canvases are created within this margin around the screen and dropped outside it.
const NEAR_MARGIN = '30% 0px';
const MAX_DPR = 1.5;
const MAX_DRAW_SIZE = 4096;

const vertexShader = /* glsl */ `
void main() {
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

// Own implementation: hash-based value noise, no third-party shader code.
const fragmentShader = /* glsl */ `
precision highp float;

uniform vec2 uResolution;   // canvas size in device pixels
uniform float uDpr;
uniform float uTime;        // seconds, frozen while paused
uniform int uType;
uniform vec3 uBg;
uniform vec3 uFg;

const float AMPLITUDE = 4.0;       // max distortion in CSS px
const float NOISE_SCALE = 0.006;
const float SPEED = 0.12;
const float EDGE_STILL = 0.02;     // no distortion within 2% of the section edge
const float EDGE_RAMP = 0.10;      // then it ramps up over 10%

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y) * 2.0 - 1.0;
}

// 1 on a line of width w (CSS px) at distance d, with a 1px soft edge.
float lineMask(float d, float w) {
  return 1.0 - smoothstep(w * 0.5, w * 0.5 + 1.0, d);
}

void main() {
  vec2 size = uResolution / uDpr;
  // Section coordinates in CSS px, origin at the top left (same as the CSS pattern).
  vec2 p = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y) / uDpr;

  vec2 uv = p / size;
  float edge = min(min(uv.x, 1.0 - uv.x), min(uv.y, 1.0 - uv.y));
  float strength = smoothstep(EDGE_STILL, EDGE_STILL + EDGE_RAMP, edge);
  float t = uTime * SPEED;
  vec2 offset = vec2(
    noise(p * NOISE_SCALE + vec2(t, 0.0)),
    noise(p * NOISE_SCALE + vec2(17.3, t))
  );
  vec2 q = p + offset * AMPLITUDE * strength;

  float a = 0.0;
  if (uType == 0) {
    // Grid: 24px cells, 1px lines
    vec2 f = mod(q, 24.0);
    float d = min(min(f.x, 24.0 - f.x), min(f.y, 24.0 - f.y));
    a = lineMask(d, 1.0);
  } else if (uType == 1) {
    // Dots: 10px cells, 1.75px radius
    vec2 f = mod(q, 10.0) - 5.0;
    a = 1.0 - smoothstep(1.25, 2.25, length(f));
  } else if (uType == 3) {
    // Ruled lines: horizontal, 1px every 32px
    float f = mod(q.y, 32.0);
    a = lineMask(min(f, 32.0 - f), 1.0);
  } else {
    // Stripes: diagonal, 1px every 15px
    float s = mod(dot(q, vec2(0.70710678, 0.70710678)), 15.0);
    a = lineMask(abs(s - 14.5), 1.0);
  }

  gl_FragColor = vec4(mix(uBg, uFg, a), 1.0);
}
`;

// Colors are passed as raw sRGB values and written out unchanged.
function cssColor(name: string): Vector3 {
  const hex = getComputedStyle(document.documentElement).getPropertyValue(name).trim().replace('#', '');
  const value = parseInt(hex, 16);
  return new Vector3(((value >> 16) & 255) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255);
}

function hasWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2'));
  } catch {
    return false;
  }
}

// Time is shared, so every section wobbles in step.
const clock = { time: 0 };

interface Layer {
  render(): void;
  resize(): void;
  dispose(): void;
}

function createLayer(section: HTMLElement, pattern: PatternType): Layer {
  const renderer = new WebGLRenderer({ alpha: false, antialias: false, powerPreference: 'low-power' });
  const canvas = renderer.domElement;
  canvas.className = 'gl-pattern';
  canvas.setAttribute('aria-hidden', 'true');
  // Hidden until the first frame, so the CSS pattern underneath shows meanwhile.
  canvas.style.visibility = 'hidden';
  section.prepend(canvas);

  const [bg, fg] = palette[pattern];
  const uniforms = {
    uResolution: { value: [1, 1] },
    uDpr: { value: 1 },
    uTime: { value: clock.time },
    uType: { value: typeId[pattern] },
    uBg: { value: cssColor(bg) },
    uFg: { value: cssColor(fg) },
  };
  const material = new ShaderMaterial({ uniforms, vertexShader, fragmentShader, depthTest: false, depthWrite: false });
  const geometry = new PlaneGeometry(2, 2);
  const scene = new Scene();
  scene.add(new Mesh(geometry, material));
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const layer: Layer = {
    resize() {
      const w = section.clientWidth;
      const h = section.clientHeight;
      if (w === 0 || h === 0) return;
      // Tall sections get a lower resolution so the drawing buffer stays within limits.
      const dpr = Math.min(window.devicePixelRatio, MAX_DPR, MAX_DRAW_SIZE / w, MAX_DRAW_SIZE / h);
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h);
      uniforms.uResolution.value = [w * dpr, h * dpr];
      uniforms.uDpr.value = dpr;
      layer.render();
    },
    render() {
      uniforms.uTime.value = clock.time;
      renderer.render(scene, camera);
      canvas.style.visibility = '';
    },
    dispose() {
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
  layer.resize();
  return layer;
}

// Returns false when WebGL is unavailable (the CSS patterns then stay).
export function createPatternBackground(): boolean {
  if (!hasWebGL()) return false;
  const sections = [...document.querySelectorAll<HTMLElement>('[data-gl-pattern]')];
  if (sections.length === 0) return false;

  const layers = new Map<HTMLElement, Layer>();
  const onScreen = new Set<HTMLElement>();

  // Create near the screen, drop when far away.
  const near = new IntersectionObserver(
    (entries) => {
      entries.forEach(({ target, isIntersecting }) => {
        const section = target as HTMLElement;
        if (isIntersecting && !layers.has(section)) {
          layers.set(section, createLayer(section, section.dataset.glPattern as PatternType));
        } else if (!isIntersecting && layers.has(section)) {
          layers.get(section)!.dispose();
          layers.delete(section);
        }
      });
    },
    { rootMargin: NEAR_MARGIN },
  );

  // Draw only what is actually on screen.
  const visible = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => {
      if (isIntersecting) onScreen.add(target as HTMLElement);
      else onScreen.delete(target as HTMLElement);
    });
  });

  const resize = new ResizeObserver((entries) => {
    entries.forEach(({ target }) => layers.get(target as HTMLElement)?.resize());
  });

  sections.forEach((section) => {
    near.observe(section);
    visible.observe(section);
    resize.observe(section);
  });

  // While paused the last frame simply stays; nothing needs redrawing on scroll any more.
  gsap.ticker.add((_time, deltaMs) => {
    if (document.hidden || !motion.isPlaying()) return;
    clock.time += deltaMs / 1000;
    onScreen.forEach((section) => layers.get(section)?.render());
  });

  return true;
}
