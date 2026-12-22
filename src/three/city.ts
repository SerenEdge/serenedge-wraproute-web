import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { onScreen, palette } from "./kit";
import { lite } from "./quality";
import type { Lights } from "./refine";

/** Metres. A stretch of coast road with the city behind it, sea to the west (-x), north is -z. */
export const BLOCK = 18;
export const LANE = 1.4;
/** The city repeats every four blocks going north, so a drive can loop without a visible join. */
export const PERIOD = BLOCK * 4;

const ROAD = 5.6;
const EAST = 6;
const NORTH = -11;
const SOUTH = 4;

/** The sample day's round trip, as street corners in blocks. */
const corners: [number, number][] = [[0, 1], [0, -2], [2, -2], [2, -1], [3, -1], [3, 1]];

function random(seed: number) {
  let value = seed;
  return () => {
    value = (value * 16807) % 2147483647;
    return value / 2147483647;
  };
}

export type Route = { points: THREE.Vector2[]; count: number; at: (lap: number) => { x: number; z: number; heading: number } };

/** Evenly spaced points round the trip, in the left lane as people drive here. */
export function cityRoute(): Route {
  const path = new THREE.Path();
  const at = corners.map(([x, z], i) => {
    const before = corners[(i + corners.length - 1) % corners.length];
    const after = corners[(i + 1) % corners.length];
    const into = new THREE.Vector2(x - before[0], z - before[1]).normalize();
    const out = new THREE.Vector2(after[0] - x, after[1] - z).normalize();
    // The left of a direction (x, z) is (z, -x); a corner takes the shift of both its streets
    return new THREE.Vector2(x * BLOCK + (into.y + out.y) * LANE, z * BLOCK - (into.x + out.x) * LANE);
  });
  at.forEach((corner, i) => {
    const before = at[(i + at.length - 1) % at.length];
    const after = at[(i + 1) % at.length];
    const enter = corner.clone().add(before.clone().sub(corner).setLength(3.4));
    const leave = corner.clone().add(after.clone().sub(corner).setLength(3.4));
    if (i === 0) path.moveTo(enter.x, enter.y);
    else path.lineTo(enter.x, enter.y);
    path.quadraticCurveTo(corner.x, corner.y, leave.x, leave.y);
  });
  path.closePath();
  const points = path.getSpacedPoints(1200);
  const count = points.length - 1;
  return {
    points,
    count,
    at(lap) {
      const exact = (((lap % 1) + 1) % 1) * count;
      const i = Math.floor(exact);
      const a = points[i % count];
      const b = points[(i + 1) % count];
      const ahead = points[(i + 8) % count];
      const behind = points[(i - 6 + count) % count];
      return {
        x: THREE.MathUtils.lerp(a.x, b.x, exact - i),
        z: THREE.MathUtils.lerp(a.y, b.y, exact - i),
        heading: Math.atan2(-(ahead.y - behind.y), ahead.x - behind.x),
      };
    },
  };
}

/** The line a vehicle leaves behind. `tint` colours each step of the lap. */
export function routeLine({ points, count }: Route, width: number) {
  const positions: number[] = [];
  const index: number[] = [];
  for (let i = 0; i <= count; i += 1) {
    const here = points[i % count];
    const next = points[(i + 1) % count];
    const side = new THREE.Vector2(-(next.y - here.y), next.x - here.x).setLength(width / 2);
    positions.push(here.x + side.x, 0.04, here.y + side.y, here.x - side.x, 0.04, here.y - side.y);
    if (i < count) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  const colours = new THREE.Float32BufferAttribute(new Float32Array(positions.length), 3);
  geometry.setAttribute("color", colours);
  geometry.setIndex(index);
  const line = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, toneMapped: false, fog: false, transparent: true, forceSinglePass: true }));
  line.frustumCulled = false;
  return {
    line,
    tint(colour: (lap: number) => THREE.Color) {
      for (let i = 0; i <= count; i += 1) {
        const { r, g, b } = colour(i / count);
        colours.setXYZ(i * 2, r, g, b);
        colours.setXYZ(i * 2 + 1, r, g, b);
      }
      colours.needsUpdate = true;
    },
    show(from: number, to: number) {
      const start = Math.round(from * count);
      geometry.setDrawRange(start * 6, Math.max(0, Math.round(to * count) - start) * 6);
    },
  };
}

