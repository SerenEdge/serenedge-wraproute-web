import * as THREE from "three";
import { CSS3DObject } from "three/addons/renderers/CSS3DRenderer.js";
import { icon } from "@/components/logo-paths";
import { finish, mesh, palette, roundedRect, slab } from "./kit";

export const SCREEN = { width: 280, height: 600 };
const W = 3;
const H = 6.2;
const D = 0.56;

/** The brand kit's icon for a red background, printed on the back. */
function mark() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const ink = canvas.getContext("2d")!;
  ink.scale(2.56, 2.56);
  ink.fillStyle = palette.cream;
  ink.fill(new Path2D(icon.sticker));
  ink.fillStyle = palette.cocoa;
  ink.fill(new Path2D(icon.peel));
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** A solid handset: metal band, glass front and back, buttons, port, speaker holes and a camera block. */
export function buildPhone() {
  const group = new THREE.Group();
  const metal = finish("#d9d4cd", { metalness: 1, roughness: 0.24 });
  const seam = finish("#8e8781", { metalness: 0.6, roughness: 0.5 });
  const black = finish("#140b0a", { roughness: 0.12, clearcoat: 1 });

  group.add(mesh(slab(roundedRect(W, H, 0.52), D, 0.085, 40), metal));
  group.add(mesh(slab(roundedRect(W - 0.09, H - 0.09, 0.48), 0.03, 0.012, 40), black, [0, 0, D / 2]));
  group.add(mesh(slab(roundedRect(W - 0.1, H - 0.1, 0.47), 0.04, 0.015, 40), finish(palette.tukRed, { roughness: 0.34, clearcoat: 0.5 }), [0, 0, -D / 2]));

  // Antenna lines around the band
  for (const y of [-2.3, 2.3]) for (const x of [-1, 1]) group.add(mesh(new THREE.BoxGeometry(0.012, 0.045, D * 0.62), seam, [x * (W / 2), y, 0]));
  for (const y of [-1, 1]) group.add(mesh(new THREE.BoxGeometry(0.045, 0.012, D * 0.62), seam, [0.92, y * (H / 2), 0]));

  // Buttons
  const button = (x: number, y: number, length: number) => group.add(mesh(slab(roundedRect(0.13, length, 0.065), 0.09, 0.025), metal, [x, y, 0], [0, Math.PI / 2, 0]));
  button(W / 2 + 0.02, 0.95, 0.95);
  button(-W / 2 - 0.02, 1.75, 0.32);
  button(-W / 2 - 0.02, 1.1, 0.56);
  button(-W / 2 - 0.02, 0.4, 0.56);

  // Port and speaker holes
  group.add(mesh(slab(roundedRect(0.38, 0.12, 0.06), 0.02, 0.004), black, [0, -H / 2, 0], [Math.PI / 2, 0, 0]));
  for (const x of [-0.75, -0.62, -0.49, 0.49, 0.62, 0.75]) group.add(mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.02, 16), black, [x, -H / 2, 0]));

  // Camera block on the back
  const block = new THREE.Group();
  block.add(mesh(slab(roundedRect(1.36, 1.36, 0.36), 0.12, 0.04, 32), finish(palette.deepRed, { roughness: 0.28, clearcoat: 0.8 })));
  for (const [x, y] of [[-0.32, 0.32], [-0.32, -0.32], [0.32, 0]]) {
    block.add(mesh(new THREE.CylinderGeometry(0.265, 0.265, 0.12, 48), metal, [x, y, -0.07], [Math.PI / 2, 0, 0]));
    block.add(mesh(new THREE.CylinderGeometry(0.225, 0.225, 0.13, 48), black, [x, y, -0.075], [Math.PI / 2, 0, 0]));
    block.add(mesh(new THREE.SphereGeometry(0.12, 28, 14), finish("#3a4a5c", { roughness: 0.05, clearcoat: 1, metalness: 0.4 }), [x, y, -0.07]));
  }
  block.add(mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.04, 24), finish("#fff1df", { roughness: 0.3 }), [0.4, 0.46, -0.06], [Math.PI / 2, 0, 0]));
  block.position.set(0.66, 2.24, -D / 2 - 0.06);
  group.add(block);

  const logo = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshStandardMaterial({ map: mark(), transparent: true, roughness: 0.4 }));
  logo.position.set(0, -0.3, -D / 2 - 0.022);
  logo.rotation.y = Math.PI;
  group.add(logo);

  // Live HTML sits exactly on the glass
  const element = document.createElement("div");
  element.dataset.screen = "";
  element.style.cssText = `width:${SCREEN.width}px;height:${SCREEN.height}px;overflow:clip;border-radius:42px;`;
  const screen = new CSS3DObject(element);
  screen.scale.setScalar(0.01);
  screen.position.z = D / 2 + 0.017;
  group.add(screen);

  return { group, screen, element, width: W, height: H };
}
