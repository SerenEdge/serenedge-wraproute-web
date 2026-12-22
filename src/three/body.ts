import * as THREE from "three";
import { finish, printFamily, type Artwork } from "./kit";
import { lite } from "./quality";

/**
 * One horizontal outline of a vehicle body: a rounded rectangle seen from above.
 * Front and back have their own height, so a bonnet can sit lower than a boot.
 */
export type Ring = { front: [x: number, y: number]; back: [x: number, y: number]; half: number; rf: number; rb: number };

export type Face = "left" | "right" | "front" | "back";
type Bounds = { x: [number, number]; y: [number, number]; half: number };

const GLASS = "#18302c";

/** Draws on one face in world units: x forward (or z across), y up. Text always reads the right way round. */
export class Pen {
  constructor(
    readonly face: Face,
    private readonly color: CanvasRenderingContext2D,
    private readonly rough: CanvasRenderingContext2D,
    private readonly mirrored: boolean,
  ) {}

  fill(path: Path2D, color: string | CanvasGradient, roughness = 0.4) {
    this.color.fillStyle = color;
    this.color.fill(path);
    this.rough.fillStyle = `rgb(0 ${Math.round(roughness * 255)} 0)`;
    this.rough.fill(path);
  }

  /** Opens a hole right through the panel, for wheel arches. */
  cut(path: Path2D) {
    this.color.globalCompositeOperation = "destination-out";
    this.color.fill(path);
    this.color.globalCompositeOperation = "source-over";
  }

  line(path: Path2D, color = "rgb(16 35 31 / 0.4)", width = 0.009) {
    this.color.strokeStyle = color;
    this.color.lineWidth = width;
    this.color.lineJoin = this.color.lineCap = "round";
    this.color.stroke(path);
  }

  /** Dark glass with a soft sky reflection near the top and a rubber edge. */
  glass(path: Path2D, bottom: number, top: number) {
    const tone = this.color.createLinearGradient(0, bottom, 0, top);
    tone.addColorStop(0, "#122622");
    tone.addColorStop(0.6, GLASS);
    tone.addColorStop(1, "#3a5a55");
    this.fill(path, tone, 0.06);
    this.line(path, "#0d1917", 0.022);
  }

  /** The printed design: colour, rings growing from one corner, brand and line. */
  art(path: Path2D, art: Artwork, box: { x: number; y: number; width: number; height: number }, corner: [number, number], reach: number) {
    this.fill(path, art.fill, 0.36);
    const ink = this.color;
    ink.save();
    ink.clip(path);
    ink.fillStyle = art.text;
    for (const [size, alpha] of [[1, 0.08], [0.72, 0.09], [0.44, 0.12]]) {
      ink.globalAlpha = alpha;
      ink.beginPath();
      ink.arc(corner[0], corner[1], reach * size, 0, Math.PI * 2);
      ink.fill();
    }
    ink.restore();
    if (box.width) this.brand(art, box);
  }

  brand(art: Artwork, { x, y, width, height }: { x: number; y: number; width: number; height: number }) {
    const ink = this.color;
    ink.save();
    ink.translate(x, y);
    // Canvas text is laid out in hundredths, because very small font sizes are clamped.
    ink.scale(this.mirrored ? -0.01 : 0.01, -0.01);
    ink.fillStyle = art.text;
    ink.textAlign = "center";
    ink.textBaseline = "middle";
    let size = height * 62;
    ink.font = `600 ${size}px ${printFamily()}`;
    size *= Math.min(1, (width * 100) / ink.measureText(art.brand).width);
    ink.font = `600 ${size}px ${printFamily()}`;
    ink.fillText(art.brand, 0, -size * 0.24);
    ink.font = `500 ${size * 0.4}px ${printFamily()}`;
    ink.fillText(art.line, 0, size * 0.56);
    ink.restore();
  }

  label(text: string, x: number, y: number, size: number, color: string) {
    const ink = this.color;
    ink.save();
    ink.translate(x, y);
    ink.scale(this.mirrored ? -0.01 : 0.01, -0.01);
    ink.fillStyle = color;
    ink.textAlign = "center";
    ink.textBaseline = "middle";
    ink.font = `600 ${size * 100}px ${printFamily()}`;
    ink.fillText(text, 0, 0);
    ink.restore();
  }
}

/** A path from points, or a rounded box around a centre. */
export function poly(points: [number, number][], radius = 0) {
  const path = new Path2D();
  const count = points.length;
  points.forEach((point, i) => {
    const before = points[(i + count - 1) % count];
    const after = points[(i + 1) % count];
    const toward = ([x, y]: [number, number]) => {
      const length = Math.hypot(x - point[0], y - point[1]);
      const t = Math.min(0.5, radius / length);
      return [point[0] + (x - point[0]) * t, point[1] + (y - point[1]) * t] as const;
    };
    const enter = toward(before);
    const leave = toward(after);
    if (i === 0) path.moveTo(...enter);
    else path.lineTo(...enter);
    path.quadraticCurveTo(point[0], point[1], ...leave);
  });
  path.closePath();
  return path;
}