/** Painted walls: a shop at street level, shuttered windows above. The second picture is what glows at night. */
function facade(floors: number, style: number) {
  const width = 256;
  const floor = 160;
  const make = () => {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = floor * floors;
    return canvas.getContext("2d")!;
  };
  const wall = make();
  const glow = make();
  wall.fillStyle = "#ffffff";
  wall.fillRect(0, 0, width, floor * floors);
  glow.fillStyle = "#000000";
  glow.fillRect(0, 0, width, floor * floors);
  const next = random(floors * 31 + style * 7 + 5);
  for (let f = 0; f < floors - 1; f += 1) {
    const y = f * floor;
    wall.fillStyle = "rgb(42 18 16 / 0.16)";
    wall.fillRect(0, y + floor - 8, width, 5);
    const windows = style ? [[28, 80], [148, 80]] : [[22, 52], [102, 52], [182, 52]];
    for (const [x, w] of windows) {
      wall.fillStyle = "#f7f4ec";
      wall.fillRect(x - 6, y + 34, w + 12, 88);
      wall.fillStyle = "#4b3f3a";
      wall.fillRect(x, y + 40, w, 76);
      wall.fillStyle = "#94857b";
      wall.fillRect(x, y + 40, w, 26);
      wall.fillStyle = "#f7f4ec";
      wall.fillRect(x + w / 2 - 2, y + 40, 4, 76);
      wall.fillStyle = "rgb(42 18 16 / 0.22)";
      wall.fillRect(x - 10, y + 122, w + 20, 6);
      if (next() < 0.55) {
        glow.fillStyle = next() < 0.7 ? "#ffcf96" : "#fff1d6";
        glow.fillRect(x, y + 40, w, 76);
      }
    }
  }
  const y = floor * (floors - 1);
  wall.fillStyle = style ? "#5a3a33" : "#a81610";
  wall.fillRect(12, y + 14, width - 24, 28);
  wall.fillStyle = "#f7f4ec";
  wall.fillRect(28, y + 23, style ? 96 : 132, 10);
  for (const [x, open] of [[16, style === 0], [136, true]] as const) {
    wall.fillStyle = open ? "#33211d" : "#bcab98";
    wall.fillRect(x, y + 58, 104, floor - 58);
    if (open) {
      for (let i = 0; i < 12; i += 1) {
        wall.fillStyle = ["#d98a5f", "#f0ddb8", "#a81610", "#f7c9b8"][Math.floor(next() * 4)];
        wall.fillRect(x + 8 + (i % 4) * 23, y + 76 + Math.floor(i / 4) * 24, 17, 14);
      }
      glow.fillStyle = "#ffc27d";
      glow.fillRect(x, y + 58, 104, floor - 58);
    } else {
      wall.fillStyle = "rgb(42 18 16 / 0.18)";
      for (let line = y + 66; line < y + floor; line += 9) wall.fillRect(x, line, 104, 2);
    }
  }
  const texture = (context: CanvasRenderingContext2D) => {
    const map = new THREE.CanvasTexture(context.canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = lite() ? 4 : 8;
    return map;
  };
  return { map: texture(wall), emissiveMap: texture(glow) };
}

function painted(geometry: THREE.BufferGeometry, colour: string) {
  const flat = geometry.index ? geometry.toNonIndexed() : geometry;
  const { r, g, b } = new THREE.Color(colour);
  const count = flat.getAttribute("position").count;
  flat.setAttribute("color", new THREE.Float32BufferAttribute(Array.from({ length: count }, () => [r, g, b]).flat(), 3));
  flat.deleteAttribute("uv");
  return flat;
}

/** A coconut palm, six metres tall, leaning a little. */
function palm() {
  const parts: THREE.BufferGeometry[] = [];
  const simple = lite();
  const trunk = new THREE.CylinderGeometry(0.09, 0.17, 5.6, simple ? 5 : 7, simple ? 5 : 8);
  trunk.translate(0, 2.8, 0);
  const lean = (geometry: THREE.BufferGeometry) => {
    const position = geometry.getAttribute("position");
    for (let i = 0; i < position.count; i += 1) position.setX(i, position.getX(i) - 0.028 * position.getY(i) ** 2);
    geometry.computeVertexNormals();
  };
  parts.push(painted(trunk, "#8a7762"));
  for (let i = 0; i < 11; i += 1) {
    const leaf = new THREE.PlaneGeometry(2.7, 0.62, simple ? 4 : 7, 2);
    leaf.rotateX(-Math.PI / 2);
    leaf.translate(1.35, 0, 0);
    const position = leaf.getAttribute("position");
    const lift = i % 2 ? 0.7 : 0.25;
    for (let v = 0; v < position.count; v += 1) {
      const x = position.getX(v);
      const z = position.getZ(v);
      const along = x / 2.7;
      position.setZ(v, z * Math.sin(Math.PI * Math.min(1, along * 0.82 + 0.14)));
      position.setY(v, lift * x - 0.42 * x * x - Math.abs(z) * 0.55);
    }
    leaf.computeVertexNormals();
    leaf.rotateY((i / 11) * Math.PI * 2);
    leaf.translate(0, 5.6, 0);
    parts.push(painted(leaf, i % 3 ? "#3f7d4c" : "#5b9455"));
  }
  const merged = mergeGeometries(parts);
  lean(merged);
  return merged;
}

/** A broad shade tree. */
function shadeTree() {
  const trunk = new THREE.CylinderGeometry(0.12, 0.2, 2.6, 7);
  trunk.translate(0, 1.3, 0);
  const crown = [[0, 3.5, 0, 1.5], [1, 3.1, 0.3, 1.05], [-0.9, 3.2, 0.5, 1.1], [0.1, 3.1, -1, 1.1]].map(([x, y, z, size], i) => {
    const ball = new THREE.IcosahedronGeometry(size, lite() ? 1 : 2);
    const position = ball.getAttribute("position");
    for (let v = 0; v < position.count; v += 1) {
      const [a, b, c] = [position.getX(v), position.getY(v), position.getZ(v)];
      const bump = 1 + 0.08 * Math.sin(a * 5 + i) * Math.cos(c * 6 + b * 4);
      position.setXYZ(v, a * bump, b * bump * 0.72, c * bump);
    }
    ball.translate(x, y, z);
    ball.computeVertexNormals();
    return painted(ball, i % 2 ? "#3d7a4f" : "#33694a");
  });
  return mergeGeometries([painted(trunk, "#6b5846"), ...crown]);
}

function waves() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 512;
  const context = canvas.getContext("2d")!;
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, 512, 512);
  const next = random(9);
  for (let i = 0; i < 150; i += 1) {
    const [x, y, length] = [next() * 512, next() * 512, 14 + next() * 46];
    context.strokeStyle = next() < 0.5 ? "rgb(0 0 0 / 0.03)" : "rgb(0 0 0 / 0.06)";
    context.globalCompositeOperation = "source-over";
    context.lineWidth = 1.5;
    for (const [ox, oy] of [[0, 0], [-512, 0], [0, -512]]) {
      context.beginPath();
      context.moveTo(x + ox, y + oy - length);
      context.quadraticCurveTo(x + ox + 5, y + oy, x + ox, y + oy + length);
      context.stroke();
    }
  }
  const map = new THREE.CanvasTexture(canvas);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}

