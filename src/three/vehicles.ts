import * as THREE from "three";
import { box, disc, loft, open, poly, Skin, type Pen, type Ring } from "./body";
import { finish, fuse, mesh, pause, rod, roundedRect, slab, type Artwork } from "./kit";
import { lite } from "./quality";

export type VehicleKind = "tuk" | "bus" | "van" | "car";
/** A tuk-tuk wears its ad on the tent or all over. The rest take a rear, side or full wrap. */
export type Coverage = "none" | "tent" | "rear" | "side" | "full";

export type Vehicle = {
  group: THREE.Group;
  wheels: THREE.Object3D[];
  length: number;
  height: number;
  dress: (coverage: Coverage, art: Artwork) => void;
};

/** A vehicle is built in steps, so the page can move between them. */
type Building = Generator<void, Vehicle>;

const WHITE = "#e3e8e6";
const TUK_GREEN = "#17924f";
const RUBBER = "#201e1d";
const TRIM = "#282423";
const CHROME = "#d8d5d1";
const LAMP = "#b6b2ad";
const AMBER = "#f08a24";
const RED = "#c22f22";

const lens = (color = "#f8f6f2") => finish(color, { roughness: 0.08, clearcoat: 1 });

const ring = (yf: number, xf: number, yb: number, xb: number, half: number, rf: number, rb: number): Ring => ({ front: [xf, yf], back: [xb, yb], half, rf, rb });

/** `spokes` gives alloys, otherwise a pressed steel rim with round holes. */
function wheel(radius: number, width: number, spokes = 0) {
  const group = new THREE.Group();
  const round = lite() ? 20 : 48;
  const profile = [[0.62, -0.5], [0.9, -0.5], [1, -0.3], [1, 0.3], [0.9, 0.5], [0.62, 0.5]].map(([r, w]) => new THREE.Vector2(radius * r, width * w));
  const flat: [number, number, number] = [Math.PI / 2, 0, 0];
  group.add(mesh(new THREE.LatheGeometry(profile, round), finish(RUBBER, { roughness: 0.85, side: THREE.DoubleSide }), [0, 0, 0], flat));
  const metal = finish("#d4d0cb", { metalness: 0.75, roughness: 0.32 });
  const dark = finish("#2f2b29", { roughness: 0.7 });
  group.add(mesh(new THREE.TorusGeometry(radius * 0.63, radius * 0.035, lite() ? 5 : 10, round), metal, [0, 0, width * 0.46]));
  group.add(mesh(new THREE.TorusGeometry(radius * 0.63, radius * 0.035, lite() ? 5 : 10, round), metal, [0, 0, -width * 0.46]));
  if (spokes) {
    group.add(mesh(new THREE.CylinderGeometry(radius * 0.62, radius * 0.62, width * 0.5, 40), dark, [0, 0, 0], flat));
    for (let i = 0; i < spokes; i += 1) {
      const angle = (i / spokes) * Math.PI * 2;
      group.add(mesh(slab(roundedRect(radius * 0.6, radius * 0.13, radius * 0.05), width * 0.86, 0.008), metal, [Math.cos(angle) * radius * 0.33, Math.sin(angle) * radius * 0.33, 0], [0, 0, angle]));
    }
    group.add(mesh(new THREE.CylinderGeometry(radius * 0.16, radius * 0.16, width * 0.92, 24), metal, [0, 0, 0], flat));
  } else {
    group.add(mesh(new THREE.CylinderGeometry(radius * 0.62, radius * 0.62, width * 0.7, 40), metal, [0, 0, 0], flat));
    group.add(mesh(new THREE.CylinderGeometry(radius * 0.24, radius * 0.28, width * 0.9, 24), metal, [0, 0, 0], flat));
    for (let i = 0; i < 8; i += 1) {
      const angle = (i / 8) * Math.PI * 2;
      group.add(mesh(new THREE.CylinderGeometry(radius * 0.06, radius * 0.06, width * 0.72, 12), dark, [Math.cos(angle) * radius * 0.45, Math.sin(angle) * radius * 0.45, 0], flat));
    }
  }
  return fuse(group);
}

/** Four wheels set just proud of the body. */
function* axles(group: THREE.Group, radius: number, half: number, at: number[], spokes: number): Generator<void, THREE.Object3D[]> {
  const wheels: THREE.Object3D[] = [];
  for (const x of at) {
    for (const z of [-1, 1]) {
      const item = wheel(radius, 0.19, spokes);
      item.position.set(x, radius, z * (half - 0.07));
      wheels.push(item);
      group.add(well(x, radius, z * (half - 0.3), z * (half - 0.015)));
      yield;
    }
  }
  group.add(...wheels);
  return wheels;
}

/** Cuts the arch out of the panel and rolls a lip around it. */
const arch = (pen: Pen, x: number, radius: number) => {
  pen.line(disc(x, radius, radius * 1.21), "rgb(42 18 16 / 0.28)", 0.022);
  pen.cut(disc(x, radius, radius * 1.17));
};

/** The dark tub inside an arch, so nothing shows through it. */
function well(x: number, radius: number, inner: number, outer: number) {
  const group = new THREE.Group();
  const liner = finish("#1a1716", { roughness: 0.95, side: THREE.DoubleSide });
  const r = radius * 1.24;
  const depth = Math.abs(outer - inner);
  const roof = mesh(new THREE.CylinderGeometry(r, r, depth, 40, 1, true, Math.PI / 2, Math.PI), liner, [x, radius, (inner + outer) / 2], [Math.PI / 2, 0, 0]);
  // The housing stops at axle height, so it never hangs below the body
  const wall = mesh(new THREE.CircleGeometry(r, 40, 0, Math.PI), liner, [x, radius, inner]);
  group.add(roof, wall);
  return group;
}

