import { loadThree, isTall } from "./motion";

const vertex = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;

// Two photos. The next one opens through an eight-petal flower whose edge
// bends the light like water; the pointer shifts near and far parts apart.
const fragment = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uA, uB;
uniform vec2 uRes, uSizeA, uSizeB, uMouse, uOrigin;
uniform float uOpen, uReach, uTime, uZoomA, uZoomB;

vec2 cover(vec2 uv, vec2 size, float zoom){
  float s = uRes.x / uRes.y, i = size.x / size.y;
  vec2 f = s > i ? vec2(1., i / s) : vec2(s / i, 1.);
  vec2 near = uMouse * mix(.026, .006, smoothstep(.1, .85, uv.y));
  return (uv - .5) * f / zoom + .5 + near;
}
float flower(vec2 p, float h){
  float turn = .7 * (1. - uOpen);
  float a = atan(p.y, p.x) + turn;
  float k = 6.2831853 / 8.;
  a = mod(a + k * .5, k) - k * .5;
  vec2 q = length(p) * vec2(cos(a), sin(a));
  q.x -= h * .62;
  float petal = length(vec2(q.x, abs(q.y) + h * .85)) - h * 1.12;
  float heart = length(p) - h * (.35 + .9 * uOpen * uOpen);
  return min(petal, heart);
}
void main(){
  vec2 p = (vUv - uOrigin) * vec2(uRes.x / uRes.y, 1.);
  float d = flower(p, uReach * uOpen);
  vec3 a = texture2D(uA, cover(vUv, uSizeA, uZoomA)).rgb;
  float rim = smoothstep(.16, 0., abs(d)) * step(.001, uOpen) * step(uOpen, .999);
  vec2 bend = normalize(p + 1e-4) * rim * .075;
  bend += rim * .012 * vec2(sin(vUv.y * 42. + uTime * 3.), cos(vUv.x * 42. + uTime * 3.));
  vec2 b = cover(vUv - bend, uSizeB, uZoomB);
  vec3 c = vec3(texture2D(uB, b + rim * .005).r, texture2D(uB, b).g, texture2D(uB, b - rim * .005).b);
  float inside = smoothstep(.003, -.003, d) * step(.001, uOpen);
  vec3 col = mix(a, c, inside);
  col += vec3(.92, .70, .68) * smoothstep(.014, 0., abs(d)) * rim * .7;
  gl_FragColor = vec4(col, 1.);
}`;

export async function createHero(canvas, images, start) {
  const THREE = await loadThree();
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  // Responsive images report scaled sizes, which the GPU upload rejects,
  // so take a plain copy of whichever file the browser already chose.
  const plain = await Promise.all(images.map(async (img) => {
    const copy = new Image();
    copy.src = img.currentSrc;
    await copy.decode();
    return copy;
  }));
  const textures = plain.map((img) => {
    const t = new THREE.Texture(img);
    t.minFilter = THREE.LinearFilter;
    t.generateMipmaps = false;
    t.needsUpdate = true;
    t.userData = { size: new THREE.Vector2(img.naturalWidth, img.naturalHeight) };
    return t;
  });
  // On tall screens the whole photo is shown, so it is hardly enlarged.
  const rest = isTall() ? 1.01 : 1.08;
  const u = {
    uA: { value: textures[start] }, uB: { value: textures[start] },
    uSizeA: { value: textures[start].userData.size }, uSizeB: { value: textures[start].userData.size },
    uRes: { value: new THREE.Vector2(1, 1) }, uMouse: { value: new THREE.Vector2() }, uOrigin: { value: new THREE.Vector2(0.6, 0.5) },
    uOpen: { value: 0 }, uReach: { value: 1 }, uTime: { value: 0 }, uZoomA: { value: rest }, uZoomB: { value: rest },
  };
  const scene = new THREE.Scene();
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: u, vertexShader: vertex, fragmentShader: fragment, depthTest: false }));
  quad.frustumCulled = false;
  scene.add(quad);
  const camera = new THREE.Camera();
  const mouse = { x: 0, y: 0 };
  let run = null;
  let last = 0;

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(w, h, false);
    u.uRes.value.set(w, h);
  };
  resize();

  return {
    resize,
    mouse,
    go(to, x, y) {
      // Finish an opening that is still running before starting the next.
      if (run) this.settle();
      u.uB.value = textures[to];
      u.uSizeB.value = textures[to].userData.size;
      u.uZoomB.value = rest > 1.05 ? 1.22 : rest;
      u.uOrigin.value.set(x, y);
      const ratio = u.uRes.value.x / u.uRes.value.y;
      u.uReach.value = Math.hypot(Math.max(x, 1 - x) * ratio, Math.max(y, 1 - y)) / 1.2;
      run = { t: 0 };
    },
    settle() {
      u.uA.value = u.uB.value;
      u.uSizeA.value = u.uSizeB.value;
      u.uZoomA.value = u.uZoomB.value;
      u.uOpen.value = 0;
      run = null;
    },
    draw(time) {
      const dt = Math.min(time - last, 0.05);
      last = time;
      u.uTime.value = time;
      u.uMouse.value.x += (mouse.x - u.uMouse.value.x) * 0.05;
      u.uMouse.value.y += (mouse.y - u.uMouse.value.y) * 0.05;
      if (rest > 1.05) u.uZoomA.value += dt * 0.006;
      if (run) {
        run.t = Math.min(run.t + dt / 1.9, 1);
        const t = run.t;
        u.uOpen.value = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        u.uZoomB.value += (rest - u.uZoomB.value) * 0.03;
        if (t === 1) this.settle();
      }
      renderer.render(scene, camera);
    },
    destroy() {
      textures.forEach((t) => t.dispose());
      quad.geometry.dispose();
      quad.material.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
