import * as THREE from "three";
import { toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";

export const palette = {
  lagoon: "#0e3b36",
  lagoonDeep: "#0a2b27",
  lagoonRaised: "#16504a",
  mist: "#eef3f0",
  foam: "#f8fbf9",
  coral: "#f26a4b",
  ink: "#10231f",
};

type Finish = Partial<Pick<THREE.MeshPhysicalMaterialParameters, "roughness" | "metalness" | "clearcoat" | "transparent" | "opacity" | "side" | "map" | "roughnessMap" | "alphaTest">>;

export function finish(color: string, options: Finish = {}) {
  return new THREE.MeshPhysicalMaterial({ color, roughness: 0.55, metalness: 0, clearcoatRoughness: 0.2, ...options });
}

export function roundedRect(width: number, height: number, radius: number) {
  const x = width / 2;
  const y = height / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-x + radius, -y);
  shape.lineTo(x - radius, -y);
  shape.absarc(x - radius, -y + radius, radius, -Math.PI / 2, 0, false);
  shape.lineTo(x, y - radius);
  shape.absarc(x - radius, y - radius, radius, 0, Math.PI / 2, false);
  shape.lineTo(-x + radius, y);
  shape.absarc(-x + radius, y - radius, radius, Math.PI / 2, Math.PI, false);
  shape.lineTo(-x, -y + radius);
  shape.absarc(-x + radius, -y + radius, radius, Math.PI, Math.PI * 1.5, false);
  return shape;
}

/** A shape given thickness, centred on z, with soft edges that keep the outline size. */
export function slab(shape: THREE.Shape, depth: number, bevel = 0.02, curveSegments = 20) {
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.0001, depth - bevel * 2),
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelOffset: -bevel,
    bevelSegments: 5,
    curveSegments,
  });
  geometry.translate(0, 0, -(depth - bevel * 2) / 2);
  return toCreasedNormals(geometry, 0.7);
}

export function mesh(geometry: THREE.BufferGeometry, material: THREE.Material, position: [number, number, number] = [0, 0, 0], rotation: [number, number, number] = [0, 0, 0]) {
  const object = new THREE.Mesh(geometry, material);
  object.position.set(...position);
  object.rotation.set(...rotation);
  object.castShadow = true;
  object.receiveShadow = true;
  return object;
}

export function rod(from: [number, number, number], to: [number, number, number], radius: number, material: THREE.Material) {
  const a = new THREE.Vector3(...from);
  const b = new THREE.Vector3(...to);
  const object = mesh(new THREE.CapsuleGeometry(radius, a.distanceTo(b), 4, 10), material);
  object.position.copy(a).add(b).multiplyScalar(0.5);
  object.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
  return object;
}

export type Wrap = { fill: string; text: string };
export type Artwork = Wrap & { brand: string; line: string };

export const printFamily = () => getComputedStyle(document.documentElement).getPropertyValue("--font-bricolage").trim() || "sans-serif";

/** Fonts used on canvases must be loaded before drawing, or the first print falls back. */
export function loadPrintFont() {
  return document.fonts.load(`600 48px ${printFamily()}`).catch(() => []);
}

/** The printed vinyl. `textY` moves the words clear of wheel arches. */
export function artwork(aspect: number, art: Artwork, textY = 0.5) {
  const canvas = document.createElement("canvas");
  canvas.height = 1024;
  canvas.width = Math.round(1024 * aspect);
  const { width: w, height: h } = canvas;
  const ink = canvas.getContext("2d")!;
  ink.fillStyle = art.fill;
  ink.fillRect(0, 0, w, h);

  ink.fillStyle = art.text;
  for (const [radius, alpha] of [[1.05, 0.08], [0.76, 0.09], [0.46, 0.12]]) {
    ink.globalAlpha = alpha;
    ink.beginPath();
    ink.arc(w, h, h * radius, 0, Math.PI * 2);
    ink.fill();
  }
  ink.globalAlpha = 1;
  ink.textAlign = "center";
  ink.textBaseline = "middle";

  const room = w * 0.84;
  let size = h * 0.3;
  ink.font = `600 ${size}px ${printFamily()}`;
  size *= Math.min(1, room / ink.measureText(art.brand).width);
  ink.font = `600 ${size}px ${printFamily()}`;
  ink.fillText(art.brand, w / 2, h * textY - size * 0.22);
  ink.font = `500 ${size * 0.4}px ${printFamily()}`;
  ink.fillText(art.line, w / 2, h * textY + size * 0.58);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 16;
  return texture;
}

/** A soft shadow where an object meets the floor. */
export function contactShadow(width: number, depth: number, opacity = 0.4) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ink = canvas.getContext("2d")!;
  const fade = ink.createRadialGradient(64, 64, 4, 64, 64, 64);
  fade.addColorStop(0, "rgba(6,22,19,1)");
  fade.addColorStop(0.55, "rgba(6,22,19,0.55)");
  fade.addColorStop(1, "rgba(6,22,19,0)");
  ink.fillStyle = fade;
  ink.fillRect(0, 0, 128, 128);
  const plane = new THREE.Mesh(
    new THREE.PlaneGeometry(width, depth),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(canvas), transparent: true, opacity, depthWrite: false }),
  );
  plane.rotation.x = -Math.PI / 2;
  plane.position.y = 0.004;
  return plane;
}

export const ease = (current: number, target: number, dt: number, speed = 6) => {
  const next = current + (target - current) * (1 - Math.exp(-speed * dt));
  return Math.abs(target - next) < 0.0005 ? target : next;
};

/** Distance at which a width x height box fits the view. */
export function fitDistance(camera: THREE.PerspectiveCamera, width: number, height: number) {
  const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  return Math.max(height / 2 / half, width / 2 / (half * camera.aspect));
}