function plate(pen: Pen, x: number, y: number, back: boolean) {
  pen.fill(box(x, y, 0.4, 0.13, 0.015), back ? "#f2c230" : "#faf8f4", 0.5);
  pen.label("WR 2026", x, y, 0.085, "#2a1210");
}

/** Only redraw when the wrap really changes. */
function once(draw: (coverage: Coverage, art: Artwork) => void) {
  let last = "";
  return (coverage: Coverage, art: Artwork) => {
    const key = [coverage, art.fill].join();
    if (key === last) return;
    last = key;
    draw(coverage, art);
  };
}

/** Three-wheeler with a canvas tent, open sides, a wide front shell and twin headlamps. */
function* buildTuk(detail: number): Building {
  const group = new THREE.Group();
  const body = new Skin({ x: [-1.3, 1.3], y: [0.3, 1.1], half: 0.68 }, 1100 * detail, 0.8);
  const shell = new Skin({ x: [0.4, 1.3], y: [0.3, 1.1], half: 0.68 }, 1100 * detail, 0.8);
  const tent = new Skin({ x: [-1.3, 1.0], y: [0.92, 1.8], half: 0.68 }, 1100 * detail, 0.15);
  const dark = finish(TRIM, { roughness: 0.65 });
  const metal = finish(CHROME, { metalness: 0.9, roughness: 0.25 });
  const painted = finish(TUK_GREEN, { roughness: 0.36, clearcoat: 0.8 });
  const seat = finish("#3f3b39", { roughness: 0.75 });

  // Front shell, rear tub, tent roof and the tent wall that wraps the passenger seat
  group.add(
    loft([ring(0.33, 0.7, 0.33, 0.52, 0.001, 0.001, 0.001), ring(0.34, 0.92, 0.34, 0.48, 0.52, 0.26, 0.03), ring(0.46, 1.1, 0.44, 0.47, 0.6, 0.32, 0.03), ring(0.74, 1.18, 0.74, 0.48, 0.635, 0.34, 0.03), ring(0.96, 1.13, 0.98, 0.5, 0.63, 0.28, 0.03), ring(1.05, 1.05, 1.06, 0.62, 0.61, 0.16, 0.03), ring(1.07, 1.0, 1.07, 0.72, 0.001, 0.001, 0.001)], shell, { under: 1, roof: 5 }),
    loft([ring(0.33, -0.1, 0.33, -1.14, 0.56, 0.01, 0.12), ring(0.42, -0.1, 0.42, -1.24, 0.625, 0.01, 0.15), ring(0.9, -0.1, 0.9, -1.26, 0.64, 0.01, 0.15), ring(0.97, -0.1, 0.97, -1.25, 0.63, 0.01, 0.15)], body, { openFront: true, lining: "#2e2a28" }),
    loft([ring(0.94, -0.6, 0.94, -1.275, 0.655, 0.01, 0.16), ring(1.2, -0.6, 1.2, -1.26, 0.65, 0.01, 0.17), ring(1.56, -0.56, 1.56, -1.25, 0.64, 0.01, 0.18)], tent, { openFront: true, lining: "#1f1c1b" }),
    loft([ring(1.54, 0.9, 1.54, -1.25, 0.64, 0.14, 0.18), ring(1.63, 0.94, 1.63, -1.255, 0.645, 0.16, 0.19), ring(1.7, 0.88, 1.7, -1.19, 0.59, 0.24, 0.28), ring(1.75, 0.68, 1.76, -1.0, 0.4, 0.38, 0.38), ring(1.77, 0.4, 1.78, -0.7, 0.001, 0.001, 0.001)], tent, { roof: 2, lining: "#1f1c1b" }),
  );
  yield;
  // Piped seams where the tent panels are stitched
  const piping = finish("#120f0e", { roughness: 0.8 });
  for (const z of [-1, 1]) {
    group.add(rod([-0.6, 0.95, z * 0.655], [-0.56, 1.55, z * 0.645], 0.012, piping));
    group.add(rod([-1.08, 1.555, z * 0.647], [0.78, 1.555, z * 0.647], 0.01, piping));
  }

  yield;
  // Windscreen: painted frame, rubber seal and clear glass
  const outer = roundedRect(1.22, 0.62, 0.12);
  outer.holes.push(roundedRect(1.08, 0.49, 0.09));
  const seal = roundedRect(1.09, 0.5, 0.09);
  seal.holes.push(roundedRect(1.03, 0.44, 0.07));
  const pane = mesh(new THREE.ShapeGeometry(roundedRect(1.05, 0.46, 0.07)), finish("#e6e2dc", { roughness: 0.04, transparent: true, opacity: 0.3, side: THREE.DoubleSide }));
  pane.castShadow = false;
  const screen = new THREE.Group();
  screen.add(mesh(slab(outer, 0.09, 0.03), painted), mesh(slab(seal, 0.06, 0.01), dark, [0, 0, 0.025]), pane, rod([0.1, -0.24, 0.06], [0.24, 0.08, 0.06], 0.008, dark));
  screen.rotation.y = Math.PI / 2;
  const lean = new THREE.Group();
  lean.add(screen);
  lean.position.set(0.965, 1.33, 0);
  lean.rotation.z = 0.2;
  group.add(lean);

  yield;
  // Black tubing, seats, floor and controls
  for (const z of [-0.6, 0.6]) {
    group.add(rod([-0.12, 0.9, z], [-0.1, 1.62, z], 0.026, dark));
    group.add(rod([0.98, 1.2, z], [1.02, 1.3, z * 1.24], 0.014, dark));
    group.add(mesh(slab(roundedRect(0.15, 0.24, 0.05), 0.08, 0.03), dark, [1.02, 1.36, z * 1.27], [0, Math.PI / 2, 0]));
    group.add(mesh(slab(roundedRect(0.26, 0.05, 0.02), 0.02, 0.005), dark, [0.56, 0.9, z * 1.04]));
  }
  for (const y of [1.0, 1.24]) group.add(rod([-0.12, y, -0.6], [-0.12, y, 0.6], 0.02, dark));
  yield;
  // A closed floor, engine box and wheel housings: no wheel or road shows from inside
  group.add(mesh(slab(roundedRect(1.24, 0.06, 0.02), 1.2, 0.015), dark, [0.14, 0.36, 0]), mesh(new THREE.BoxGeometry(0.78, 0.46, 0.92), dark, [-0.84, 0.52, 0]));
  group.add(mesh(slab(roundedRect(1.22, 0.42, 0.03), 0.04, 0.012), seat, [-0.46, 0.56, 0], [0, Math.PI / 2, 0]));
  group.add(mesh(new THREE.BoxGeometry(0.66, 0.03, 1.2), dark, [-0.78, 0.71, 0]));
  for (let i = -5; i < 6; i += 1) group.add(mesh(new THREE.BoxGeometry(0.86, 0.012, 0.022), finish("#151211", { roughness: 0.95 }), [0.02, 0.394, i * 0.1]));
  for (const z of [-1, 1]) group.add(well(-0.78, 0.25, z * 0.46, z * 0.6));
  yield;
  group.add(mesh(slab(roundedRect(0.56, 0.16, 0.07), 1.2, 0.05), seat, [-0.72, 0.8, 0]), mesh(slab(roundedRect(0.16, 0.56, 0.07), 1.18, 0.05), seat, [-1.06, 1.08, 0], [0, 0, 0.12]));
  group.add(mesh(slab(roundedRect(0.4, 0.14, 0.06), 0.6, 0.05), seat, [0.14, 0.78, 0]), mesh(new THREE.BoxGeometry(0.3, 0.34, 0.5), dark, [0.14, 0.54, 0]));
  group.add(rod([0.72, 0.6, 0], [0.62, 1.08, 0], 0.026, dark), rod([0.61, 1.1, -0.3], [0.61, 1.1, 0.3], 0.02, dark));

  yield;
  // Twin headlamps and amber indicators on the black mask
  for (const z of [-1, 1]) {
    const out: [number, number, number] = [0, z * -0.32, -Math.PI / 2];
    group.add(mesh(new THREE.CylinderGeometry(0.093, 0.1, 0.08, 36), metal, [1.125, 0.8, z * 0.4], out));
    const glass = mesh(new THREE.SphereGeometry(0.086, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), lens(), [1.158, 0.8, z * 0.412], out);
    glass.scale.y = 0.45;
    group.add(glass);
    group.add(mesh(slab(roundedRect(0.17, 0.06, 0.02), 0.04, 0.012), lens(AMBER), [1.085, 0.985, z * 0.44], [0, Math.PI / 2 - z * 0.3, 0]));
    group.add(mesh(slab(roundedRect(0.1, 0.23, 0.02), 0.04, 0.012), lens(RED), [-1.235, 0.7, z * 0.53], [0, -Math.PI / 2 + z * 0.28, 0]));
    group.add(mesh(slab(roundedRect(0.08, 0.07, 0.01), 0.045, 0.008), lens(), [-1.238, 0.7, z * 0.53], [0, -Math.PI / 2 + z * 0.28, 0]));
    group.add(mesh(new THREE.BoxGeometry(0.02, 0.2, 0.26), dark, [-1.05, 0.23, z * 0.6], [0, 0, -0.12]));
    yield;
    // Rear mudguard
    const guard = new THREE.Shape();
    guard.absarc(0, 0, 0.35, 0.1, Math.PI - 0.1, false);
    guard.absarc(0, 0, 0.3, Math.PI - 0.1, 0.1, true);
    group.add(mesh(slab(guard, 0.16, 0.03), painted, [-0.78, 0.25, z * 0.65]));
  }
  group.add(mesh(slab(roundedRect(1.2, 0.1, 0.04), 0.1, 0.03), painted, [-1.25, 0.4, 0], [0, -Math.PI / 2, 0]));
  group.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.42, 20), dark, [-1.02, 0.27, 0], [Math.PI / 2, 0, 0]));

  yield;
  // Front wheel, fork and painted mudguard
  const wheels = [wheel(0.25, 0.13), wheel(0.25, 0.14), wheel(0.25, 0.14)];
  wheels[0].position.set(1.04, 0.25, 0);
  wheels[1].position.set(-0.78, 0.25, 0.6);
  wheels[2].position.set(-0.78, 0.25, -0.6);
  group.add(...wheels);
  const front = new THREE.Shape();
  front.absarc(0, 0, 0.335, 0.3, Math.PI * 0.72, false);
  front.absarc(0, 0, 0.285, Math.PI * 0.72, 0.3, true);
  group.add(mesh(slab(front, 0.24, 0.035), painted, [1.04, 0.25, 0]), rod([1.04, 0.25, 0.1], [0.98, 0.6, 0.1], 0.024, dark), rod([1.04, 0.25, -0.1], [0.98, 0.6, -0.1], 0.024, dark));

  const dress = once((coverage, art) => {
    const full = coverage === "full";
    const base = full ? art.fill : TUK_GREEN;
    // Bumper, mudguards and screen frame stay dark under a full wrap, as on the real vehicle
    painted.color.set(full ? "#1d0f0d" : base);

    body.paint(base, (pen, side) => {
      if (side) {
        if (full) {
          pen.logo(art, -0.63, 0.765, 0.9);
        } else {
          // Ribbed black door insert, as on the real vehicle
          pen.fill(poly([[-0.46, 0.9], [-0.14, 0.9], [-0.14, 0.52], [-0.22, 0.38], [-0.4, 0.38], [-0.46, 0.5]], 0.05), TRIM, 0.7);
          for (let y = 0.5; y < 0.86; y += 0.085) pen.line(open([[-0.42, y], [-0.18, y]]), "#443f3d", 0.012);
          pen.line(open([[-1.2, 0.66], [-0.52, 0.66]]), "rgb(8 40 22 / 0.45)");
        }
        pen.line(open([[-0.5, 0.36], [-0.5, 0.95]]), "rgb(8 30 22 / 0.4)");
        pen.cut(disc(-0.78, 0.25, 0.3));
      }
      if (pen.face === "back") {
        // Engine cover with slots
        pen.line(box(0, 0.7, 0.72, 0.46, 0.03), "rgb(8 30 22 / 0.5)", 0.012);
        for (const x of [-0.17, 0.17]) for (let i = 0; i < 4; i += 1) pen.fill(box(x, 0.86 - i * 0.085, 0.26, 0.042, 0.02), "#1e1a19", 0.8);
        plate(pen, 0, 0.515, true);
      }
    });

    shell.paint(base, (pen) => {
      if (pen.face === "back") pen.fill(box(0, 0.7, 1.4, 0.8, 0), TRIM, 0.7);
      if (pen.face === "front") {
        // Black mask joining the lamps, then the vent
        pen.fill(poly([[-0.6, 0.93], [0.6, 0.93], [0.57, 0.7], [0.32, 0.66], [0.17, 0.5], [-0.17, 0.5], [-0.32, 0.66], [-0.57, 0.7]], 0.05), TRIM, 0.45);
        for (let i = 0; i < 4; i += 1) pen.line(open([[-0.13 + i * 0.012, 0.67 - i * 0.034], [0.13 - i * 0.012, 0.67 - i * 0.034]]), "#534e4b", 0.011);
        pen.line(open([[-0.6, 1.0], [0.6, 1.0]]), "rgb(8 30 22 / 0.4)");
      }
    });

    const wrapped = coverage === "tent" || full;
    tent.paint(wrapped ? art.fill : "#222b2a", (pen, side) => {
      // The tent has a window at the back only
      if (side && wrapped) pen.road(art, [[1.05, 1.632], [-0.76, 1.632], [-0.76, 1.13], [-1.05, 1.13]], 0.115);
      if (pen.face === "front" && wrapped) pen.logo(art, 0, 1.664, 0.42);
      if (pen.face === "back") {
        if (wrapped) pen.logo(art, 0, 1.145, 0.96);
        const pane = wrapped ? poly([[-0.37, 1.29], [0.37, 1.29], [0.345, 1.53], [-0.345, 1.53]], 0.07) : poly([[-0.36, 1.16], [0.36, 1.16], [0.33, 1.46], [-0.33, 1.46]], 0.08);
        pen.glass(pane, 1.16, 1.54);
        pen.line(open([[-0.66, 0.965], [0.66, 0.965]]), "rgb(20 10 9 / 0.5)", 0.012);
        for (let x = -0.6; x <= 0.61; x += 0.2) pen.fill(disc(x, 0.965, 0.012), CHROME, 0.2);
      }
      if (!wrapped && (side || pen.face === "back")) pen.line(open([[-1.3, 1.6], [1.3, 1.6]]), "#141110", 0.01);
    });
  });

  return { group, wheels, length: 2.65, height: 1.78, dress };
}

