import * as THREE from "three";
import { sampleBrands } from "@/lib/campaign";
import { BLOCK, buildCity, cityRoute, routeLine } from "../city";
import { ease, palette, printFamily } from "../kit";
import { sun } from "../light";
import { lite } from "../quality";
import type { SceneFactory } from "../stage";
import { buildVehicle } from "../vehicles";

/** `at` runs from 0 to 4: the areas, the wrap, the drive, the map. */
export type CampaignFlightState = { at: number };

const { clamp, lerp, smoothstep } = THREE.MathUtils;
/** Where on the lap the tuk-tuk is wrapped, on the coast road. */
const START = 0.1;

const areas = [
  { name: "Kollupitiya", x: [0, 2], z: [-2, 0] },
  { name: "Borella", x: [2, 4], z: [-1, 1] },
];

function sign(text: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 160;
  const context = canvas.getContext("2d")!;
  context.fillStyle = palette.lagoonDeep;
  context.beginPath();
  context.roundRect(0, 0, 640, 160, 32);
  context.fill();
  context.fillStyle = palette.foam;
  context.font = `500 88px ${printFamily()}`;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(text, 320, 84);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthTest: false, toneMapped: false, fog: false }));
  sprite.scale.set(13, 3.25, 1);
  sprite.renderOrder = 5;
  return sprite;
}

