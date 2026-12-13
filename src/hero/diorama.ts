// Paper diorama (SPEC.md 5.2): transparent planes stacked in depth. No 3D models.
// Stage 3 covers loading, layout and the intro. Tilt, touch and the scroll zoom come in stage 4.
import {
  ImageLoader,
  LoadingManager,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  SRGBColorSpace,
  Scene,
  TextureLoader,
  WebGLRenderer,
} from 'three';
import { gsap } from 'gsap';
import { bounds, layers, layerUrl } from './layers';

export interface Diorama {
  // Plays the intro (pieces fly in and get pasted). Without motion it just shows the final state.
  start(): void;
}

interface Options {
  reducedMotion: boolean;
}

function hasWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') ?? canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

export function createDiorama(container: HTMLElement, manager: LoadingManager, options: Options): Diorama {
  return hasWebGL() ? createWebGLDiorama(container, manager, options) : createImageDiorama(container, manager);
}

function createWebGLDiorama(container: HTMLElement, manager: LoadingManager, { reducedMotion }: Options): Diorama {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = SRGBColorSpace;
  container.append(renderer.domElement);

  const scene = new Scene();
  const camera = new PerspectiveCamera(35, 1, 0.1, 100);
  const loader = new TextureLoader(manager);

  const meshes = layers.map((layer, i) => {
    const material = new MeshBasicMaterial({ transparent: true, depthWrite: false });
    const mesh = new Mesh(new PlaneGeometry(1, 1), material);
    mesh.position.set(layer.x, layer.y, layer.z);
    mesh.rotation.z = MathUtils.degToRad(layer.tilt);
    mesh.renderOrder = i;
    mesh.visible = false;
    scene.add(mesh);

    loader.load(layerUrl(layer.file), (texture) => {
      texture.colorSpace = SRGBColorSpace;
      texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
      const image = texture.image as HTMLImageElement;
      mesh.scale.set(layer.width, (layer.width * image.height) / image.width, 1);
      material.map = texture;
      material.needsUpdate = true;
      mesh.visible = true;
    });
    return mesh;
  });

  const render = () => renderer.render(scene, camera);

  // Move the camera back until the whole diorama fits, with a margin.
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = container;
    if (w === 0 || h === 0) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const vFov = MathUtils.degToRad(camera.fov);
    const fitHeight = bounds.height / 2 / Math.tan(vFov / 2);
    // On tall phone screens the width decides the size, so let the outer edges bleed a little.
    const bleed = camera.aspect < bounds.width / bounds.height ? 0.92 : 1;
    const fitWidth = (bounds.width * bleed) / 2 / (Math.tan(vFov / 2) * camera.aspect);
    // Tight fit, so the diorama fills the hero (SPEC.md 5.2). The small extra distance keeps
    // the front layers, which look larger in perspective, inside the screen.
    camera.position.set(0, 0, Math.max(fitHeight, fitWidth) + 0.5);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    render();
  };

  new ResizeObserver(resize).observe(container);
  resize();

  return {
    start() {
      if (reducedMotion) {
        render();
        return;
      }

      // Pieces fly in from the front, back to front, with a short delay each.
      const tl = gsap.timeline({ onUpdate: render, onComplete: render });
      meshes.forEach((mesh, i) => {
        const material = mesh.material as MeshBasicMaterial;
        const side = i % 2 === 0 ? -1 : 1;
        tl.from(mesh.position, { z: mesh.position.z + 6, y: mesh.position.y - side * 0.6, duration: 0.7, ease: 'back.out(1.6)' }, i * 0.07);
        tl.from(mesh.rotation, { z: mesh.rotation.z + side * 0.5, duration: 0.7, ease: 'power3.out' }, i * 0.07);
        tl.from(material, { opacity: 0, duration: 0.25 }, i * 0.07);
      });
    },
  };
}

// Fallback without WebGL: the same layers as stacked <img>, no depth motion (SPEC.md 5.0).
function createImageDiorama(container: HTMLElement, manager: LoadingManager): Diorama {
  const loader = new ImageLoader(manager);
  const stack = document.createElement('div');
  stack.className = 'hero__fallback';
  container.append(stack);

  layers.forEach((layer, i) => {
    loader.load(layerUrl(layer.file), (image) => {
      image.alt = '';
      // Images arrive in any order, so stack them by layer index.
      image.style.zIndex = String(i);
      image.style.width = `${(layer.width / bounds.width) * 100}%`;
      image.style.left = `${50 + (layer.x / bounds.width) * 100}%`;
      image.style.top = `${50 - (layer.y / bounds.height) * 100}%`;
      image.style.rotate = `${-layer.tilt}deg`;
      stack.append(image);
    });
  });

  return { start() {} };
}