type Shape = {
  side: Path2D;
  logo: { x: number; y: number; width: number };
  /** Runs over the glass as printed film, so it is painted after the windows. */
  road?: { points: [number, number][]; width: number };
};

/** The wrap shared by closed bodies: rear panel, side panels or everything. */
function wrapBody(pen: Pen, side: boolean, coverage: Coverage, art: Artwork, flank: Shape, tail: Shape) {
  const here = side ? flank : pen.face === "back" ? tail : null;
  if (!here || (coverage !== "full" && coverage !== (side ? "side" : "rear"))) return;
  if (coverage !== "full") pen.fill(here.side, art.fill, 0.36);
  pen.logo(art, here.logo.x, here.logo.y, here.logo.width);
}

/** Midi coach: tall glass, crowned roof, wide lamps either side of a slim grille. */
function* buildBus(detail: number): Building {
  const group = new THREE.Group();
  const skin = new Skin({ x: [-2.75, 2.75], y: [0.25, 2.12], half: 0.82 }, 720 * detail);
  const R = 0.33;
  group.add(
    loft([
      ring(0.29, 1, 0.29, -1, 0.001, 0.001, 0.001),
      ring(0.3, 2.56, 0.3, -2.62, 0.74, 0.2, 0.12),
      ring(0.44, 2.7, 0.44, -2.7, 0.8, 0.24, 0.13),
      ring(0.96, 2.69, 0.96, -2.7, 0.805, 0.24, 0.13),
      ring(1.14, 2.64, 1.14, -2.69, 0.8, 0.23, 0.13),
      ring(1.8, 2.4, 1.8, -2.63, 0.765, 0.22, 0.14),
      ring(1.93, 2.28, 1.93, -2.57, 0.72, 0.24, 0.18),
      ring(2.03, 1.98, 2.04, -2.4, 0.55, 0.24, 0.2),
      ring(2.08, 1.6, 2.09, -2.1, 0.28, 0.2, 0.2),
      ring(2.09, 1.2, 2.1, -1.8, 0.001, 0.001, 0.001),
    ], skin, { under: 1, roof: 6 }),
  );
  yield;
  const wheels = yield* axles(group, R, 0.8, [1.72, -1.42], 0);
  yield;
  const dark = finish(TRIM, { roughness: 0.55 });
  for (const z of [-1, 1]) {
    group.add(rod([2.36, 1.72, z * 0.72], [2.62, 1.62, z * 0.95], 0.016, dark), rod([2.62, 1.62, z * 0.95], [2.62, 1.3, z * 0.95], 0.016, dark));
    group.add(mesh(slab(roundedRect(0.17, 0.32, 0.05), 0.08, 0.03), dark, [2.62, 1.42, z * 0.96], [0, Math.PI / 2, 0]));
    group.add(rod([2.63, 1.17, z * 0.08], [2.55, 1.32, z * 0.42], 0.009, dark));
    group.add(mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.03, 24), lens(AMBER), [-2.665, 0.98, z * 0.64], [0, 0, Math.PI / 2]));
    group.add(mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.03, 24), lens(RED), [-2.668, 0.83, z * 0.64], [0, 0, Math.PI / 2]));
  }
  group.add(mesh(slab(roundedRect(0.26, 0.05, 0.015), 0.04, 0.01), lens(RED), [-2.585, 1.9, 0], [0, -Math.PI / 2, 0]));

  const flank: Shape = { side: box(-0.95, 0.76, 3.3, 0.58, 0.05), logo: { x: -0.18, y: 0.78, width: 1.5 }, road: { points: [[2.5, 1.86], [-2.2, 1.86], [-2.2, 0.62]], width: 0.13 } };
  const tail: Shape = { side: box(0, 0.76, 1.06, 0.48, 0.04), logo: { x: 0, y: 0.79, width: 0.98 } };
  const dress = once((coverage, art) => {
    skin.paint(coverage === "full" ? art.fill : WHITE, (pen, side) => {
      wrapBody(pen, side, coverage, art, flank, tail);
      if (side) {
        // One long run of sliding windows in a pale frame
        pen.fill(box(-0.5, 1.42, 4.1, 0.6, 0.04), "#bab5af", 0.3);
        for (let i = 0; i < 6; i += 1) {
          const x = -2.2 + i * 0.68;
          pen.glass(box(x, 1.42, 0.63, 0.54, 0.03), 1.14, 1.7);
          pen.line(open([[x + 0.02, 1.16], [x + 0.02, 1.68]]), "#98938e", 0.014);
        }
        pen.glass(poly([[1.72, 1.06], [2.34, 1.1], [2.2, 1.7], [1.72, 1.7]], 0.05), 1.06, 1.7);
        if (pen.face === "left") {
          // Folding passenger door on the kerb side
          pen.fill(box(1.06, 1.03, 0.56, 1.32, 0.04), "#bab5af", 0.3);
          for (const x of [0.93, 1.19]) pen.glass(box(x, 1.03, 0.22, 1.2, 0.03), 0.43, 1.63);
        } else pen.line(poly([[1.58, 0.46], [2.36, 0.46], [2.38, 1.08], [2.22, 1.74], [1.58, 1.74]], 0.05));
        pen.fill(box(1.66, 0.94, 0.05, 0.1, 0.015), TRIM);
        pen.line(open([[-2.7, 0.44], [2.6, 0.44]]), "rgb(42 18 16 / 0.25)");
        pen.fill(box(2.52, 0.62, 0.2, 0.13, 0.03), LAMP, 0.08);
        pen.fill(box(2.44, 0.62, 0.06, 0.12, 0.02), AMBER, 0.1);
        if (coverage === "full" && flank.road) pen.road(art, flank.road.points, flank.road.width);
        for (const x of [1.72, -1.42]) arch(pen, x, R);
      }
      if (pen.face === "front") {
        pen.glass(poly([[-0.72, 1.12], [0.72, 1.12], [0.68, 1.82], [-0.68, 1.82]], 0.09), 1.12, 1.82);
        pen.fill(box(0, 0.62, 1.62, 0.17, 0.02), LAMP, 0.08);
        for (const x of [-0.62, 0.62]) for (const dx of [-0.08, 0.09]) {
          pen.fill(disc(x + dx, 0.62, 0.066), "#736d68", 0.05);
          pen.fill(disc(x + dx, 0.62, 0.036), "#fbf9f5", 0.05);
        }
        pen.fill(box(0, 0.62, 0.84, 0.17, 0.02), TRIM, 0.4);
        for (const y of [0.585, 0.625, 0.665]) pen.line(open([[-0.39, y], [0.39, y]]), CHROME, 0.012);
        for (const [x, w] of [[-0.46, 0.26], [0, 0.4], [0.46, 0.26]]) pen.fill(box(x, 0.41, w, 0.07, 0.03), "#181413", 0.8);
        pen.line(open([[-0.8, 0.51], [0.8, 0.51]]));
      }
      if (pen.face === "back") {
        pen.glass(box(0, 1.42, 1.24, 0.56, 0.07), 1.14, 1.7);
        pen.line(box(0, 0.79, 1.12, 0.62, 0.03));
        pen.line(open([[-0.8, 0.46], [0.8, 0.46]]));
        plate(pen, 0, 0.385, true);
      }
    });
  });
  return { group, wheels, length: 5.4, height: 2.1, dress };
}

