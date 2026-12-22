import * as THREE from "three";
import { loadPrintFont, pause } from "./kit";
import { studioEnvironment } from "./light";
import { lite } from "./quality";
import { Refiner, type Lights } from "./refine";

export type StageContext = {
  host: HTMLElement;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  /** Photographs the scene through another lens. */
  shoot: (lens: THREE.PerspectiveCamera, width: number, height: number) => HTMLCanvasElement;
  /** Radians the visitor has turned the object by dragging. */
  drag: { x: number; y: number };
  reduced: () => boolean;
  invalidate: () => void;
};

export type Controller<S> = {
  apply: (state: S, first: boolean) => void;
  /** Return true while something is still moving. */
  frame: (dt: number) => boolean;
  resize: (width: number, height: number) => void;
  after?: () => void;
  dispose?: () => void;
  /** Shortest time between frames in seconds, for scenes that never rest. */
  pace?: number;
  /** Where live HTML goes, for scenes that show a phone. */
  screen?: HTMLElement;
  /** A picture of the object in the scene. */
  capture?: () => string | null;
};

export type SceneFactory<S> = (context: StageContext, state: S) => Controller<S> | Promise<Controller<S>>;

export type StageHandle<S> = { controller: Controller<S>; apply: (state: S) => void; dispose: () => void };

type Studio = { renderer: THREE.WebGLRenderer; environment: THREE.Texture; refiner: Refiner | null };

let studio: Studio | null = null;

/**
 * Every scene on the page is drawn by one renderer and copied to its own canvas. A renderer per
 * scene would compile the same shaders again for each, and that freezes the page.
 */
async function openStudio(): Promise<Studio> {
  if (studio) return studio;
  const simple = lite();
  const renderer = new THREE.WebGLRenderer({ antialias: simple, alpha: true });
  // Reading shader logs back stalls the page on every first use
  renderer.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  // Growing later would stall, so start with room for a full screen
  const [width, height] = [window.innerWidth, window.innerHeight].map((length) => Math.ceil(length * sharpness()));
  renderer.setSize(width, height, false);
  renderer.setScissorTest(true);
  const refiner = !simple && renderer.extensions.has("EXT_color_buffer_float") ? new Refiner(renderer, width, height) : null;
  await pause();
  studio = { renderer, refiner, environment: (await studioEnvironment(renderer)).texture };
  renderer.domElement.addEventListener("webglcontextlost", () => (studio = null), { once: true });
  return studio;
}

/** Every painted texture in a scene. */
function pictures(scene: THREE.Scene) {
  const found = new Set<THREE.Texture>();
  scene.traverse((object) => {
    for (const material of [(object as THREE.Mesh).material].flat()) {
      if (material) for (const value of Object.values(material)) if (value instanceof THREE.Texture && value.image) found.add(value);
    }
  });
  return found;
}

const sharpness = () => (lite() ? Math.min(1.5, window.devicePixelRatio) : Math.min(2, Math.max(1.5, window.devicePixelRatio)));

/** Resolves when the graphics card has done what it was given, without making the page wait for it. */
async function caughtUp(renderer: THREE.WebGLRenderer) {
  const gl = renderer.getContext() as WebGL2RenderingContext;
  const fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  gl.flush();
  if (!fence) return;
  for (let tries = 0; tries < 200; tries += 1) {
    await new Promise((done) => setTimeout(done, 4));
    if (gl.isContextLost() || gl.getSyncParameter(fence, gl.SYNC_STATUS) === gl.SIGNALED) break;
  }
  gl.deleteSync(fence);
}

const elsewhere = new THREE.WebGLRenderTarget(1, 1);
const casterSide = { [THREE.FrontSide]: THREE.BackSide, [THREE.BackSide]: THREE.FrontSide, [THREE.DoubleSide]: THREE.DoubleSide };

/** Stand-ins with the materials three.js uses to draw shadows, which it would otherwise compile in the first frame. */
function shadowCasters(scene: THREE.Scene) {
  const group = new THREE.Group();
  scene.traverse((object) => {
    if (!(object instanceof THREE.Mesh) || !object.castShadow) return;
    const twin = object.clone(false);
    const depth = (material: THREE.MeshStandardMaterial) =>
      new THREE.MeshDepthMaterial({ side: casterSide[material.side], ...(material.alphaTest > 0 && { map: material.map, alphaTest: material.alphaTest }) });
    twin.material = Array.isArray(object.material) ? object.material.map(depth) : depth(object.material);
    group.add(twin);
  });
  return group;
}

