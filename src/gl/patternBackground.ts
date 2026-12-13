// Animated section backgrounds (SPEC.md 6.1.1): grid, dots, stripes and ruled lines drawn by one shader
// on a single fixed canvas behind the page. Lines wobble slowly with noise; the screen edges stay still.
// One canvas for every section keeps the page at two WebGL contexts (this and the diorama).
// Without WebGL or with reduced motion this module is not used and the CSS patterns stay.
import { Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, Vector3, Vector4, WebGLRenderer } from 'three';
import { gsap } from 'gsap';
import { motion } from '../motion/state';

export type PatternType = 'grid' | 'dots' | 'stripe' | 'ruled';

// How many sections can be on screen at once. Sections are at least ~100svh tall, so 3 is plenty.
const MAX_SECTIONS = 3;

const typeId: Record<PatternType, number> = { grid: 0, dots: 1, stripe: 2, ruled: 3 };

// Background and line colors per pattern, as tokens.css variable names (SPEC.md 4.2).
const palette: Record<PatternType, [bg: string, fg: string]> = {
  grid: ['--color-paper', '--color-grid'],
  dots: ['--color-pink', '--color-white'],
  stripe: ['--color-blue', '--color-ink'],
  ruled: ['--color-paper-light', '--color-grid'],
};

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
uniform int uCount;
uniform vec4 uRects[${MAX_SECTIONS}];  // x: top, y: bottom (CSS px, viewport), z: pattern type
uniform vec3 uBg[${MAX_SECTIONS}];
uniform vec3 uFg[${MAX_SECTIONS}];

const float AMPLITUDE = 4.0;       // max distortion in CSS px
const float NOISE_SCALE = 0.006;
const float SPEED = 0.12;
const float EDGE_STILL = 0.02;     // no distortion within 2% of the screen edge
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
  vec2 view = uResolution / uDpr;
  vec2 css = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y) / uDpr;

  vec4 rect = vec4(0.0);
  vec3 bg = vec3(0.0);
  vec3 fg = vec3(0.0);
  bool found = false;
  for (int i = 0; i < ${MAX_SECTIONS}; i++) {
    if (i < uCount && css.y >= uRects[i].x && css.y < uRects[i].y) {
      rect = uRects[i];
      bg = uBg[i];
      fg = uFg[i];
      found = true;
    }
  }
  if (!found) discard;

  // Pattern coordinates are anchored to the section, so they scroll with the page.
  vec2 p = vec2(css.x, css.y - rect.x);

  vec2 uv = css / view;
  float edge = min(min(uv.x, 1.0 - uv.x), min(uv.y, 1.0 - uv.y));
  float strength = smoothstep(EDGE_STILL, EDGE_STILL + EDGE_RAMP, edge);
  float t = uTime * SPEED;
  vec2 offset = vec2(
    noise(p * NOISE_SCALE + vec2(t, 0.0)),
    noise(p * NOISE_SCALE + vec2(17.3, t))
  );
  vec2 q = p + offset * AMPLITUDE * strength;

  int type = int(rect.z + 0.5);
  float a = 0.0;
  if (type == 0) {
    // Grid: 24px cells, 1px lines
    vec2 f = mod(q, 24.0);
    float d = min(min(f.x, 24.0 - f.x), min(f.y, 24.0 - f.y));
    a = lineMask(d, 1.0);
  } else if (type == 1) {
    // Dots: 10px cells, 1.75px radius
    vec2 f = mod(q, 10.0) - 5.0;
    a = 1.0 - smoothstep(1.25, 2.25, length(f));
  } else if (type == 3) {
    // Ruled lines: horizontal, 1px every 32px
    float f = mod(q.y, 32.0);
    a = lineMask(min(f, 32.0 - f), 1.0);
  } else {
    // Stripes: diagonal, 1px every 15px
    float s = mod(dot(q, vec2(0.70710678, 0.70710678)), 15.0);
    a = lineMask(abs(s - 14.5), 1.0);
  }

  gl_FragColor = vec4(mix(bg, fg, a), 1.0);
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

interface Target {
  node: HTMLElement;
  type: number;
  bg: Vector3;
  fg: Vector3;
}

// Returns false when WebGL is unavailable (the CSS patterns then stay).
export function createPatternBackground(): boolean {
  if (!hasWebGL()) return false;

  const targets: Target[] = [...document.querySelectorAll<HTMLElement>('[data-gl-pattern]')].map((node) => {
    const pattern = node.dataset.glPattern as PatternType;
    const [bg, fg] = palette[pattern];
    return { node, type: typeId[pattern], bg: cssColor(bg), fg: cssColor(fg) };
  });
  if (targets.length === 0) return false;

  const renderer = new WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  canvas.className = 'gl-background';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);

  const uniforms = {
    uResolution: { value: [0, 0] },
    uDpr: { value: 1 },
    uTime: { value: 0 },
    uCount: { value: 0 },
    uRects: { value: Array.from({ length: MAX_SECTIONS }, () => new Vector4()) },
    uBg: { value: Array.from({ length: MAX_SECTIONS }, () => new Vector3()) },
    uFg: { value: Array.from({ length: MAX_SECTIONS }, () => new Vector3()) },
  };
  const material = new ShaderMaterial({ uniforms, vertexShader, fragmentShader, depthTest: false, depthWrite: false });
  const scene = new Scene();
  scene.add(new Mesh(new PlaneGeometry(2, 2), material));
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);

  let dirty = true;
  let lastCount = -1;

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (w === 0 || h === 0) return;
    renderer.setSize(w, h, false);
    const dpr = renderer.getPixelRatio();
    uniforms.uResolution.value = [w * dpr, h * dpr];
    uniforms.uDpr.value = dpr;
    dirty = true;
  };
  new ResizeObserver(resize).observe(canvas);
  resize();

  // Only sections on screen are drawn. Returns how many there are.
  const collect = (): number => {
    const height = window.innerHeight;
    let count = 0;
    for (const target of targets) {
      if (count === MAX_SECTIONS) break;
      const { top, bottom } = target.node.getBoundingClientRect();
      if (bottom <= 0 || top >= height) continue;
      uniforms.uRects.value[count].set(top, bottom, target.type, 0);
      uniforms.uBg.value[count].copy(target.bg);
      uniforms.uFg.value[count].copy(target.fg);
      count++;
    }
    uniforms.uCount.value = count;
    return count;
  };

  // Section positions change on scroll even while paused, so scrolling redraws once.
  window.addEventListener('scroll', () => (dirty = true), { passive: true });
  motion.subscribe(() => (dirty = true));

  gsap.ticker.add((_time, deltaMs) => {
    if (document.hidden) return;
    const playing = motion.isPlaying();
    if (playing) uniforms.uTime.value += deltaMs / 1000;
    if (!playing && !dirty) return;
    dirty = false;
    // Nothing to draw and nothing left over from the last frame: skip the GPU work.
    const count = collect();
    if (count === 0 && lastCount === 0) return;
    lastCount = count;
    renderer.render(scene, camera);
  });

  document.documentElement.classList.add('has-gl-background');
  return true;
}