export const box = (x: number, y: number, width: number, height: number, radius = 0.02) =>
  poly([[x - width / 2, y - height / 2], [x + width / 2, y - height / 2], [x + width / 2, y + height / 2], [x - width / 2, y + height / 2]], radius);

export function disc(x: number, y: number, radius: number) {
  const path = new Path2D();
  path.arc(x, y, radius, 0, Math.PI * 2);
  return path;
}

export function open(points: [number, number][]) {
  const path = new Path2D();
  points.forEach(([x, y], i) => (i ? path.lineTo(x, y) : path.moveTo(x, y)));
  return path;
}

/** The painted surface of a body: one picture per face, redrawn when the wrap changes. */
export class Skin {
  readonly materials: Record<Face | "roof" | "under", THREE.MeshPhysicalMaterial>;
  private readonly sheets: { pen: Pen; clear: (color: string) => void; textures: THREE.Texture[] }[] = [];

  constructor(readonly bounds: Bounds, density: number, clearcoat = 0.7) {
    const make = (face: Face) => {
      const side = face === "left" || face === "right";
      const [low, high] = side ? bounds.x : [-bounds.half, bounds.half];
      const mirrored = face === "left" || face === "front";
      const [bottom, top] = bounds.y;
      const layer = (scale: number) => {
        const canvas = document.createElement("canvas");
        canvas.width = Math.round((high - low) * density * scale);
        canvas.height = Math.round((top - bottom) * density * scale);
        const ink = canvas.getContext("2d")!;
        const k = density * scale;
        ink.setTransform(mirrored ? -k : k, 0, 0, -k, mirrored ? high * k : -low * k, top * k);
        const texture = new THREE.CanvasTexture(canvas);
        texture.anisotropy = lite() ? 4 : 16;
        return { ink, texture };
      };
      const color = layer(1);
      const rough = layer(0.5);
      color.texture.colorSpace = THREE.SRGBColorSpace;
      this.sheets.push({
        pen: new Pen(face, color.ink, rough.ink, mirrored),
        clear: (base) => {
          for (const [ink, tone] of [[color.ink, base], [rough.ink, "rgb(0 97 0)"]] as const) {
            ink.fillStyle = tone;
            ink.fillRect(low, bottom, high - low, top - bottom);
          }
        },
        textures: [color.texture, rough.texture],
      });
      return finish("#ffffff", { map: color.texture, roughnessMap: rough.texture, roughness: 1, clearcoat, alphaTest: 0.5 });
    };
    this.materials = {
      left: make("left"),
      right: make("right"),
      front: make("front"),
      back: make("back"),
      roof: finish("#ffffff", { roughness: 0.38, clearcoat }),
      under: finish("#1b2624", { roughness: 0.9 }),
    };
  }

  paint(base: string, draw: (pen: Pen, side: boolean) => void) {
    this.materials.roof.color.set(base);
    for (const { pen, clear, textures } of this.sheets) {
      clear(base);
      draw(pen, pen.face === "left" || pen.face === "right");
      for (const texture of textures) texture.needsUpdate = true;
    }
  }
}

/** Smooth interpolation that never overshoots, so flat panels stay flat. */
function monotone(values: number[]) {
  const n = values.length;
  const slope = values.slice(1).map((value, i) => value - values[i]);
  const tangent = values.map((_, i) => {
    const a = slope[Math.max(0, i - 1)];
    const b = slope[Math.min(n - 2, i)];
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  });
  return (t: number) => {
    const i = Math.min(n - 2, Math.floor(t));
    const s = t - i;
    const s2 = s * s;
    const s3 = s2 * s;
    return values[i] * (2 * s3 - 3 * s2 + 1) + tangent[i] * (s3 - 2 * s2 + s) + values[i + 1] * (3 * s2 - 2 * s3) + tangent[i + 1] * (s3 - s2);
  };
}

type LoftOptions = {
  /** Rings below this index are the underside, rings from `roof` up are plain roof. */
  under?: number;
  roof?: number;
  /** Leave the front open, as on a tuk-tuk's tent. */
  openFront?: boolean;
  /** Colour of the inside, for open shells. */
  lining?: string;
  steps?: number;
};

