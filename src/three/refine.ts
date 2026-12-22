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
 * Averages many slightly different renders of a still scene: the sun moves within its own
 * width and the sky light comes from all over the dome. That gives soft shadows, shading in
 * the creases and clean edges, which a single real-time frame cannot.
 */
export class Refiner {
  private readonly sampleTarget: THREE.WebGLRenderTarget;
  private readonly total: THREE.WebGLRenderTarget;
  private readonly still: THREE.WebGLRenderTarget;
  private readonly add: THREE.ShaderMaterial;
  private readonly show: THREE.ShaderMaterial;
  private readonly quad: THREE.Mesh<THREE.BufferGeometry, THREE.Material>;
  private readonly flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private readonly canvas = new THREE.Scene();

  constructor(private readonly renderer: THREE.WebGLRenderer) {
    const make = (samples: number) => new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples, depthBuffer: samples > 0 });
    this.sampleTarget = make(4);
    this.still = make(4);
    this.total = make(0);
    const vertexShader = "varying vec2 at; void main() { at = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }";
    this.add = new THREE.ShaderMaterial({
      uniforms: { map: { value: null } },
      vertexShader,
      fragmentShader: "uniform sampler2D map; varying vec2 at; void main() { gl_FragColor = texture2D(map, at); }",
      depthTest: false,
      depthWrite: false,
      blending: THREE.CustomBlending,
      blendSrc: THREE.ConstantAlphaFactor,
      blendDst: THREE.OneMinusConstantAlphaFactor,
      transparent: true,
      toneMapped: false,
    });
    this.show = new THREE.ShaderMaterial({
      uniforms: { fine: { value: this.total.texture }, quick: { value: this.still.texture }, mixed: { value: 1 } },
      vertexShader,
      fragmentShader: `
        uniform sampler2D fine; uniform sampler2D quick; uniform float mixed; varying vec2 at;
        void main() {
          vec4 c = mix(texture2D(quick, at), texture2D(fine, at), mixed);
          gl_FragColor = vec4(c.a > 0.0001 ? c.rgb / c.a : vec3(0.0), c.a);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          gl_FragColor.rgb *= c.a;
        }`,
      depthTest: false,
      depthWrite: false,
      blending: THREE.NoBlending,
      transparent: true,
    });
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.add);
    this.quad.frustumCulled = false;
    this.canvas.add(this.quad);
  }

  setSize(width: number, height: number) {
    for (const target of [this.sampleTarget, this.total, this.still]) target.setSize(width, height);
  }

  /** Keeps the current quick frame, to fade from. */
  hold(scene: THREE.Scene, camera: THREE.PerspectiveCamera) {
    this.renderer.setRenderTarget(this.still);
    this.renderer.render(scene, camera);
    this.renderer.setRenderTarget(null);
  }

  sample(scene: THREE.Scene, camera: THREE.PerspectiveCamera, { key, sky, reach }: Lights, index: number) {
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

    const { width, height } = this.sampleTarget;
    const e = camera.projectionMatrix.elements;
    e[8] += ((halton(i, 13) - 0.5) * 2) / width;
    e[9] += ((halton(i, 17) - 0.5) * 2) / height;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();

    this.renderer.setRenderTarget(this.sampleTarget);
    this.renderer.render(scene, camera);

    camera.updateProjectionMatrix();
    key.position.copy(home);
    sky.position.copy(skyHome);
    sky.shadow.intensity = softness;

    this.quad.material = this.add;
    this.add.uniforms.map.value = this.sampleTarget.texture;
    this.add.blendAlpha = 1 / i;
    const clears = this.renderer.autoClear;
    this.renderer.autoClear = false;
    this.renderer.setRenderTarget(this.total);
    this.renderer.render(this.canvas, this.flat);
    this.renderer.setRenderTarget(null);
    this.renderer.autoClear = clears;
  }

  /** 0 shows the quick frame, 1 the finished one. */
  present(mixed: number) {
    this.show.uniforms.mixed.value = mixed;
    this.quad.material = this.show;
    this.renderer.render(this.canvas, this.flat);
  }

  dispose() {
    for (const target of [this.sampleTarget, this.total, this.still]) target.dispose();
    this.add.dispose();
    this.show.dispose();
    this.quad.geometry.dispose();
  }
}
