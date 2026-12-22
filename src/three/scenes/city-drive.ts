import * as THREE from "three";
import { sampleBrands } from "@/lib/campaign";
import { finish, palette } from "../kit";
import { sun } from "../light";
import type { SceneFactory } from "../stage";
import { buildVehicle } from "../vehicles";

export type CityDriveState = { playing: boolean };

const BLOCK = 6;
const LAP = 46;

/** The day's route: down the coast road, inland, and back. Street corners in block units. */
const corners: [number, number][] = [[-2, 3], [-2, -2], [0, -2], [0, -4], [3, -4], [3, -1], [1, -1], [1, 1], [3, 1], [3, 3]];

function routePoints() {
  const path = new THREE.Path();
  const at = corners.map(([x, z]) => new THREE.Vector2(x * BLOCK, z * BLOCK));
  const bend = 1.1;
  at.forEach((corner, i) => {
    const before = at[(i + at.length - 1) % at.length];
    const after = at[(i + 1) % at.length];
    const enter = corner.clone().add(before.clone().sub(corner).setLength(bend));
    const leave = corner.clone().add(after.clone().sub(corner).setLength(bend));
    if (i === 0) path.moveTo(enter.x, enter.y);
    else path.lineTo(enter.x, enter.y);
    path.quadraticCurveTo(corner.x, corner.y, leave.x, leave.y);
  });
  path.closePath();
  return path.getSpacedPoints(900);
}

/** A flat ribbon that follows the points, two laps long so a window can slide past the join. */
function ribbon(points: THREE.Vector2[], width: number, y: number) {
  const count = points.length - 1;
  const positions: number[] = [];
  const index: number[] = [];
  for (let i = 0; i <= count * 2; i += 1) {
    const here = points[i % count];
    const next = points[(i + 1) % count];
    const side = new THREE.Vector2(-(next.y - here.y), next.x - here.x).setLength(width / 2);
    positions.push(here.x + side.x, y, here.y + side.y, here.x - side.x, y, here.y - side.y);
    if (i < count * 2) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(index);
  return { geometry, count };
}

function random(seed: number) {
  let value = seed;
  return () => {
    value = (value * 16807) % 2147483647;
    return value / 2147483647;
  };
}

/** Low blocks, trees and palms around the streets. The sea lies west of the coast road. */
function buildCity(scene: THREE.Scene) {
  const next = random(77);
  const flat = (color: string, width: number, depth: number, x: number, y: number, z: number) => {
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), finish(color, { roughness: 0.95 }));
    plane.rotation.x = -Math.PI / 2;
    plane.position.set(x, y, z);
    plane.receiveShadow = true;
    scene.add(plane);
    return plane;
  };
  flat("#1c5a52", 140, 160, 70 - 2.6 * BLOCK, 0, 0);
  flat("#d9c6a8", 1.6, 160, -2.6 * BLOCK - 0.8, 0.005, 0);
  const sea = flat("#2f8f8a", 90, 160, -2.6 * BLOCK - 46.4, -0.02, 0);
  (sea.material as THREE.MeshPhysicalMaterial).roughness = 0.25;

  const box = new THREE.BoxGeometry(1, 1, 1);
  box.translate(0, 0.5, 0);
  const blocks: THREE.Matrix4[] = [];
  const houses: { matrix: THREE.Matrix4; color: THREE.Color }[] = [];
  const crowns: THREE.Matrix4[] = [];
  const trunks: THREE.Matrix4[] = [];
  const tones = ["#e9efec", "#cfe0da", "#a9c8c0", "#f3d9c9", "#7fb0a6", "#dfe8e3"].map((tone) => new THREE.Color(tone));
  const place = (x: number, y: number, z: number, w: number, h: number, d: number) =>
    new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion(), new THREE.Vector3(w, h, d));
  const tree = (x: number, z: number, size: number) => {
    trunks.push(place(x, 0.1, z, 0.08, size, 0.08));
    crowns.push(place(x, size + 0.1, z, size * 0.75, size * 0.75, size * 0.75));
  };

  const lot = BLOCK - 2.1;
  for (let bx = -3; bx < 9; bx += 1) {
    for (let bz = -9; bz < 9; bz += 1) {
      const cx = (bx + 0.5) * BLOCK;
      const cz = (bz + 0.5) * BLOCK;
      if (cx < -2 * BLOCK) continue;
      blocks.push(place(cx, 0, cz, lot, 0.1, lot));
      if (next() < 0.12) {
        for (let i = 0; i < 9; i += 1) tree(cx + (next() - 0.5) * (lot - 0.8), cz + (next() - 0.5) * (lot - 0.8), 0.5 + next() * 0.4);
        continue;
      }
      const half = lot / 2;
      for (const sx of [-0.5, 0.5]) {
        for (const sz of [-0.5, 0.5]) {
          const w = half - 0.35 - next() * 0.3;
          const d = half - 0.35 - next() * 0.3;
          // Taller blocks stay inland so they never hide the vehicle
          const h = 0.4 + next() * (bx > 4 || bz < -6 ? 2.4 : 0.85);
          houses.push({ matrix: place(cx + sx * half, 0.1, cz + sz * half, w, h, d), color: tones[Math.floor(next() * tones.length)] });
          if (next() < 0.4) houses.push({ matrix: place(cx + sx * half + 0.1, 0.1 + h, cz + sz * half - 0.1, w * 0.4, 0.22, d * 0.4), color: tones[1] });
        }
      }
      if (next() < 0.6) tree(cx + half - 0.12, cz + (next() - 0.5) * lot, 0.55);
    }
  }
  for (let z = -52; z < 52; z += 2.6) tree(-2.3 * BLOCK + next() * 0.2, z + next(), 0.7 + next() * 0.3);

  const spread = (geometry: THREE.BufferGeometry, material: THREE.Material, matrices: THREE.Matrix4[]) => {
    const many = new THREE.InstancedMesh(geometry, material, matrices.length);
    matrices.forEach((matrix, i) => many.setMatrixAt(i, matrix));
    many.castShadow = many.receiveShadow = true;
    many.frustumCulled = false;
    scene.add(many);
    return many;
  };
  spread(box, finish("#3d7c72", { roughness: 0.9 }), blocks);
  const homes = spread(box, finish("#ffffff", { roughness: 0.8 }), houses.map((house) => house.matrix));
  houses.forEach((house, i) => homes.setColorAt(i, house.color));
  spread(box, finish("#5d4a3a", { roughness: 0.9 }), trunks);
  spread(new THREE.IcosahedronGeometry(0.62, 2), finish("#2c7a5c", { roughness: 0.9 }), crowns);
}

