import * as THREE from "three";
import { loadPrintFont } from "./kit";
import { studioEnvironment } from "./light";
import { lite } from "./quality";
import { Refiner, type Lights } from "./refine";

export type StageContext = {
  host: HTMLElement;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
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

export type SceneFactory<S> = (context: StageContext) => Controller<S>;

export type StageHandle<S> = { controller: Controller<S>; apply: (state: S) => void; dispose: () => void };

/** One canvas that draws only while it is on screen and something has changed. */
export async function createStage<S>(host: HTMLElement, factory: SceneFactory<S>, state: S, draggable: boolean, onLost: () => void): Promise<StageHandle<S>> {
  await loadPrintFont();
  const simple = lite();
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(simple ? Math.min(1.5, window.devicePixelRatio) : Math.min(2, Math.max(1.5, window.devicePixelRatio)));
  // Reading shader logs back stalls the page on every first use
  renderer.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.domElement.className = "absolute inset-0 size-full";
  renderer.domElement.setAttribute("aria-hidden", "true");
  host.append(renderer.domElement);

  const scene = new THREE.Scene();
  const environment = studioEnvironment(renderer);
  scene.environment = environment.texture;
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
  const context: StageContext = { host, scene, camera, renderer, drag: { x: 0, y: 0 }, reduced: () => motion.matches, invalidate };
  const controller = factory(context);

  // Once nothing moves, build a finer picture in the background and fade to it.
  const SAMPLES = host.clientWidth < 700 ? 28 : 56;
  const refiner = !simple && renderer.extensions.has("EXT_color_buffer_float") ? new Refiner(renderer) : null;
  let sampled = 0;
  let fade = 0;

  function refine(dt: number) {
    const lights = scene.userData.lights as Lights | undefined;
    if (!refiner || !lights || fade >= 1) return false;
    if (sampled < SAMPLES) {
      if (!sampled) refiner.hold(scene, camera);
      for (let i = 0; i < 2; i += 1) refiner.sample(scene, camera, lights, sampled++);
      return true;
    }
    fade = Math.min(1, fade + dt / 0.35);
    refiner.present(fade);
    return fade < 1;
  }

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
    // A device that keeps falling behind draws fewer pixels
    late = gap > 0.045 ? late + 1 : Math.max(0, late - 1);
    if (simple && late > 20 && renderer.getPixelRatio() > 1) renderer.setPixelRatio(1);
    let busy: boolean;
    if (settled) busy = refine(dt);
    else {
      settled = !controller.frame(dt);
      sampled = fade = 0;
      renderer.render(scene, camera);
      controller.after?.();
      busy = true;
    }
    if (busy && visible) raf = requestAnimationFrame(tick);
    else last = 0;
  }

  controller.apply(state, true);
  // Shaders compile without holding up the page; past the limit the first frame does the rest
  if (host.clientHeight) controller.resize(host.clientWidth, host.clientHeight);
  await Promise.race([renderer.compileAsync(scene, camera), new Promise((done) => setTimeout(done, 3000))]);

  const sizes = new ResizeObserver(() => {
    const { clientWidth: width, clientHeight: height } = host;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    refiner?.setSize(renderer.domElement.width, renderer.domElement.height);
    controller.resize(width, height);
    camera.updateProjectionMatrix();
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
    }
  });
  sight.observe(host);

  const off = new AbortController();
  renderer.domElement.addEventListener("webglcontextlost", onLost, { signal: off.signal });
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
      scene.traverse((object) => {
        const item = object as THREE.Mesh;
        item.geometry?.dispose();
        for (const material of [item.material].flat()) {
          if (!material) continue;
          (material as THREE.MeshStandardMaterial).map?.dispose();
          (material as THREE.MeshStandardMaterial).roughnessMap?.dispose();
          material.dispose();
        }
      });
      environment.dispose();
      refiner?.dispose();
      renderer.dispose();
      if (!renderer.getContext().isContextLost()) renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}
