import * as THREE from "three";
import { wraps } from "@/lib/campaign";
import { buildCity, cityRoute, routeLine } from "../city";
import { ease, onScreen, palette, pause } from "../kit";
import { sun } from "../light";
import type { SceneFactory } from "../stage";
import { buildVehicle, prepareVehicle } from "../vehicles";

export type TrackedDayState = {
  /** Hours since midnight. */
  time: number;
  /** Driving starts and stops. */
  from: number;
  to: number;
  tracked: (time: number) => boolean;
};

const FIRST = 0.03;
const SPAN = 0.92;

/** A day of driving. The line behind the vehicle is red where tracking was on and pale where it was off. */
export const trackedDay: SceneFactory<TrackedDayState> = async ({ scene, camera, reduced }) => {
  const city = buildCity(scene, sun(scene, 24));
  await pause();
  const route = cityRoute();
  const trail = routeLine(route, 0.6);
  scene.add(trail.line);
  await prepareVehicle("tuk");
  const tuk = buildVehicle("tuk");
  tuk.dress("full", wraps.red);
  scene.add(tuk.group);

  let state: TrackedDayState;
  let time = 0;
  const focus = new THREE.Vector3();

  function pose(dt: number) {
    const lap = FIRST + THREE.MathUtils.clamp((time - state.from) / (state.to - state.from), 0, 1) * SPAN;
    const spot = route.at(lap);
    tuk.group.position.set(spot.x, 0.01, spot.z);
    tuk.group.rotation.y = spot.heading;
    for (const wheel of tuk.wheels) wheel.rotation.z = -lap * 700;
    trail.show(FIRST, lap);
    const target = new THREE.Vector3(spot.x, 0.6, spot.z);
    if (dt) focus.lerp(target, 1 - Math.exp(-5 * dt));
    else focus.copy(target);
    if (focus.distanceTo(target) < 0.01) focus.copy(target);
    camera.position.set(focus.x + 3, 35, focus.z + 9);
    camera.lookAt(focus);
    city.hour(time);
    city.light(focus.x, focus.z - 4, 30);
    return !focus.equals(target);
  }

  return {
    apply(next, first) {
      const recolour = first || next.tracked !== state.tracked;
      state = next;
      if (first) {
        time = next.time;
        pose(0);
      }
      if (recolour) {
        const on = onScreen(palette.tukRed);
        const off = onScreen(palette.sand);
        trail.tint((lap) => (state.tracked(state.from + ((lap - FIRST) / SPAN) * (state.to - state.from)) ? on : off));
      }
    },
    frame(dt) {
      time = reduced() ? state.time : ease(time, state.time, dt, 9);
      const moving = pose(reduced() ? 0 : dt);
      return time !== state.time || moving;
    },
    resize(width) {
      camera.fov = width > 900 ? 24 : 34;
    },
  };
};