/** High-roof van: short sloping nose, one dark band of side glass and a chrome grille. */
function* buildVan(detail: number): Building {
  const group = new THREE.Group();
  const skin = new Skin({ x: [-2.05, 2.05], y: [0.2, 1.92], half: 0.76 }, 900 * detail);
  const R = 0.29;
  group.add(
    loft([
      ring(0.25, 1, 0.25, -1, 0.001, 0.001, 0.001),
      ring(0.26, 1.88, 0.26, -1.93, 0.68, 0.26, 0.1),
      ring(0.38, 1.99, 0.38, -1.99, 0.735, 0.32, 0.12),
      ring(0.72, 1.97, 0.72, -1.99, 0.745, 0.32, 0.12),
      ring(0.93, 1.84, 0.93, -1.98, 0.74, 0.3, 0.12),
      ring(1.02, 1.68, 1.02, -1.975, 0.73, 0.26, 0.12),
      ring(1.5, 1.1, 1.5, -1.92, 0.665, 0.18, 0.13),
      ring(1.68, 0.8, 1.68, -1.86, 0.62, 0.2, 0.16),
      ring(1.79, 0.42, 1.79, -1.72, 0.48, 0.2, 0.2),
      ring(1.84, 0.05, 1.84, -1.45, 0.24, 0.16, 0.18),
      ring(1.85, -0.3, 1.85, -1.2, 0.001, 0.001, 0.001),
    ], skin, { under: 1, roof: 7 }),
  );
  yield;
  const wheels = yield* axles(group, R, 0.74, [1.3, -1.28], 7);
  yield;
  const dark = finish(TRIM, { roughness: 0.5 });
  for (const z of [-1, 1]) {
    group.add(rod([1.3, 1.06, z * 0.71], [1.34, 1.08, z * 0.84], 0.022, dark));
    group.add(mesh(slab(roundedRect(0.16, 0.2, 0.05), 0.1, 0.035), dark, [1.34, 1.14, z * 0.86], [0, Math.PI / 2, 0]));
    group.add(rod([1.68, 1.045, z * 0.04], [1.55, 1.15, z * 0.4], 0.008, dark));
    group.add(mesh(slab(roundedRect(0.09, 0.4, 0.02), 0.03, 0.01), lens(RED), [-1.955, 0.86, z * 0.685], [0, -Math.PI / 2 + z * 0.5, 0]));
  }
  const flank: Shape = { side: box(-0.68, 0.68, 2.44, 0.52, 0.05), logo: { x: -0.2, y: 0.69, width: 1.22 }, road: { points: [[1.3, 1.56], [-1.72, 1.56], [-1.72, 0.62]], width: 0.11 } };
  const tail: Shape = { side: box(0, 0.76, 1.0, 0.4, 0.04), logo: { x: 0, y: 0.77, width: 0.92 } };
  const dress = once((coverage, art) => {
    skin.paint(coverage === "full" ? art.fill : WHITE, (pen, side) => {
      wrapBody(pen, side, coverage, art, flank, tail);
      if (side) {
        pen.glass(poly([[-1.8, 1.02], [0.42, 1.02], [0.42, 1.42], [-1.72, 1.42]], 0.07), 1.02, 1.42);
        for (const x of [-1.1, -0.3]) pen.line(open([[x, 1.04], [x, 1.4]]), "#110d0c", 0.02);
        pen.glass(poly([[0.6, 1.02], [1.47, 1.02], [1.1, 1.42], [0.6, 1.42]], 0.05), 1.02, 1.42);
        // Front door, sliding door, its rail and a waist crease
        pen.line(poly([[0.52, 0.36], [1.02, 0.36], [1.5, 0.76], [1.58, 1.0], [1.12, 1.48], [0.52, 1.48]], 0.04));
        pen.line(poly([[-0.62, 0.36], [0.48, 0.36], [0.48, 1.48], [-0.62, 1.48]], 0.03));
        pen.line(open([[-1.8, 0.93], [-0.62, 0.93]]), "rgb(42 18 16 / 0.5)", 0.014);
        pen.fill(box(0.62, 0.89, 0.14, 0.04, 0.015), CHROME, 0.2);
        pen.fill(box(0.36, 0.89, 0.14, 0.04, 0.015), CHROME, 0.2);
        pen.fill(poly([[1.62, 0.83], [2.05, 0.834], [2.05, 0.607], [1.72, 0.64]], 0.03), LAMP, 0.07);
        pen.fill(poly([[1.64, 0.82], [1.76, 0.82], [1.78, 0.65], [1.72, 0.66]], 0.02), AMBER, 0.1);
        if (coverage === "full" && flank.road) pen.road(art, flank.road.points, flank.road.width);
        for (const x of [1.3, -1.28]) arch(pen, x, R);
      }
      if (pen.face === "front") {
        pen.glass(poly([[-0.69, 1.03], [0.69, 1.03], [0.6, 1.5], [-0.6, 1.5]], 0.07), 1.03, 1.5);
        // Lamps sweep in from the corners to a two-bar grille
        for (const s of [-1, 1]) {
          pen.fill(poly([[s * 0.4, 0.62], [s * 0.76, 0.6], [s * 0.76, 0.86], [s * 0.42, 0.78]], 0.03), LAMP, 0.06);
          pen.fill(disc(s * 0.52, 0.7, 0.055), "#736d68", 0.05);
          pen.fill(disc(s * 0.52, 0.7, 0.03), "#ffffff", 0.05);
          pen.fill(box(s * 0.6, 0.39, 0.14, 0.09, 0.03), "#181413", 0.7);
        }
        pen.fill(box(0, 0.7, 0.76, 0.17, 0.03), TRIM, 0.4);
        pen.fill(box(0, 0.745, 0.78, 0.035, 0.015), CHROME, 0.12);
        pen.fill(box(0, 0.665, 0.78, 0.035, 0.015), CHROME, 0.12);
        pen.fill(poly([[-0.56, 0.58], [0.56, 0.58], [0.48, 0.44], [-0.48, 0.44]], 0.03), CHROME, 0.14);
        pen.fill(poly([[-0.5, 0.54], [0.5, 0.54], [0.44, 0.44], [-0.44, 0.44]], 0.02), TRIM, 0.6);
        plate(pen, 0, 0.37, false);
        pen.line(poly([[-0.62, 0.84], [0.62, 0.84], [0.68, 0.98], [-0.68, 0.98]], 0.04), "rgb(42 18 16 / 0.28)");
      }
      if (pen.face === "back") {
        pen.glass(poly([[-0.6, 1.06], [0.6, 1.06], [0.54, 1.46], [-0.54, 1.46]], 0.07), 1.06, 1.46);
        pen.line(poly([[-0.62, 0.42], [0.62, 0.42], [0.62, 1.0], [0.56, 1.56], [-0.56, 1.56], [-0.62, 1.0]], 0.05));
        plate(pen, 0, 0.49, true);
      }
    });
  });
  return { group, wheels, length: 4, height: 1.85, dress };
}

