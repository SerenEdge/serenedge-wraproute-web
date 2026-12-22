import * as THREE from "three";
import { CSS3DRenderer } from "three/addons/renderers/CSS3DRenderer.js";
import { buildCity } from "../city";
import { contactShadow, ease, fitDistance, palette, type Artwork } from "../kit";
import { sun } from "../light";
import { buildPhone } from "../phone";
import { lite } from "../quality";
import type { SceneFactory } from "../stage";
import { buildVehicle, type Coverage, type Vehicle, type VehicleKind } from "../vehicles";

/** A vehicle parked beside the phone. */
export type Companion = {
  kind: VehicleKind;
  coverage: Coverage;
  art: Artwork;
  /** Which side of the phone it stands on. */
  side: -1 | 1;
  turn: number;
  /** Draw the route it is driving. */
  route?: boolean;
  /** The route is coral while tracking is on and grey while it is off. */
  tracking?: boolean;
};

export type HandsetState = {
  /** Resting turn in radians. Negative shows the edge with the power button. */
  angle: number;
  /** Add one to spin the phone round once; `onAway` runs while the screen faces away. */
  spins: number;
  onAway: () => void;
  vehicle?: Companion;
};

const REACH = 3.5;

function routeRibbon(y: number) {
  const curve = new THREE.CatmullRomCurve3([[0.6, 0.4], [-1.4, -0.1], [-3.5, 0.9], [-5.2, 2.6], [-8.5, 3.2]].map(([x, z]) => new THREE.Vector3(x, 0, z)));
  const steps = curve.getSpacedPoints(120);
  const positions: number[] = [];
  const index: number[] = [];
  steps.forEach((point, i) => {
    const ahead = steps[Math.min(i + 1, 120)];
    const back = steps[Math.max(i - 1, 0)];
    const side = new THREE.Vector3(-(ahead.z - back.z), 0, ahead.x - back.x).setLength(0.1);
    positions.push(point.x + side.x, y, point.z + side.z, point.x - side.x, y, point.z - side.z);
    if (i < 120) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3);
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(index);
  return new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color: palette.coral, side: THREE.DoubleSide, toneMapped: false }));
}

