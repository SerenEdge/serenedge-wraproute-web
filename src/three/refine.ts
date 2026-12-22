import * as THREE from "three";

export type Lights = { key: THREE.DirectionalLight; sky: THREE.DirectionalLight; reach: number };

const halton = (index: number, base: number) => {
  let result = 0;
  let f = 1;
  for (let i = index; i > 0; i = Math.floor(i / base)) {
    f /= base;
    result += f * (i % base);
  }
  return result;
};

/**
 * Draws scenes into a picture with enough range for light, then onto the canvas. For a still
 * scene it averages many slightly different renders: the sun moves within its own width and
 * the sky light comes from all over the dome. That gives soft shadows, shading in the creases
 * and clean edges, which a single real-time frame cannot. Every stage shares the one instance,
 * so its pictures only ever grow and a stage uses the corner it needs.
 */
export class Refiner {
  readonly target: THREE.WebGLRenderTarget;
  /** Whoever is averaging at the moment. One at a time, since there is one running total. */
  owner: object | null = null;
  private readonly total: THREE.WebGLRenderTarget;
  private readonly add: THREE.ShaderMaterial;
  private readonly show: THREE.ShaderMaterial;
  private readonly quad: THREE.Mesh<THREE.BufferGeometry, THREE.Material>;
  private readonly flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private readonly canvas = new THREE.Scene();
  private readonly area = { value: new THREE.Vector2(1, 1) };

  constructor(private readonly renderer: THREE.WebGLRenderer, width: number, height: number) {
    const make = (samples: number) => new THREE.WebGLRenderTarget(width, height, { type: THREE.HalfFloatType, samples, depthBuffer: samples > 0 });
    this.target = make(4);
    this.total = make(0);
    const vertexShader = "uniform vec2 area; varying vec2 at; void main() { at = uv * area; gl_Position = vec4(position.xy, 0.0, 1.0); }";
    const plain = { depthTest: false, depthWrite: false, transparent: true, vertexShader };
    this.add = new THREE.ShaderMaterial({
      ...plain,
      uniforms: { map: { value: this.target.texture }, area: this.area },
      fragmentShader: "uniform sampler2D map; varying vec2 at; void main() { gl_FragColor = texture2D(map, at); }",
      blending: THREE.CustomBlending,
      blendSrc: THREE.ConstantAlphaFactor,
      blendDst: THREE.OneMinusConstantAlphaFactor,
      toneMapped: false,
    });
    this.show = new THREE.ShaderMaterial({
      ...plain,
      uniforms: { map: { value: null }, area: this.area },
      fragmentShader: `
        uniform sampler2D map; varying vec2 at;
        void main() {
          vec4 c = texture2D(map, at);
          gl_FragColor = vec4(c.a > 0.0001 ? c.rgb / c.a : vec3(0.0), c.a);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          gl_FragColor.rgb *= c.a;
        }`,
      blending: THREE.NoBlending,
    });
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.add);
    this.quad.frustumCulled = false;
    this.canvas.add(this.quad);
  }

  /** Prepares the two copying steps without holding up the page. */
  compile() {
    return ([[this.add, this.total], [this.show, null]] as const).map(([material, target]) => {
      this.quad.material = material;
      this.renderer.setRenderTarget(target);
      const ready = this.renderer.compileAsync(this.canvas, this.flat);
      this.renderer.setRenderTarget(null);
      return ready;
    });
  }

  /** One quick frame, straight to the canvas. */
  draw(scene: THREE.Scene, camera: THREE.PerspectiveCamera, width: number, height: number) {
    this.fit(width, height);
    this.renderer.setRenderTarget(this.target);
    this.renderer.render(scene, camera);
    this.put(this.target);
  }

  sample(scene: THREE.Scene, camera: THREE.PerspectiveCamera, { key, sky, reach }: Lights, index: number, width: number, height: number) {
    this.fit(width, height);
    const i = index + 1;
    const [u, v, w] = [halton(i, 2), halton(i, 3), halton(i, 5)];
    const home = key.position.clone();
    const skyHome = sky.position.clone();
    const softness = sky.shadow.intensity;
    const spread = key.position.distanceTo(key.target.position) * 0.13;
    key.position.add(new THREE.Vector3(u - 0.5, v - 0.5, w - 0.5).multiplyScalar(spread * 2));
    // Cosine-weighted dome, kept a little above the horizon
    const radius = Math.sqrt(halton(i, 7)) * 0.96;
    const turn = halton(i, 11) * Math.PI * 2;
    sky.position.set(radius * Math.cos(turn), Math.sqrt(1 - radius * radius), radius * Math.sin(turn)).multiplyScalar(reach * 2.4).add(sky.target.position);
    sky.shadow.intensity = 1;

    const e = camera.projectionMatrix.elements;
    e[8] += ((halton(i, 13) - 0.5) * 2) / width;
    e[9] += ((halton(i, 17) - 0.5) * 2) / height;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();

    this.renderer.setRenderTarget(this.target);
    this.renderer.render(scene, camera);

    camera.updateProjectionMatrix();
    key.position.copy(home);
    sky.position.copy(skyHome);
    sky.shadow.intensity = softness;

    this.quad.material = this.add;
    this.add.blendAlpha = 1 / i;
    const clears = this.renderer.autoClear;
    this.renderer.autoClear = false;
    this.renderer.setRenderTarget(this.total);
    this.renderer.render(this.canvas, this.flat);
    this.renderer.setRenderTarget(null);
    this.renderer.autoClear = clears;
  }

  /** The finished average. */
  present(width: number, height: number) {
    // Another scene may have drawn at its own size since the last sample
    this.fit(width, height);
    this.put(this.total);
  }

  private put(source: THREE.WebGLRenderTarget) {
    this.renderer.setRenderTarget(null);
    this.show.uniforms.map.value = source.texture;
    this.quad.material = this.show;
    this.renderer.render(this.canvas, this.flat);
  }

  private fit(width: number, height: number) {
    const { target, total } = this;
    if (width > target.width || height > target.height) {
      const [w, h] = [Math.max(width, target.width), Math.max(height, target.height)];
      target.setSize(w, h);
      total.setSize(w, h);
      // Growing empties the total, so whoever was averaging starts over
      this.owner = null;
    }
    for (const item of [target, total]) {
      item.viewport.set(0, 0, width, height);
      item.scissor.set(0, 0, width, height);
      item.scissorTest = true;
    }
    this.area.value.set(width / target.width, height / target.height);
  }
}