export const cityDrive: SceneFactory<CityDriveState> = ({ scene, camera, reduced, invalidate }) => {
  scene.fog = new THREE.Fog(palette.lagoon, 24, 44);
  const { key: light, sky } = sun(scene, 11, 2.8);
  const aim = light.position.clone();
  const skyAim = sky.position.clone();
  buildCity(scene);

  const points = routePoints();
  const lane = ribbon(points, 1.9, 0.012);
  scene.add(new THREE.Mesh(lane.geometry, finish("#17403a", { roughness: 0.95, side: THREE.DoubleSide })));
  scene.children.at(-1)!.receiveShadow = true;
  const trail = ribbon(points, 0.3, 0.03);
  const line = new THREE.Mesh(trail.geometry, new THREE.MeshBasicMaterial({ color: palette.coral, side: THREE.DoubleSide, toneMapped: false }));
  line.frustumCulled = false;
  scene.add(line);

  const tuk = buildVehicle("tuk");
  tuk.dress("full", sampleBrands.kalu);
  scene.add(tuk.group);

  let playing = false;
  let lap = 0.1;
  let heading = 0;
  let shift = 0;
  const focus = new THREE.Vector3();
  const count = lane.count;

  function pose(at: number, dt: number) {
    const exact = at * count;
    const i = Math.floor(exact);
    const a = points[i % count];
    const b = points[(i + 1) % count];
    const ahead = points[(i + 7) % count];
    const behind = points[(i - 5 + count) % count];
    const x = THREE.MathUtils.lerp(a.x, b.x, exact - i);
    const z = THREE.MathUtils.lerp(a.y, b.y, exact - i);
    heading = Math.atan2(-(ahead.y - behind.y), ahead.x - behind.x);
    tuk.group.position.set(x, 0.012, z);
    tuk.group.rotation.y = heading;
    const target = new THREE.Vector3(x, 0.8, z);
    if (dt) focus.lerp(target, 1 - Math.exp(-2.4 * dt));
    else focus.copy(target);
    const start = Math.max(0, i + count - Math.round(count * 0.42));
    trail.geometry.setDrawRange(start * 6, (i + count - start) * 6);
    camera.position.set(focus.x + 9.4, 10.6, focus.z + 11.6);
    camera.lookAt(focus);
    light.position.copy(focus).add(aim);
    light.target.position.copy(focus);
    sky.position.copy(focus).add(skyAim);
    sky.target.position.copy(focus);
  }

  return {
    apply(state, first) {
      playing = state.playing;
      if (first) pose(lap, 0);
      invalidate();
    },
    frame(dt) {
      if (!playing) {
        pose(lap, reduced() ? 0 : dt);
        return focus.distanceTo(tuk.group.position) > 0.82 && !reduced();
      }
      lap = (lap + dt / LAP) % 1;
      for (const item of tuk.wheels) item.rotation.z -= dt * 11;
      pose(lap, dt);
      return true;
    },
    resize(width, height) {
      // On wide screens the vehicle sits right of centre, clear of the headline.
      shift = width > 900 ? 0.2 : 0;
      camera.fov = width > 900 ? 24 : 27;
      camera.setViewOffset(width, height, -width * shift, -height * 0.02, width, height);
    },
  };
};