export type CityOptions = {
  /** The side of the coast road the palms grow on. Leave them out where words go over the sea. */
  palms?: "sea" | "land" | "none";
  rocks?: boolean;
  /** How many blocks to build inland, for views that never see the rest. */
  blocks?: number;
  /** False leaves only the coast road and the water. */
  shops?: boolean;
};

export type City = {
  root: THREE.Group;
  /** Sun, sky and lit windows for an hour of the day. `sky` overrides the haze colour. */
  hour: (time: number, sky?: string) => void;
  /** Lets the water drift. */
  flow: (dt: number) => void;
  /** Points the lights at a place and sizes their shadows to the view. */
  light: (x: number, z: number, reach: number) => void;
};

const stops: { at: number; sky: string; sun: string; power: number; windows: number }[] = [
  { at: 0, sky: "#2a1210", sun: "#a5a3b8", power: 0.9, windows: 1 },
  { at: 5, sky: "#4a2a26", sun: "#b0a8b8", power: 0.6, windows: 0.9 },
  { at: 6.5, sky: "#e3bfa6", sun: "#ffc79c", power: 2, windows: 0.25 },
  { at: 9, sky: "#f0ddb8", sun: "#fff0da", power: 2.9, windows: 0 },
  { at: 15, sky: "#f0ddb8", sun: "#fff2e0", power: 3, windows: 0 },
  { at: 17.5, sky: "#e6b795", sun: "#ffb27a", power: 2.5, windows: 0.1 },
  { at: 18.8, sky: "#7a4a42", sun: "#e79a7c", power: 1.1, windows: 0.8 },
  { at: 20, sky: "#2a1210", sun: "#a5a3b8", power: 0.95, windows: 1 },
  { at: 24, sky: "#2a1210", sun: "#a5a3b8", power: 0.9, windows: 1 },
];

