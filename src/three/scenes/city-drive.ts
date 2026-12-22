import * as THREE from "three";
import { sampleBrands } from "@/lib/campaign";
import { buildCity, LANE, PERIOD } from "../city";
import { onScreen, palette } from "../kit";
import { sun } from "../light";
import { lite } from "../quality";
import { pause, type SceneFactory } from "../stage";
import { buildVehicle, type Vehicle, type VehicleKind } from "../vehicles";

export type CityDriveState = { playing: boolean };

const SPEED = 6.5;

/** Following a wrapped tuk-tuk north along the coast road. The sea is the calm side, for the headline. */
export const cityDrive: SceneFactory<CityDriveState> = async ({ scene, camera, invalidate }) => {
  const simple = lite();
  const city = buildCity(scene, sun(scene, 20), { palms: "land", rocks: false, blocks: simple ? 2 : undefined });
  city.hour(16.6, palette.tukRed);

  await pause();
  const tuk = buildVehicle("tuk");
  tuk.dress("full", sampleBrands.kalu);
  tuk.group.rotation.y = Math.PI / 2;
  const trail = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 30), new THREE.MeshBasicMaterial({ color: onScreen(palette.tukRed), toneMapped: false, fog: false }));
  trail.rotation.x = -Math.PI / 2;
  scene.add(tuk.group, trail);

  // Traffic coming the other way, spaced out over one long loop
  const oncoming: { vehicle: Vehicle; gap: number }[] = [];
  const traffic: [VehicleKind, keyof typeof sampleBrands | null, number][] = [["bus", "nila", 0], ["car", null, 62], ["van", "sero", 104]];
  for (const [kind, brand, gap] of traffic) {
    await pause();
    const vehicle = buildVehicle(kind, simple ? 0.25 : 0.5);
    vehicle.dress(brand ? "side" : "none", sampleBrands[brand ?? "kalu"]);
    vehicle.group.rotation.y = -Math.PI / 2;
    scene.add(vehicle.group);
    oncoming.push({ vehicle, gap });
  }

  let playing = false;
  let gone = 34;
  let out = 5.9;

  function pose() {
    const z = -(gone % PERIOD);
    tuk.group.position.set(-LANE, 0.01, z);
    trail.position.set(-LANE, 0.04, z + 16.2);
    for (const { vehicle, gap } of oncoming) vehicle.group.position.set(LANE, 0.01, z - 118 + ((gone * 1.9 + gap + 30) % 145));
    // Over the sea wall, so the water fills the left of the picture
    camera.position.set(-out, 4.4, z + 13);
    camera.lookAt(-LANE, 1.2, z);
    city.light(0, z - 9, 24);
  }

  return {
    pace: simple ? 1 / 30 : 1 / 60,
    apply(state) {
      playing = state.playing;
      pose();
      invalidate();
    },
    frame(dt) {
      if (!playing) return false;
      gone += dt * SPEED;
      for (const wheel of tuk.wheels) wheel.rotation.z -= dt * 14;
      for (const { vehicle } of oncoming) for (const wheel of vehicle.wheels) wheel.rotation.z -= dt * 14;
      city.flow(dt);
      pose();
      return true;
    },
    resize(width, height) {
      // Words beside the vehicle, or above it on upright screens
      const beside = width > 900 || width > height * 1.8;
      const tight = beside && width < 1280 && width < height * 1.8;
      camera.fov = tight ? 32 : beside ? 28 : 30;
      // With less width, stand further out to sea so the road stays clear of the words
      out = tight ? 7.6 : 5.9;
      camera.setViewOffset(width, height, tight ? -width * 0.33 : beside ? -width * 0.25 : 0, beside ? 0 : height * 0.06, width, height);
      pose();
    },
  };
};