/** Compact saloon: low bonnet, raked glass, separate boot. */
function* buildCar(detail: number): Building {
  const group = new THREE.Group();
  const skin = new Skin({ x: [-1.95, 1.95], y: [0.16, 1.38], half: 0.75 }, 950 * detail, 1);
  const R = 0.29;
  group.add(
    loft([
      ring(0.21, 1, 0.21, -1, 0.001, 0.001, 0.001),
      ring(0.22, 1.76, 0.24, -1.78, 0.66, 0.42, 0.26),
      ring(0.32, 1.88, 0.36, -1.88, 0.725, 0.46, 0.28),
      ring(0.54, 1.9, 0.62, -1.9, 0.735, 0.46, 0.28),
      ring(0.67, 1.83, 0.82, -1.87, 0.735, 0.44, 0.26),
      ring(0.75, 1.64, 0.91, -1.8, 0.72, 0.38, 0.22),
      ring(0.83, 1.24, 0.94, -1.6, 0.7, 0.3, 0.18),
      ring(0.89, 0.92, 0.96, -1.32, 0.675, 0.2, 0.16),
      ring(1.22, 0.3, 1.23, -0.82, 0.565, 0.14, 0.14),
      ring(1.29, 0.06, 1.29, -0.62, 0.5, 0.16, 0.16),
      ring(1.325, -0.12, 1.325, -0.46, 0.28, 0.14, 0.14),
      ring(1.33, -0.2, 1.33, -0.38, 0.001, 0.001, 0.001),
    ], skin, { under: 1, roof: 9 }),
  );
  yield;
  const wheels = yield* axles(group, R, 0.735, [1.17, -1.14], 8);
  yield;
  const painted = finish(WHITE, { roughness: 0.36, clearcoat: 1 });
  const dark = finish(TRIM, { roughness: 0.5 });
  for (const z of [-1, 1]) {
    group.add(rod([0.68, 0.93, z * 0.66], [0.68, 0.96, z * 0.76], 0.02, dark));
    group.add(mesh(slab(roundedRect(0.18, 0.11, 0.05), 0.11, 0.04), painted, [0.68, 0.985, z * 0.81], [0, Math.PI / 2, 0]));
  }
  const flank: Shape = { side: box(-0.02, 0.6, 1.62, 0.46, 0.05), logo: { x: -0.02, y: 0.61, width: 1.34 }, road: { points: [[-0.72, 0.39], [0.66, 0.39]], width: 0.08 } };
  const tail: Shape = { side: box(0, 0.75, 0.84, 0.24, 0.03), logo: { x: 0, y: 0.75, width: 0.76 } };
  const dress = once((coverage, art) => {
    const base = coverage === "full" ? art.fill : WHITE;
    painted.color.set(base);
    skin.paint(base, (pen, side) => {
      wrapBody(pen, side, coverage, art, flank, tail);
      if (side) {
        pen.glass(poly([[0.76, 0.95], [0.24, 1.2], [-0.16, 1.21], [-0.16, 0.95]], 0.03), 0.95, 1.21);
        pen.glass(poly([[-0.23, 0.95], [-0.23, 1.21], [-0.68, 1.2], [-0.82, 1.14], [-0.92, 0.97]], 0.03), 0.95, 1.21);
        pen.glass(poly([[-0.96, 0.98], [-0.87, 1.13], [-1.14, 0.99]], 0.01), 0.95, 1.21);
        // Doors, handles, filler cap and the crease under the handles
        pen.line(poly([[0.82, 0.92], [0.8, 0.4], [0.72, 0.33], [-0.2, 0.33], [-0.2, 0.93]], 0.03));
        pen.line(poly([[-0.2, 0.93], [-0.2, 0.33], [-0.72, 0.33], [-0.86, 0.6], [-0.98, 0.94]], 0.03));
        pen.line(open([[-1.7, 0.8], [0.9, 0.74], [1.5, 0.7]]), "rgb(42 18 16 / 0.16)", 0.016);
        for (const x of [-0.06, -0.72]) pen.fill(box(x, 0.835, 0.15, 0.035, 0.015), CHROME, 0.2);
        pen.line(box(-1.32, 0.8, 0.12, 0.12, 0.02), "rgb(42 18 16 / 0.25)");
        pen.fill(poly([[1.36, 0.73], [1.77, 0.69], [1.95, 0.685], [1.95, 0.568], [1.77, 0.569], [1.6, 0.61]], 0.02), LAMP, 0.06);
        pen.fill(poly([[-1.56, 0.86], [-1.95, 0.9], [-1.95, 0.62], [-1.74, 0.64]], 0.03), RED, 0.08);
        if (coverage === "full" && flank.road) pen.road(art, flank.road.points, flank.road.width);
        for (const x of [1.17, -1.14]) arch(pen, x, R);
      }
      if (pen.face === "front") {
        pen.glass(poly([[-0.65, 0.9], [0.65, 0.9], [0.53, 1.22], [-0.53, 1.22]], 0.05), 0.9, 1.22);
        for (const s of [-1, 1]) {
          pen.fill(poly([[s * 0.34, 0.585], [s * 0.76, 0.56], [s * 0.76, 0.72], [s * 0.36, 0.64]], 0.02), LAMP, 0.06);
          pen.fill(disc(s * 0.5, 0.612, 0.036), "#736d68", 0.05);
          pen.fill(disc(s * 0.5, 0.612, 0.02), "#ffffff", 0.05);
          pen.fill(disc(s * 0.6, 0.36, 0.036), LAMP, 0.08);
        }
        pen.fill(box(0, 0.615, 0.74, 0.03, 0.012), CHROME, 0.12);
        pen.fill(poly([[-0.42, 0.53], [0.42, 0.53], [0.54, 0.31], [-0.54, 0.31]], 0.05), TRIM, 0.5);
        for (const y of [0.35, 0.39, 0.43, 0.47]) pen.line(open([[-0.47, y], [0.47, y]]), "#605b57", 0.01);
        plate(pen, 0, 0.42, false);
      }
      if (pen.face === "back") {
        pen.glass(poly([[-0.6, 0.99], [0.6, 0.99], [0.52, 1.22], [-0.52, 1.22]], 0.05), 0.99, 1.22);
        for (const s of [-1, 1]) pen.fill(poly([[s * 0.46, 0.66], [s * 0.76, 0.62], [s * 0.76, 0.88], [s * 0.46, 0.84]], 0.03), RED, 0.08);
        pen.line(poly([[-0.44, 0.6], [0.44, 0.6], [0.44, 0.9], [-0.44, 0.9]], 0.03));
        plate(pen, 0, 0.5, true);
      }
    });
  });
  return { group, wheels, length: 3.8, height: 1.33, dress };
}

