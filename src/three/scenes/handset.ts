import * as THREE from "three";
import { CSS3DRenderer } from "three/addons/renderers/CSS3DRenderer.js";
import { contactShadow, ease, fitDistance, palette, pause, type Artwork } from "../kit";
import { sun } from "../light";
import { buildPhone } from "../phone";
import type { SceneFactory } from "../stage";
import { buildVehicle, isPrepared, prepareVehicle, type Coverage, type Vehicle, type VehicleKind } from "../vehicles";

/** A vehicle parked beside the phone. */
export type Companion = {
  kind: VehicleKind;
  coverage: Coverage;
  art: Artwork;
  /** Which side of the phone it stands on. */
  side: -1 | 1;
  turn: number;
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

export const handset: SceneFactory<HandsetState> = async ({ host, scene, camera, shoot, drag, reduced, invalidate }, { vehicle: companion }) => {
  camera.fov = 24;
  sun(scene, 7);
  if (companion) await prepareVehicle(companion.kind);
  const phone = buildPhone();
  await pause();
  const holder = new THREE.Group();
  const floorY = -phone.height / 2 - 0.02;
  const under = contactShadow(4.2, 2, 0.45);
  under.position.y = floorY;
  holder.add(phone.group, under);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ color: "#1a0807", opacity: 0.42 }));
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
  const isTall = () => !!state?.vehicle && camera.aspect < 0.85;
  const restingTurn = (vehicle: Companion) => (isTall() ? (vehicle.turn < 0 ? -1.2 : 1.35) : vehicle.turn);
  const normal = new THREE.Vector3();
  const sight = new THREE.Vector3();

  const park = new THREE.Group();
  scene.add(park);
  const made = new Map<VehicleKind, Vehicle>();
  let current: Vehicle | null = null;
  let enter = 1;

  function parkVehicle(next: Companion, first: boolean) {
    let vehicle = made.get(next.kind);
    if (!vehicle && !first && !isPrepared(next.kind)) {
      // The vehicle on show stays until the new one is built
      prepareVehicle(next.kind).then(() => {
        if (state?.vehicle !== next) return;
        parkVehicle(next, false);
        invalidate();
      });
      return;
    }
    if (!vehicle) {
      vehicle = buildVehicle(next.kind);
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
    if (first) park.rotation.y = restingTurn(next);
  }

  return {
    screen: phone.element,
    apply(next, first) {
      state = next;
      if (first) {
        spins = next.spins;
        turn = next.angle;
      }
      // Without a vehicle the phone is held up over a picture, so there is no floor
      under.visible = floor.visible = !!next.vehicle;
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
      const distance = tall ? fitDistance(camera, 4.1, 6.9) : fitDistance(camera, vehicle ? (beside ? 8.6 : 6.7) : 4, 7.1);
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
    },
    /** Photographs the parked vehicle, for the app's photo check. */
    capture() {
      if (!current) return null;
      const lens = new THREE.PerspectiveCamera(29, 248 / 240, 0.1, 200);
      const aim = park.position.clone().setY(floorY + 0.95);
      lens.position.copy(aim).add(new THREE.Vector3(-1.4 * Math.sign(park.position.x), 1.2, 8));
      lens.lookAt(aim);
      holder.visible = false;
      scene.background = new THREE.Color(palette.sand);
      const print = shoot(lens, 744, 720);
      holder.visible = true;
      scene.background = null;
      invalidate();
      return print.toDataURL("image/jpeg", 0.92);
    },
    dispose() {
      overlay.domElement.remove();
    },
  };
};
