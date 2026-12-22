import * as THREE from "three";
import { lite } from "./quality";
import type { Lights } from "./refine";

/** What the paint reflects: a pale sky, a darker ground and three long softboxes. */
export async function studioEnvironment(renderer: THREE.WebGLRenderer) {
  const scene = new THREE.Scene();
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(20, 48, 32),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      vertexShader: "varying vec3 way; void main() { way = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `varying vec3 way; void main() {
        vec3 ground = vec3(0.19, 0.175, 0.165); vec3 horizon = vec3(0.55, 0.535, 0.515); vec3 sky = vec3(0.7, 0.71, 0.73);
        float h = way.y;
        vec3 c = h < 0.0 ? mix(horizon * 0.7, ground, smoothstep(0.0, -0.12, h)) : mix(horizon, sky, smoothstep(0.0, 0.7, h));
        gl_FragColor = vec4(c, 1.0); }`,
    }),
  );
  scene.add(dome);
  const panel = (width: number, height: number, power: number, position: [number, number, number], tint = "#ffffff") => {
    const box = new THREE.Mesh(new THREE.PlaneGeometry(width, height), new THREE.MeshBasicMaterial({ color: new THREE.Color(tint).multiplyScalar(power), side: THREE.DoubleSide }));
    box.position.set(...position);
    box.lookAt(0, 0, 0);
    scene.add(box);
  };
  panel(9, 5, 5, [0, 12, 1]);
  panel(12, 2.4, 6, [7, 6, 10], "#ffeedd");
  panel(3, 9, 4, [-13, 4, 5], "#f6f3f0");
  panel(12, 2, 3, [-4, 6, -12]);
  // A rehearsal that only compiles, so that the real run does not freeze the page while it waits for shaders
  let ready: Promise<unknown>[] | null = [];
  const stage = new Proxy(renderer, {
    get(target, key) {
      if (key === "render" && ready) return (object: THREE.Object3D, camera: THREE.Camera) => ready?.push(target.compileAsync(object, camera));
      const value = Reflect.get(target, key, target);
      return typeof value === "function" ? value.bind(target) : value;
    },
    set: (target, key, value) => Reflect.set(target, key, value, target),
  });
  const generator = new THREE.PMREMGenerator(stage);
  generator.fromScene(scene).dispose();
  await Promise.race([Promise.all(ready), new Promise((done) => setTimeout(done, 8000))]);
  ready = null;
  const result = generator.fromScene(scene);
  generator.dispose();
  scene.traverse((object) => {
    if (object instanceof THREE.Mesh) {
      object.geometry.dispose();
      object.material.dispose();
    }
  });
  return result;
}

/** Warm low sun plus light from the open sky. Both cast shadows. */
export function sun(scene: THREE.Scene, reach: number, intensity = 2.4): Lights {
  const light = (color: string, power: number, size: number) => {
    const item = new THREE.DirectionalLight(color, power);
    item.castShadow = true;
    item.shadow.mapSize.set(size, size);
    item.shadow.bias = -0.0003;
    item.shadow.normalBias = 0.012;
    Object.assign(item.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 0.1, far: reach * 5 });
    scene.add(item, item.target);
    return item;
  };
  const simple = lite();
  const key = light("#ffe6d2", intensity, simple ? 1024 : 2048);
  key.position.set(reach * 0.9, reach * 1.7, reach * 1.2);
  key.shadow.radius = 4;
  const sky = light("#f3eeea", intensity * 0.62, 1024);
  sky.position.set(-reach * 0.9, reach * 1.6, reach * 0.5);
  sky.shadow.radius = 8;
  sky.shadow.intensity = 0.3;
  // The second shadow is faint, and drawing it costs as much as the picture itself
  sky.castShadow = !simple;
  const lights = { key, sky, reach };
  scene.userData.lights = lights;
  return lights;
}