const builders: Record<VehicleKind, (detail: number) => Building> = { tuk: buildTuk, bus: buildBus, van: buildVan, car: buildCar };

/** Shapes and painted wraps are made once and shared by every scene on the page. */
type Outfit = { materials: Map<THREE.Material, THREE.Material>; wearers: number };
type Pattern = { vehicle: Vehicle; outfits: Map<string, Outfit> };

const patterns = new Map<string, Pattern>();

const eachMesh = (group: THREE.Object3D, visit: (mesh: THREE.Mesh) => void) => group.traverse((object) => object instanceof THREE.Mesh && visit(object));

/** Paints the pattern and keeps a copy of the result for everyone who wears it. */
function tailor({ vehicle }: Pattern, coverage: Coverage, art: Artwork): Outfit {
  vehicle.dress(coverage, art);
  const materials = new Map<THREE.Material, THREE.Material>();
  const print = (texture: THREE.Texture | null) => {
    if (!texture) return null;
    const source = texture.image as HTMLCanvasElement;
    const canvas = document.createElement("canvas");
    canvas.width = source.width;
    canvas.height = source.height;
    canvas.getContext("2d", { willReadFrequently: true })!.drawImage(source, 0, 0);
    const copy = texture.clone();
    copy.source = new THREE.TextureSource(canvas);
    copy.needsUpdate = true;
    copy.userData.shared = true;
    return copy;
  };
  eachMesh(vehicle.group, (mesh) => {
    for (const material of [mesh.material].flat() as THREE.MeshPhysicalMaterial[]) {
      if (materials.has(material)) continue;
      const copy = material.clone();
      copy.map = print(material.map);
      copy.roughnessMap = print(material.roughnessMap);
      materials.set(material, copy);
    }
  });
  return { materials, wearers: 0 };
}