/** One campaign from brief to report, as a single camera move through the city. */
export const campaignFlight: SceneFactory<CampaignFlightState> = ({ scene, camera, renderer, reduced }) => {
  renderer.localClippingEnabled = true;
  const city = buildCity(scene, sun(scene, 24));
  city.hour(10);

  const route = cityRoute();
  const trail = routeLine(route, 0.36);
  // A broader line for the view from above
  const drawn = routeLine(route, 1.5);
  for (const item of [trail, drawn]) {
    item.tint(() => new THREE.Color(palette.coral));
    scene.add(item.line);
  }

  const marks = new THREE.Group();
  const border = new THREE.MeshBasicMaterial({ color: palette.coral, transparent: true, toneMapped: false, fog: false });
  const signs = areas.map((area) => {
    const [x0, x1, z0, z1] = [...area.x, ...area.z].map((value) => value * BLOCK);
    for (const [x, z, w, d] of [[(x0 + x1) / 2, z0, x1 - x0, 0], [(x0 + x1) / 2, z1, x1 - x0, 0], [x0, (z0 + z1) / 2, 0, z1 - z0], [x1, (z0 + z1) / 2, 0, z1 - z0]]) {
      const edge = new THREE.Mesh(new THREE.BoxGeometry(w + 1.1, 0.12, d + 1.1), border);
      edge.position.set(x, 0.1, z);
      marks.add(edge);
    }
    const name = sign(area.name);
    name.position.set((x0 + x1) / 2, 13, (z0 + z1) / 2);
    marks.add(name);
    return name;
  });
  scene.add(marks);

  // The plain and the wrapped vehicle share one spot; a cut travels along them
  const ahead = new THREE.Plane();
  const behind = new THREE.Plane();
  const [plain, wrapped] = [ahead, behind].map((plane) => {
    const vehicle = buildVehicle("tuk", lite() ? 0.45 : 1);
    vehicle.dress(plane === behind ? "full" : "none", sampleBrands.kalu);
    vehicle.group.traverse((object) => {
      const { material } = object as THREE.Mesh;
      for (const item of material ? [material].flat() : []) item.clippingPlanes = [plane];
    });
    scene.add(vehicle.group);
    return vehicle;
  });

  let goal = 0;
  /** Below 1 the kerbside view steps closer, for small pictures. */
  let close = 1;
  /** Above 1 the last view steps back, so the whole route fits an upright picture. */
  let away = 1;
  let at = 0;
  const eye = new THREE.Vector3();
  const look = new THREE.Vector3();
  const direction = new THREE.Vector3();

  function pose() {
    const near = smoothstep(at, 0.55, 1.25);
    const chase = smoothstep(at, 1.9, 2.35);
    const rise = smoothstep(at, 2.9, 3.55);
    const lap = START + clamp((at - 2) / 1.05, 0, 1) * 0.36 + smoothstep(at, 3, 3.65) * 0.5;
    const spot = route.at(lap);
    direction.set(Math.cos(spot.heading), 0, -Math.sin(spot.heading));

    for (const vehicle of [plain, wrapped]) {
      vehicle.group.position.set(spot.x, 0.01, spot.z);
      vehicle.group.rotation.y = spot.heading;
      for (const wheel of vehicle.wheels) wheel.rotation.z = -lap * 700;
    }
    // From the tail forwards
    const cut = lerp(-1.6, 1.6, clamp((at - 1.2) / 0.6, 0, 1));
    const edge = new THREE.Vector3(spot.x, 0, spot.z).addScaledVector(direction, cut);
    ahead.setFromNormalAndCoplanarPoint(direction, edge);
    behind.setFromNormalAndCoplanarPoint(direction.clone().negate(), edge);
    trail.show(START, lap);
    drawn.show(START, lap);
    drawn.line.material.opacity = rise;
    drawn.line.visible = rise > 0.02;

    // The areas from above, then down to the kerb
    eye.set(96, 62, 46).lerp(new THREE.Vector3(spot.x + 6.2 * close, 2.5 * close, spot.z + 5.4 * close), near);
    look.set(30, 0, -14).lerp(new THREE.Vector3(spot.x, 0.95, spot.z), near);
    // In behind it for the drive
    const back = new THREE.Vector3(spot.x, 0, spot.z).addScaledVector(direction, -8.4);
    back.x += direction.z * -1.9;
    back.z += direction.x * 1.9;
    back.y = 3.5;
    eye.lerp(back, chase);
    look.lerp(new THREE.Vector3(spot.x, 1.1, spot.z).addScaledVector(direction, 2), chase);
    // And up again until the whole day fits
    eye.lerp(new THREE.Vector3(32 + 16 * away, 100 * away, -8 + 52 * away), rise);
    look.lerp(new THREE.Vector3(32, 0, -8), rise);
    camera.position.copy(eye);
    camera.lookAt(look);

    const high = Math.max(1 - near, rise);
    const fog = scene.fog as THREE.Fog;
    const reach = lerp(1, away, rise) ** 2;
    fog.near = lerp(45, 120, high) * reach;
    fog.far = lerp(130, 260, high) * reach;
    border.opacity = high * (1 - rise);
    marks.visible = high > 0.02;
    for (const name of signs) name.material.opacity = high;
    city.light(look.x, look.z, Math.round(lerp(18, 66, high) / 6) * 6);
  }

  return {
    apply(state, first) {
      goal = state.at;
      if (first) at = goal;
      pose();
    },
    frame(dt) {
      at = reduced() ? goal : ease(at, goal, dt, 5);
      pose();
      return at !== goal;
    },
    resize(width, height) {
      const wide = width > 900;
      // Small laptops and tablets see as much from side to side as a desktop does
      const tight = wide && width < 1280 && width < height * 1.7;
      camera.fov = !wide ? 40 : tight ? THREE.MathUtils.radToDeg(2 * Math.atan((0.49 * height) / width)) : 32;
      close = wide ? 1 : 0.7;
      away = wide ? 1 : clamp((1.12 * height) / width, 1, 1.25);
      // Signs keep a readable size when the picture is small
      const size = wide ? 1 : clamp(760 / height, 1, 2.2);
      for (const name of signs) name.scale.set(13 * size, 3.25 * size, 1);
      // The words stand on the right on wide screens
      if (wide) camera.setViewOffset(width, height, width * (tight ? 0.21 : 0.17), 0, width, height);
      else camera.clearViewOffset();
      pose();
    },
  };
};