export const handset: SceneFactory<HandsetState> = ({ host, scene, camera, renderer, drag, reduced, invalidate }) => {
  camera.fov = 24;
  const lights = sun(scene, 7);
  const phone = buildPhone();
  const holder = new THREE.Group();
  const floorY = -phone.height / 2 - 0.02;
  const under = contactShadow(4.2, 2, 0.45);
  under.position.y = floorY;
  holder.add(phone.group, under);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ color: "#04110f", opacity: 0.42 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = floorY - 0.002;
  floor.receiveShadow = true;
  scene.add(holder, floor);

  const overlay = new CSS3DRenderer();
  // `clip`, not `hidden`: focusing a button must never scroll the screen off the phone
  overlay.domElement.style.cssText += "position:absolute;inset:0;pointer-events:none;overflow:clip;";
  host.append(overlay.domElement);

  let state: HandsetState | null = null;
  let turn = 0;
  let goal = 0;
  let spins = 0;
  let awayAt: number | null = null;
  /** On an upright phone the handset fills the picture and the vehicle waits behind it, end on. */
  const isTall = () => !!state?.vehicle && !state.vehicle.route && camera.aspect < 0.85;
  const restingTurn = (vehicle: Companion) => (isTall() ? (vehicle.turn < 0 ? -1.2 : 1.35) : vehicle.turn);
  const normal = new THREE.Vector3();
  const sight = new THREE.Vector3();

  const park = new THREE.Group();
  scene.add(park);
  const made = new Map<VehicleKind, Vehicle>();
  let current: Vehicle | null = null;
  let enter = 1;
  let ribbon: ReturnType<typeof routeRibbon> | null = null;

  function parkVehicle(next: Companion, first: boolean) {
    let vehicle = made.get(next.kind);
    if (!vehicle) {
      vehicle = buildVehicle(next.kind, lite() ? 0.5 : 0.8);
      vehicle.group.scale.setScalar(Math.min(1.32, 3.9 / vehicle.length));
      made.set(next.kind, vehicle);
      park.add(vehicle.group);
    }
    vehicle.dress(next.coverage, next.art);
    if (vehicle !== current) {
      for (const item of made.values()) item.group.visible = item === vehicle;
      current = vehicle;
      enter = first ? 1 : 0;
    }
    if (first) {
      park.rotation.y = restingTurn(next);
      if (next.route) {
        scene.add((ribbon = routeRibbon(floorY + 0.03)));
        // Parked on the coast road, looking out to sea
        const { root } = buildCity(scene, lights, { palms: "none", rocks: false, shops: false });
        root.scale.setScalar(1.32);
        root.rotation.y = -Math.PI / 2;
        root.position.set(0, floorY - 0.004, 2);
        floor.visible = false;
        scene.fog = new THREE.Fog(palette.lagoon, 18, 90);
      }
    }
    ribbon?.material.color.set(next.tracking === false ? "#5f7d76" : palette.coral);
  }

  return {
    screen: phone.element,
    apply(next, first) {
      state = next;
      if (first) {
        spins = next.spins;
        turn = next.angle;
      }
      if (next.vehicle) parkVehicle(next.vehicle, first);
      if (next.spins !== spins) {
        const direction = next.spins > spins ? -1 : 1;
        spins = next.spins;
        drag.x = 0;
        drag.y = 0;
        if (reduced()) next.onAway();
        else {
          goal += direction * Math.PI * 2;
          awayAt = goal + next.angle - direction * Math.PI * 0.85;
        }
      }
    },
    frame(dt) {
      if (!state) return false;
      const still = reduced();
      const target = state.angle * (isTall() ? 0.6 : 1) + goal + drag.x;
      const before = turn;
      turn = still ? target : ease(turn, target, dt, 4.6);
      if (awayAt !== null && (before - awayAt) * (turn - awayAt) <= 0) {
        awayAt = null;
        state.onAway();
      }
      holder.rotation.set(0.05 + drag.y, turn, 0);

      const { vehicle } = state;
      let parked = true;
      if (vehicle) {
        enter = still ? 1 : ease(enter, 1, dt, 5);
        const rest = restingTurn(vehicle);
        park.rotation.y = still ? rest : ease(park.rotation.y, rest, dt, 4);
        park.position.set(((isTall() ? 2.25 : REACH) + (1 - enter) * 2.4) * vehicle.side, floorY, isTall() ? -3.6 : 0.9);
        parked = enter === 1 && park.rotation.y === rest;
      }
      const beside = vehicle && camera.aspect > 0.95;
      const tall = isTall();
      const close = vehicle?.route && !beside;
      const distance = tall ? fitDistance(camera, 4.1, 6.9) : fitDistance(camera, vehicle ? (beside ? 8.6 : 6.7) : 4, vehicle?.route && !close ? 8 : 7.1);
      const x = vehicle ? (tall ? 0.6 : beside ? 1.9 : 1.75) * vehicle.side : 0;
      camera.position.set(x, 1.5, distance);
      camera.lookAt(x, -0.12, 0);
      camera.updateMatrixWorld();
      return turn !== target || !parked;
    },
    after() {
      // The HTML layer sits above the canvas, so hide it while the glass faces away.
      phone.screen.getWorldDirection(normal);
      phone.screen.getWorldPosition(sight).sub(camera.position);
      phone.screen.visible = normal.dot(sight) < 0;
      overlay.render(scene, camera);
    },
    resize(width, height) {
      overlay.setSize(width, height);
      // With a road the picture fills the section, so the subject moves clear of the words
      if (state?.vehicle?.route && (width > 900 || width > height * 1.8)) camera.setViewOffset(width, height, -width * (width > 900 ? 0.2 : 0.23), 0, width, height);
      else camera.clearViewOffset();
    },
    /** Photographs the parked vehicle, for the app's photo check. */
    capture() {
      if (!current) return null;
      const size = renderer.getSize(new THREE.Vector2());
      const ratio = renderer.getPixelRatio();
      const lens = new THREE.PerspectiveCamera(29, 248 / 240, 0.1, 200);
      const aim = park.position.clone().setY(floorY + 0.95);
      lens.position.copy(aim).add(new THREE.Vector3(-1.4 * Math.sign(park.position.x), 1.2, 8));
      lens.lookAt(aim);
      holder.visible = false;
      scene.background = new THREE.Color("#c9d9d6");
      renderer.setPixelRatio(1);
      renderer.setSize(744, 720, false);
      renderer.render(scene, lens);
      const copy = document.createElement("canvas");
      copy.width = 744;
      copy.height = 720;
      copy.getContext("2d")!.drawImage(renderer.domElement, 0, 0);
      holder.visible = true;
      scene.background = null;
      renderer.setPixelRatio(ratio);
      renderer.setSize(size.x, size.y, false);
      invalidate();
      return copy.toDataURL("image/jpeg", 0.92);
    },
    dispose() {
      overlay.domElement.remove();
    },
  };
};