function* cutPattern(kind: VehicleKind, detail: number): Generator<void, Pattern> {
  const vehicle = yield* builders[kind](detail);
  yield;
  for (const wheel of vehicle.wheels) wheel.userData.wheel = true;
  // A vehicle has a hundred small parts; on the road they are a few draw calls
  fuse(vehicle.group, vehicle.wheels);
  eachMesh(vehicle.group, (mesh) => (mesh.geometry.userData.shared = true));
  return { vehicle, outfits: new Map() };
}

/** `detail` scales the painted pictures; phones get by with less. */
const usual = () => (lite() ? 0.6 : 1);

export const isPrepared = (kind: VehicleKind, detail = usual()) => patterns.has(`${kind} ${detail}`);

/** Builds the shapes a step at a time, so a later `buildVehicle` has little left to do. */
export async function prepareVehicle(kind: VehicleKind, detail = usual()) {
  const name = `${kind} ${detail}`;
  if (patterns.has(name)) return;
  const steps = cutPattern(kind, detail);
  let step = steps.next();
  while (!step.done) {
    await pause();
    step = steps.next();
  }
  if (!patterns.has(name)) patterns.set(name, step.value);
}

export function buildVehicle(kind: VehicleKind, detail = usual()): Vehicle {
  const name = `${kind} ${detail}`;
  let pattern = patterns.get(name);
  if (!pattern) {
    const steps = cutPattern(kind, detail);
    let step = steps.next();
    while (!step.done) step = steps.next();
    patterns.set(name, (pattern = step.value));
  }
  const { vehicle, outfits } = pattern;
  const group = vehicle.group.clone(true);
  const wheels: THREE.Object3D[] = [];
  group.traverse((object) => object.userData.wheel && wheels.push(object));
  // A clone lists its meshes in the same order as its pattern
  const originals: (THREE.Material | THREE.Material[])[] = [];
  eachMesh(vehicle.group, (mesh) => originals.push(mesh.material));

  let worn = "";
  const takeOff = () => {
    const outfit = outfits.get(worn);
    if (!outfit || (outfit.wearers -= 1) > 0) return;
    outfits.delete(worn);
    for (const material of outfit.materials.values()) {
      const { map, roughnessMap } = material as THREE.MeshPhysicalMaterial;
      map?.dispose();
      roughnessMap?.dispose();
    }
  };
  // Called when the scene closes
  group.userData.release = takeOff;
  return {
    ...vehicle,
    group,
    wheels,
    dress(coverage, art) {
      const next = [coverage, art.fill].join();
      if (next === worn) return;
      const outfit = outfits.get(next) ?? tailor(pattern, coverage, art);
      outfits.set(next, outfit);
      outfit.wearers += 1;
      let i = 0;
      eachMesh(group, (mesh) => {
        const original = originals[i++];
        mesh.material = Array.isArray(original) ? original.map((item) => outfit.materials.get(item)!) : outfit.materials.get(original)!;
      });
      takeOff();
      worn = next;
    },
  };
}

/** Where a tent print meets the tuk-tuk, and which way it faces. */
export const tentRear = { position: new THREE.Vector3(-1.3, 1.3, 0), turn: -Math.PI / 2 };