/** One canvas that draws only while it is on screen and something has changed. */
export async function createStage<S>(host: HTMLElement, factory: SceneFactory<S>, state: S, draggable: boolean, onLost: () => void): Promise<StageHandle<S>> {
  await loadPrintFont();
  const { renderer, refiner, environment } = await openStudio();
  let ratio = sharpness();
  const canvas = document.createElement("canvas");
  canvas.className = "absolute inset-0 size-full";
  canvas.setAttribute("aria-hidden", "true");
  const picture = canvas.getContext("2d")!;
  host.append(canvas);

  const scene = new THREE.Scene();
  scene.environment = environment;
  scene.environmentIntensity = 0.75;

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 200);
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let visible = false;
  let settled = false;
  let raf = 0;
  let last = 0;
  let late = 0;

  const invalidate = () => {
    settled = false;
    if (!raf && visible) raf = requestAnimationFrame(tick);
  };

  /** Takes the bottom left corner of the shared canvas, which only ever grows. */
  function reserve(width: number, height: number) {
    const { width: w, height: h } = renderer.domElement;
    if (width > w || height > h) renderer.setSize(Math.max(width, w), Math.max(height, h), false);
    renderer.setViewport(0, 0, width, height);
    renderer.setScissor(0, 0, width, height);
  }
  function draw(lens: THREE.PerspectiveCamera, width: number, height: number) {
    reserve(width, height);
    if (refiner) refiner.draw(scene, lens, width, height);
    else renderer.render(scene, lens);
  }
  function copy(to: CanvasRenderingContext2D, width: number, height: number, strength = 1) {
    if (strength === 1) to.clearRect(0, 0, width, height);
    to.globalAlpha = strength;
    to.drawImage(renderer.domElement, 0, renderer.domElement.height - height, width, height, 0, 0, width, height);
    to.globalAlpha = 1;
  }
  const shoot = (lens: THREE.PerspectiveCamera, width: number, height: number) => {
    const print = document.createElement("canvas");
    print.width = width;
    print.height = height;
    draw(lens, width, height);
    copy(print.getContext("2d")!, width, height);
    return print;
  };

  const context: StageContext = { host, scene, camera, shoot, drag: { x: 0, y: 0 }, reduced: () => motion.matches, invalidate };
  await pause();
  const controller = await factory(context, state);

  // Once nothing moves, build a finer picture in the background and fade to it.
  const SAMPLES = host.clientWidth < 700 ? 28 : 56;
  let sampled = 0;
  let fade = 0;
  let scrolled = 0;

  function refine(now: number, dt: number) {
    const lights = scene.userData.lights as Lights | undefined;
    if (!refiner || !lights || fade >= 1) return false;
    // Scrolling comes first, and only one scene is refined at a time
    if (now - scrolled < 200 || (refiner.owner && refiner.owner !== canvas)) return true;
    const { width, height } = canvas;
    if (refiner.owner !== canvas) {
      refiner.owner = canvas;
      sampled = fade = 0;
    }
    reserve(width, height);
    if (sampled < SAMPLES) {
      for (let i = dt > 0.02 ? 1 : 2; i > 0; i -= 1) refiner.sample(scene, camera, lights, sampled++, width, height);
      return true;
    }
    const before = fade;
    fade = Math.min(1, fade + dt / 0.35);
    refiner.present(width, height);
    // Each step covers its share of what is still showing of the quick frame
    copy(picture, width, height, (fade - before) / (1 - before));
    if (fade === 1) refiner.owner = null;
    return fade < 1;
  }
  const yieldRefiner = () => {
    sampled = fade = 0;
    if (refiner?.owner === canvas) refiner.owner = null;
  };

  function tick(now: number) {
    raf = 0;
    const gap = last ? (now - last) / 1000 : 1 / 60;
    // Half a 60 Hz frame of slack, so the cap does not skip one frame too many
    if (last && controller.pace && gap < controller.pace - 0.008) {
      raf = requestAnimationFrame(tick);
      return;
    }
    const dt = Math.min(0.05, gap);
    last = now;
    let busy: boolean;
    if (settled) busy = refine(now, dt);
    else {
      // A device that keeps falling behind draws fewer pixels
      late = gap > 0.045 ? late + 1 : Math.max(0, late - 1);
      if (late > 20 && ratio > 1) {
        ratio = 1;
        late = 0;
        size();
      }
      settled = !controller.frame(dt);
      yieldRefiner();
      draw(camera, canvas.width, canvas.height);
      copy(picture, canvas.width, canvas.height);
      controller.after?.();
      busy = true;
    }
    if (busy && visible) raf = requestAnimationFrame(tick);
    else last = 0;
  }

  function size() {
    const { clientWidth: width, clientHeight: height } = host;
    if (!width || !height) return;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    camera.aspect = width / height;
    controller.resize(width, height);
    camera.updateProjectionMatrix();
  }

  controller.apply(state, true);
  size();
  await pause();
  await caughtUp(renderer);
  // Shaders compile without holding up the page, one kind at a time so the graphics card can still
  // show it. They differ by where they draw to, so say so
  const compile = async (group: THREE.Object3D, target: THREE.WebGLRenderTarget | null) => {
    const kinds = new Map<string, THREE.Mesh>();
    group.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      for (const material of [object.material].flat() as THREE.MeshPhysicalMaterial[]) {
        const { type, side, transparent, alphaTest, clearcoat, map, roughnessMap } = material;
        const kind = [type, side, transparent, alphaTest > 0, clearcoat > 0, !!map, !!roughnessMap, object.receiveShadow].join();
        if (!kinds.has(kind)) kinds.set(kind, object);
      }
    });
    for (const sample of [...kinds.values(), group]) {
      renderer.setRenderTarget(target);
      const ready = renderer.compileAsync(sample, camera, scene);
      renderer.setRenderTarget(null);
      await ready;
    }
  };
  const compiled = async () => {
    await compile(scene, refiner?.target ?? null);
    await compile(shadowCasters(scene), elsewhere);
    if (refiner) await Promise.all(refiner.compile());
  };
  await Promise.race([compiled(), new Promise((done) => setTimeout(done, 15000))]);
  // Send the painted pictures over a few at a time
  for (const texture of pictures(scene)) {
    renderer.initTexture(texture);
    await caughtUp(renderer);
  }
  // Then the shapes, by drawing a few at a time where nobody sees it
  const meshes: THREE.Mesh[] = [];
  scene.traverseVisible((object) => object instanceof THREE.Mesh && meshes.push(object));
  const culled = meshes.map((mesh) => mesh.frustumCulled);
  for (let i = 0; i < meshes.length; i += 4) {
    meshes.forEach((mesh, k) => {
      mesh.visible = k >= i && k < i + 4;
      mesh.frustumCulled = false;
    });
    draw(camera, canvas.width, canvas.height);
    meshes.forEach((mesh, k) => {
      mesh.visible = true;
      mesh.frustumCulled = culled[k];
    });
    await caughtUp(renderer);
  }

  const sizes = new ResizeObserver(() => {
    size();
    // Changing the size empties the canvas, so fill it before it is shown
    if (visible) {
      draw(camera, canvas.width, canvas.height);
      copy(picture, canvas.width, canvas.height);
    }
    invalidate();
  });
  sizes.observe(host);

  const sight = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) invalidate();
    else {
      cancelAnimationFrame(raf);
      raf = 0;
      last = 0;
      yieldRefiner();
    }
  });
  sight.observe(host);

  const off = new AbortController();
  renderer.domElement.addEventListener("webglcontextlost", onLost, { signal: off.signal });
  window.addEventListener("scroll", () => (scrolled = performance.now()), { signal: off.signal, passive: true });
  motion.addEventListener("change", invalidate, { signal: off.signal });
  if (draggable) {
    let from: { x: number; y: number } | null = null;
    host.addEventListener(
      "pointerdown",
      (event) => {
        if (event.button !== 0 || (event.target as Element).closest("[data-screen], button, a")) return;
        from = { x: event.clientX, y: event.clientY };
        host.setPointerCapture(event.pointerId);
      },
      { signal: off.signal },
    );
    host.addEventListener(
      "pointermove",
      (event) => {
        if (!from) return;
        context.drag.x += (event.clientX - from.x) * 0.009;
        context.drag.y = THREE.MathUtils.clamp(context.drag.y + (event.clientY - from.y) * 0.004, -0.35, 0.35);
        from = { x: event.clientX, y: event.clientY };
        invalidate();
      },
      { signal: off.signal },
    );
    for (const end of ["pointerup", "pointercancel"] as const) host.addEventListener(end, () => (from = null), { signal: off.signal });
  }

  return {
    controller,
    apply(next) {
      controller.apply(next, false);
      invalidate();
    },
    dispose() {
      off.abort();
      sizes.disconnect();
      sight.disconnect();
      cancelAnimationFrame(raf);
      visible = false;
      controller.dispose?.();
      yieldRefiner();
      // Materials are left to the garbage collector: disposing them would throw away the shared shaders
      scene.traverse((object) => {
        const item = object as THREE.Mesh;
        object.userData.release?.();
        if (!item.geometry?.userData.shared) item.geometry?.dispose();
        if (item instanceof THREE.InstancedMesh) item.dispose();
        if (item instanceof THREE.DirectionalLight) item.dispose();
      });
      for (const texture of pictures(scene)) if (!texture.userData.shared) texture.dispose();
      canvas.remove();
    },
  };
}
