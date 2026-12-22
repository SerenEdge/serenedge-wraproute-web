import * as THREE from "three";
import { sampleBrands } from "@/lib/campaign";
import { artwork, contactShadow, ease, finish, fitDistance, palette, roundedRect } from "../kit";
import { sun } from "../light";
import type { SceneFactory } from "../stage";
import { buildVehicle, tentRear } from "../vehicles";

/** 0 plain vehicle, 1 choosing vinyl, 2 fitted, 3 on the road. */
export type StickerBayState = { step: number };

/** Rear three-quarter view, because the tent is the part being wrapped. */
const TURN = 0.86;

function sheet(art: (typeof sampleBrands)[keyof typeof sampleBrands]) {
  const width = 1.3;
  const height = 0.74;
  const geometry = new THREE.PlaneGeometry(width, height, 30, 1);
  const material = finish("#ffffff", { roughness: 0.75, map: artwork(width / height, art) });
  const face = new THREE.Mesh(geometry, material);
  const back = new THREE.Mesh(geometry, finish("#fffbf2", { side: THREE.BackSide, roughness: 0.9 }));
  for (const item of [face, back]) item.castShadow = true;
  const group = new THREE.Group();
  group.add(face, back);
  const p = geometry.attributes.position;
  const flat = Float32Array.from(p.array);
  return {
    group,
    /** 1 is a loose sheet with a curled edge, 0 lies flat on the panel. */
    curl(amount: number) {
      for (let i = 0; i < p.count; i += 1) {
        const x = flat[i * 3];
        const t = Math.max(0, x / width + 0.12);
        p.setX(i, x - t * t * 0.2 * amount);
        p.setZ(i, t * t * 0.6 * amount);
      }
      p.needsUpdate = true;
      geometry.computeVertexNormals();
    },
  };
}

export const stickerBay: SceneFactory<StickerBayState> = ({ scene, camera, drag, reduced }) => {
  sun(scene, 7);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ color: palette.cocoa, opacity: 0.36 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const table = new THREE.Group();
  const tuk = buildVehicle("tuk");
  tuk.dress("none", sampleBrands.kalu);
  table.add(tuk.group, contactShadow(3.2, 2.3, 0.2));
  scene.add(table);

  // The road slides under the vehicle in the last step
  const road = new THREE.Group();
  const tar = new THREE.Mesh(new THREE.PlaneGeometry(40, 1.9), finish(palette.cocoa, { roughness: 0.95, transparent: true }));
  tar.rotation.x = -Math.PI / 2;
  tar.position.y = 0.001;
  tar.receiveShadow = true;
  const paint = finish(palette.cream, { roughness: 0.8, transparent: true });
  const dashes = new THREE.Group();
  for (let i = -12; i < 13; i += 1) {
    const dash = new THREE.Mesh(new THREE.ShapeGeometry(roundedRect(0.85, 0.09, 0.04)), paint);
    dash.rotation.x = -Math.PI / 2;
    dash.position.set(i * 1.6, 0.003, 0);
    dashes.add(dash);
  }
  road.add(tar, dashes);
  table.add(road);

  const sheets = [sampleBrands.nila, sampleBrands.kalu, sampleBrands.sero].map(sheet);
  sheets.forEach((item) => scene.add(item.group));
  const rest = [new THREE.Vector3(-1.75, 2.02, 1.2), new THREE.Vector3(-0.15, 2.12, 1.3), new THREE.Vector3(1.45, 2.02, 1.2)];
  const home = new THREE.Vector3();

  const shown = [0, 0, 0];
  let step = 0;
  let stuck = 0;
  let go = 0;
  let turn = TURN;
  let dressed = false;
  let drive = 0;

  return {
    apply(state, first) {
      if (state.step !== step) drive = 0;
      step = state.step;
      if (first && step >= 2) stuck = 1;
    },
    frame(dt) {
      const still = reduced();
      const to = (value: number, target: number, speed = 5) => (still ? target : ease(value, target, dt, speed));
      const wantStuck = step >= 2 ? 1 : 0;
      const wantGo = step === 3 ? 1 : 0;
      stuck = to(stuck, wantStuck, 3.4);
      go = to(go, wantGo, 3);
      turn = to(turn, TURN + drag.x, 5);
      table.rotation.y = turn;
      table.updateMatrixWorld();
      table.localToWorld(home.copy(tentRear.position));

      let settling = false;
      sheets.forEach((item, i) => {
        const chosen = i === 1;
        const want = step === 1 || (chosen && step >= 2) ? 1 : 0;
        shown[i] = to(shown[i], want, 6);
        settling ||= shown[i] !== want;
        const drop = (1 - shown[i]) * 0.5;
        const fly = chosen ? stuck : 0;
        item.group.visible = shown[i] > 0.02 && !(chosen && dressed);
        item.group.position.copy(rest[i]).setY(rest[i].y - drop).lerp(home, fly);
        item.group.rotation.set(-0.1 * (1 - fly), (0.12 - i * 0.12) * (1 - fly) + (tentRear.turn + turn) * fly, (i - 1) * -0.05 * (1 - fly));
        item.group.scale.setScalar(Math.max(0.02, shown[i]) * (1 - fly * 0.12));
        item.curl(1 - fly);
      });

      const fitted = stuck > 0.985;
      if (fitted !== dressed) {
        dressed = fitted;
        tuk.dress(fitted ? "tent" : "none", sampleBrands.kalu);
      }

      road.visible = go > 0.01;
      (tar.material as THREE.MeshPhysicalMaterial).opacity = go;
      paint.opacity = go;
      const rolling = wantGo === 1 && !still && drive < 5;
      if (rolling) {
        drive += dt;
        const pace = go * Math.min(1, (5 - drive) / 1.5);
        dashes.position.x = (dashes.position.x - dt * 3.4 * pace) % 1.6;
        for (const item of tuk.wheels) item.rotation.z -= dt * 13 * pace;
      }

      const wide = camera.aspect > 1.5;
      const distance = fitDistance(camera, wide ? 5.6 : 4.7, 3.5);
      const tilt = 0.2 + drag.y;
      camera.position.set(0, 1.12 + Math.sin(tilt) * distance, Math.cos(tilt) * distance);
      camera.lookAt(0, 1.12, 0);
      return rolling || settling || stuck !== wantStuck || go !== wantGo || turn !== TURN + drag.x;
    },
    resize() {},
  };
};
