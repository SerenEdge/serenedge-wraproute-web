import * as THREE from "three";
import { contactShadow, ease, fitDistance, palette, type Artwork } from "../kit";
import { sun } from "../light";
import type { Controller, SceneFactory } from "../stage";
import { buildVehicle, isPrepared, prepareVehicle, type Coverage, type Vehicle, type VehicleKind } from "../vehicles";

export type TurntableState = { kind: VehicleKind; coverage: Coverage; art: Artwork };

/** Resting turn for each wrap, so the part being sold faces the visitor. */
const poses: Record<Coverage, number> = { none: -0.6, tent: 0.86, rear: 0.95, side: -0.42, full: -0.72 };

export const turntable: SceneFactory<TurntableState> = async ({ scene, camera, drag, reduced, invalidate }, { kind }) => {
  sun(scene, 6);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ color: palette.cocoa, opacity: 0.36 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  await prepareVehicle(kind);
  const table = new THREE.Group();
  scene.add(table);
  const made = new Map<VehicleKind, { vehicle: Vehicle; root: THREE.Group }>();
  let current: { vehicle: Vehicle; root: THREE.Group } | null = null;
  let coverage: Coverage = "rear";
  let turn = poses.rear;
  let enter = 1;
  let base = 0;
  let wanted: TurntableState | null = null;

  const controller: Controller<TurntableState> = {
    apply(state, first) {
      wanted = state;
      let next = made.get(state.kind);
      if (!next && !first && !isPrepared(state.kind)) {
        // The vehicle on show stays until the new one is built
        prepareVehicle(state.kind).then(() => {
          if (wanted !== state) return;
          controller.apply(state, false);
          invalidate();
        });
        return;
      }
      if (!next) {
        const vehicle = buildVehicle(state.kind);
        const root = new THREE.Group();
        root.add(vehicle.group, contactShadow(vehicle.length * 1.2, 2.5, 0.2));
        next = { vehicle, root };
        made.set(state.kind, next);
        table.add(root);
      }
      next.vehicle.dress(state.coverage, state.art);
      if (next !== current) {
        for (const item of made.values()) item.root.visible = item === next;
        current = next;
        enter = first || reduced() ? 1 : 0;
      }
      if (state.coverage !== coverage) {
        coverage = state.coverage;
        if (first) turn = poses[coverage];
        drag.x = 0;
        drag.y = 0;
      }
    },
    frame(dt) {
      if (!current) return false;
      const still = reduced();
      const target = poses[coverage] + drag.x;
      turn = still ? target : ease(turn, target, dt, 5);
      enter = still ? 1 : ease(enter, 1, dt, 6);
      const { vehicle } = current;
      base = still ? vehicle.length : base ? ease(base, vehicle.length, dt, 6) : vehicle.length;
      table.rotation.y = turn;
      table.position.x = (1 - enter) * 1.2;
      const distance = fitDistance(camera, (base * 0.94 + 1.1) * (camera.aspect > 1.6 ? 1.75 : 1), base * 0.36 + 1.5);
      const tilt = 0.24 + drag.y;
      camera.position.set(0, vehicle.height * 0.46 + Math.sin(tilt) * distance, Math.cos(tilt) * distance);
      camera.lookAt(0, vehicle.height * 0.46, 0);
      return turn !== target || enter !== 1 || base !== vehicle.length;
    },
    resize() {},
  };
  return controller;
};