/** Stacks rings into one smooth body and dresses it in a skin. */
export function loft(rings: Ring[], skin: Skin, { under = 0, roof = rings.length, openFront = false, lining, steps = lite() ? 5 : 11 }: LoftOptions = {}) {
  const curve = (pick: (ring: Ring) => number) => monotone(rings.map(pick));
  const at = {
    fx: curve((r) => r.front[0]),
    fy: curve((r) => r.front[1]),
    bx: curve((r) => r.back[0]),
    by: curve((r) => r.back[1]),
    half: curve((r) => r.half),
    rf: curve((r) => r.rf),
    rb: curve((r) => r.rb),
  };
  const rows = (rings.length - 1) * steps;
  const simple = lite();
  const CORNER = simple ? 8 : 14;
  const SIDE = simple ? 10 : 24;
  const END = simple ? 6 : 12;

  // Column faces, going round from the middle of the back.
  const faces: Face[] = [
    ...Array<Face>(END / 2 + CORNER / 2).fill("back"),
    ...Array<Face>(CORNER / 2 + SIDE + CORNER / 2).fill("right"),
    ...Array<Face>(CORNER + END).fill("front"),
    ...Array<Face>(CORNER / 2 + SIDE + CORNER / 2).fill("left"),
    ...Array<Face>(CORNER / 2 + END / 2).fill("back"),
  ];
  const columns = faces.length;
  const positions: number[] = [];

  for (let row = 0; row <= rows; row += 1) {
    const t = row / steps;
    const [fx, fy, bx, by, half] = [at.fx(t), at.fy(t), at.bx(t), at.by(t), at.half(t)];
    const limit = Math.min(half, (fx - bx) / 2);
    const rf = Math.min(at.rf(t), limit);
    const rb = Math.min(at.rb(t), limit);
    const outline: [number, number][] = [];
    for (let i = 0; i < END / 2; i += 1) outline.push([bx, (half - rb) * (i / (END / 2))]);
    for (let i = 0; i < CORNER; i += 1) {
      const a = (i / CORNER) * (Math.PI / 2);
      outline.push([bx + rb - rb * Math.cos(a), half - rb + rb * Math.sin(a)]);
    }
    for (let i = 0; i < SIDE; i += 1) outline.push([bx + rb + (fx - rf - bx - rb) * (i / SIDE), half]);
    for (let i = 0; i < CORNER; i += 1) {
      const a = (i / CORNER) * (Math.PI / 2);
      outline.push([fx - rf + rf * Math.sin(a), half - rf + rf * Math.cos(a)]);
    }
    for (let i = 0; i < END / 2; i += 1) outline.push([fx, (half - rf) * (1 - i / (END / 2))]);
    const mirror = outline.slice(1).reverse().map(([x, z]): [number, number] => [x, -z]);
    const loop = [...outline, [fx, 0] as [number, number], ...mirror];
    for (const [x, z] of loop) positions.push(x, by + (fy - by) * THREE.MathUtils.clamp((x - bx) / (fx - bx || 1), 0, 1), z);
  }

  const id = (row: number, column: number) => row * columns + (column % columns);
  const quad = (row: number, column: number) => [id(row, column), id(row, column + 1), id(row + 1, column), id(row + 1, column), id(row, column + 1), id(row + 1, column + 1)];
  const smooth = new THREE.BufferGeometry();
  smooth.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  const every: number[] = [];
  for (let row = 0; row < rows; row += 1) for (let column = 0; column < columns; column += 1) every.push(...quad(row, column));
  smooth.setIndex(every);
  smooth.computeVertexNormals();
  const normals = smooth.attributes.normal;

  // Split by face, so each keeps its own picture while the shading stays continuous.
  const kinds = ["left", "right", "front", "back", "roof", "under"] as const;
  const { x: [x0, x1], y: [y0, y1], half: span } = skin.bounds;
  const out = { position: [] as number[], normal: [] as number[], uv: [] as number[] };
  const geometry = new THREE.BufferGeometry();
  const order: number[] = [];
  kinds.forEach((kind, k) => {
    const start = order.length;
    const seen = new Map<number, number>();
    for (let row = 0; row < rows; row += 1) {
      const region = row < under * steps ? "under" : row >= roof * steps ? "roof" : null;
      for (let column = 0; column < columns; column += 1) {
        const face = faces[column];
        if ((region ?? face) !== kind || (openFront && face === "front")) continue;
        for (const i of quad(row, column)) {
          const known = seen.get(i);
          if (known !== undefined) {
            order.push(known);
            continue;
          }
          seen.set(i, out.position.length / 3);
          order.push(out.position.length / 3);
          const [x, y, z] = [positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2]];
          out.position.push(x, y, z);
          out.normal.push(normals.getX(i), normals.getY(i), normals.getZ(i));
          const across = face === "right" ? (x - x0) / (x1 - x0) : face === "left" ? (x1 - x) / (x1 - x0) : face === "back" ? (z + span) / (span * 2) : (span - z) / (span * 2);
          out.uv.push(across, (y - y0) / (y1 - y0));
        }
      }
    }
    geometry.addGroup(start, order.length - start, k);
  });
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(out.position, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(out.normal, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(out.uv, 2));
  geometry.setIndex(order);
  smooth.dispose();

  const group = new THREE.Group();
  const shell = new THREE.Mesh(geometry, kinds.map((kind) => skin.materials[kind]));
  shell.castShadow = shell.receiveShadow = true;
  group.add(shell);
  if (lining) {
    const plain = geometry.clone();
    plain.clearGroups();
    group.add(new THREE.Mesh(plain, finish(lining, { roughness: 0.9, side: THREE.BackSide })));
  }
  return group;
}