export function buildCity(scene: THREE.Scene, { key, sky: fill }: Lights, options: CityOptions = {}): City {
  const { palms: palmSide = "sea", rocks: rocky = true, shops = true, blocks = EAST } = options;
  const root = new THREE.Group();
  scene.add(root);
  const matt = (options: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ roughness: 0.92, ...options });
  const place = (x: number, y: number, z: number, w: number, h: number, d: number, turn = 0) =>
    new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), turn), new THREE.Vector3(w, h, d));
  const spread = (geometry: THREE.BufferGeometry, material: THREE.Material | THREE.Material[], items: { matrix: THREE.Matrix4; colour?: string }[], casts = true) => {
    if (!items.length) return;
    const many = new THREE.InstancedMesh(geometry, material, items.length);
    items.forEach((item, i) => {
      many.setMatrixAt(i, item.matrix);
      if (item.colour) many.setColorAt(i, new THREE.Color(item.colour));
    });
    many.castShadow = casts;
    many.receiveShadow = true;
    many.frustumCulled = false;
    root.add(many);
  };
  const box = new THREE.BoxGeometry(1, 1, 1);
  box.translate(0, 0.5, 0);

  const depth = (SOUTH - NORTH) * BLOCK;
  const middle = ((SOUTH + NORTH) / 2) * BLOCK;
  const flat = (material: THREE.Material, x: number, y: number, width: number) => {
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), material);
    plane.rotation.x = -Math.PI / 2;
    plane.position.set(x + width / 2, y, middle);
    plane.receiveShadow = true;
    root.add(plane);
    return plane;
  };
  flat(matt({ color: "#51433f" }), -ROAD / 2, 0, EAST * BLOCK + ROAD);
  const ripples = waves();
  ripples.repeat.set(12, depth / 12);
  // Flat red, the same as the page, so words can stand on it
  const water = new THREE.MeshBasicMaterial({ color: onScreen(palette.tukRed), map: ripples, toneMapped: false });
  const sea = water.color.clone();
  flat(water, -150, -0.9, 150 - ROAD / 2 - 2.6);

  const kerbs: { matrix: THREE.Matrix4 }[] = [];
  const marks: { matrix: THREE.Matrix4 }[] = [];
  const homes = [0, 1, 2, 3, 4, 5].map(() => [] as { matrix: THREE.Matrix4; colour: string }[]);
  const roofs: { matrix: THREE.Matrix4; colour: string }[] = [];
  const awnings: { matrix: THREE.Matrix4; colour: string }[] = [];
  const tanks: { matrix: THREE.Matrix4 }[] = [];
  const palms: { matrix: THREE.Matrix4 }[] = [];
  const trees: { matrix: THREE.Matrix4 }[] = [];
  const lamps: { matrix: THREE.Matrix4 }[] = [];
  const rocks: { matrix: THREE.Matrix4 }[] = [];
  const walls = ["#f1ede2", "#e7d8bf", "#f7e3c4", "#efcfb8", "#f7c9b8", "#f4f1ea", "#dfc3a4"];
  const tiles = ["#b8674a", "#a65a42", "#c17a58", "#94533f"];

  // Promenade, sea wall and palms
  kerbs.push({ matrix: place(-ROAD / 2 - 1.3, 0, middle, 2.6, 0.14, depth) });
  kerbs.push({ matrix: place(-ROAD / 2 - 2.5, 0, middle, 0.3, 0.62, depth) });

  for (let bz = NORTH; bz < SOUTH; bz += 1) {
    const wrapped = ((bz % 4) + 4) % 4;
    const coast = random(1200 + wrapped * 97);
    for (let i = 0; palmSide !== "none" && i < 3; i += 1) palms.push({ matrix: place(palmSide === "sea" ? -ROAD / 2 - 1.7 : ROAD / 2 + 0.7, 0.1, (bz + 0.2 + i * 0.32) * BLOCK + coast() * 2, 1, 0.85 + coast() * 0.35, 1, coast() * 1.6 - 0.8) });
    for (let i = 0; rocky && i < 16; i += 1) {
      const size = 0.7 + coast() * 0.9;
      rocks.push({ matrix: place(-ROAD / 2 - 3.1 - coast() * 0.9, -1.1, (bz + i / 16) * BLOCK, size, size * 0.9, size, coast() * 3) });
    }
    if (shops) for (const z of [0.25, 0.75]) {
      lamps.push({ matrix: place(ROAD / 2 + 0.4, 0.1, (bz + z) * BLOCK, 0.09, 5, 0.09) });
      lamps.push({ matrix: place(ROAD / 2 - 0.1, 5.05, (bz + z) * BLOCK, 1.1, 0.07, 0.16) });
    }
    for (let bx = 0; bx <= EAST; bx += 1) {
      for (let i = 0; i < 6; i += 1) {
        const along = (i + 0.5) / 6;
        if (along * BLOCK < ROAD / 2 + 0.8 || (1 - along) * BLOCK < ROAD / 2 + 0.8) continue;
        marks.push({ matrix: place(bx * BLOCK, 0.012, (bz + along) * BLOCK, 0.13, 0.004, 1.5) });
        if (bx < EAST) marks.push({ matrix: place((bx + along) * BLOCK, 0.012, bz * BLOCK, 1.5, 0.004, 0.13) });
      }
      if (shops && bx < 3) for (let i = -4; i <= 4; i += 1) marks.push({ matrix: place(bx * BLOCK + i * 0.58, 0.012, bz * BLOCK + ROAD / 2 + 1, 0.32, 0.004, 1.7) });
      if (bx >= blocks || !shops) continue;

      const next = random(300 + bx * 131 + wrapped * 977);
      const cx = (bx + 0.5) * BLOCK;
      const cz = (bz + 0.5) * BLOCK;
      const lot = BLOCK - ROAD;
      kerbs.push({ matrix: place(cx, 0, cz, lot, 0.14, lot) });
      if (bx === 1 && wrapped === 3) {
        // A small park
        kerbs.push({ matrix: place(cx, 0.02, cz, 0.01, 0.01, 0.01) });
        for (let i = 0; i < 9; i += 1) trees.push({ matrix: place(cx + (next() - 0.5) * 9, 0.1, cz + (next() - 0.5) * 9, 1 + next() * 0.4, 1 + next() * 0.4, 1 + next() * 0.4, next() * 6) });
        continue;
      }
      const inner = lot - 2.2;
      const across = next() < 0.5 ? 2 : 3;
      const cell = inner / across;
      for (let i = 0; i < across; i += 1) {
        for (const side of [-1, 1]) {
          const floors = next() < 0.28 ? 1 : next() < 0.62 ? 2 : 3;
          const w = cell - 0.12 - next() * 0.35;
          const d = inner / 2 - 0.25 - next() * 0.7;
          const x = cx - inner / 2 + cell * (i + 0.5);
          const z = cz + side * (inner / 4 + 0.1);
          const h = floors * 2.9;
          homes[(floors - 1) * 2 + (next() < 0.5 ? 0 : 1)].push({ matrix: place(x, 0.1, z, w, h, d), colour: walls[Math.floor(next() * walls.length)] });
          if (floors < 3 || next() < 0.3) roofs.push({ matrix: place(x, h + 0.1, z, w * 1.12, 1.15, d * 1.12), colour: tiles[Math.floor(next() * tiles.length)] });
          else {
            homes[0].push({ matrix: place(x - w * 0.2, h + 0.1, z, w * 0.36, 1.7, d * 0.4), colour: walls[5] });
            tanks.push({ matrix: place(x + w * 0.24, h + 0.1, z, 0.95, 1.2, 0.95) });
          }
          if (next() < 0.6) awnings.push({ matrix: place(x, 2.05, z + side * (d / 2 + 0.45), w * 0.86, 0.07, 1), colour: ["#d9231c", "#fff1d6", "#6b4a42", "#f0ddb8"][Math.floor(next() * 4)] });
          if (i === 0 && next() < 0.6) awnings.push({ matrix: place(x - w / 2 - 0.45, 2.05, z, 1, 0.07, d * 0.8), colour: ["#d9231c", "#fff1d6", "#6b4a42"][Math.floor(next() * 3)] });
        }
      }
      if (next() < 0.55) trees.push({ matrix: place(cx + lot / 2 - 0.5, 0.1, cz + (next() - 0.5) * 8, 0.62, 0.8, 0.62, next() * 6) });
      if (next() < 0.55) palms.push({ matrix: place(cx + (next() - 0.5) * 8, 0.1, cz + lot / 2 - 0.4, 0.9, 0.9, 0.9, next() * 6) });
    }
  }

  spread(box, matt({ color: "#d9ccb2" }), kerbs);
  spread(box, matt({ color: "#fff1d6" }), marks, false);
  const lit: THREE.MeshStandardMaterial[] = [];
  const lid = matt({ color: "#dccfb8" });
  homes.forEach((items, i) => {
    const wall = matt({ ...facade(Math.floor(i / 2) + 1, i % 2), emissive: "#ffffff", emissiveIntensity: 0 });
    lit.push(wall);
    spread(box, [wall, wall, lid, lid, wall, wall], items);
  });
  const hip = new THREE.CylinderGeometry(0.16, Math.SQRT1_2, 1, 4, 1);
  hip.rotateY(Math.PI / 4);
  hip.translate(0, 0.5, 0);
  const roof = hip.toNonIndexed();
  roof.computeVertexNormals();
  spread(roof, matt({}), roofs);
  spread(box, matt({}), awnings);
  const drum = new THREE.CylinderGeometry(0.5, 0.5, 1, 16);
  drum.translate(0, 0.5, 0);
  spread(drum, matt({ color: "#2a1210", roughness: 0.6 }), tanks);
  spread(palm(), matt({ vertexColors: true, side: THREE.DoubleSide }), palms);
  spread(shadeTree(), matt({ vertexColors: true }), trees);
  spread(box, matt({ color: "#6b4a42" }), lamps);
  spread(new THREE.DodecahedronGeometry(0.8, 0), matt({ color: "#8f8175" }), rocks);

  const fog = new THREE.Fog(onScreen(palette.tukRed), 40, 130);
  scene.fog = fog;
  scene.background = onScreen(palette.tukRed);
  const aim = new THREE.Vector3(0.62, 1.15, 0.78);
  const colour = new THREE.Color();

  return {
    root,
    hour(time, sky) {
      const i = Math.max(1, stops.findIndex((stop) => stop.at >= time));
      const [a, b] = [stops[i - 1], stops[i]];
      const mix = (time - a.at) / (b.at - a.at);
      fog.color.copy(sky ? onScreen(sky) : colour.set(a.sky));
      if (!sky) fog.color.lerp(colour.set(b.sky), mix);
      (scene.background as THREE.Color).copy(fog.color);
      key.color.set(a.sun).lerp(colour.set(b.sun), mix);
      key.intensity = THREE.MathUtils.lerp(a.power, b.power, mix);
      fill.intensity = 0.25 + key.intensity * 0.42;
      scene.environmentIntensity = 0.16 + key.intensity * 0.19;
      water.color.copy(sea).multiplyScalar(sky ? 1 : THREE.MathUtils.clamp(key.intensity / 2.6, 0.4, 1));
      const windows = THREE.MathUtils.lerp(a.windows, b.windows, mix);
      for (const wall of lit) wall.emissiveIntensity = windows * 1.1;
      // The sun crosses from inland to the sea
      const day = THREE.MathUtils.clamp((time - 6) / 12.5, 0, 1);
      aim.set(Math.cos(day * Math.PI) * 1.1 + 0.001, 0.5 + Math.sin(day * Math.PI) * 0.9, 0.75).normalize();
    },
    flow(dt) {
      ripples.offset.y += dt * 0.02;
      ripples.offset.x += dt * 0.006;
    },
    light(x, z, reach) {
      for (const [item, way] of [[key, aim], [fill, new THREE.Vector3(-0.45, 0.8, 0.35)]] as const) {
        item.target.position.set(x, 0, z);
        item.position.copy(way).multiplyScalar(reach * 2.2).add(item.target.position);
        const view = item.shadow.camera;
        if (view.right !== reach) {
          Object.assign(view, { left: -reach, right: reach, top: reach, bottom: -reach, far: reach * 5 });
          view.updateProjectionMatrix();
          item.shadow.normalBias = reach * 0.0022;
          (scene.userData.lights as Lights).reach = reach;
        }
      }
    },
  };
}
