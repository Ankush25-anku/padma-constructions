import { clamp, isTall, loadThree, mix } from "./motion";

const HOLD = 4.6;
const MOVE = 3;

// Points of light on still water. They gather into the logo, become a home,
// then spell the name, and part around the pointer.
// `shapes` is how many of the three to go through. With one, the logo scatters
// and gathers again, and is drawn larger. `lift` moves them down a
// tall screen, to leave room for words above.
export async function createDream(canvas, { shapes: count = 3, lift = 0.12 } = {}) {
  const T = await loadThree();
  const renderer = new T.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: "high-performance" });
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(30, 1, 0.1, 90);
  const N = Math.min(window.innerWidth, window.innerHeight) < 600 ? 15000 : 36000;
  let seed = 9;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const petal = new T.Color("#ff5670");
  const pale = new T.Color("#ffb9a6");
  const gold = new T.Color("#ff9a26");
  const leaf = new T.Color("#3fbf8d");
  const make = (fill) => {
    const pos = new Float32Array(N * 3);
    const col = new Float32Array(N * 3);
    const c = new T.Color();
    for (let i = 0; i < N; i++) {
      const [x, y, z] = fill(i, c);
      pos.set([x, y, z], i * 3);
      c.convertLinearToSRGB();
      col.set([c.r, c.g, c.b], i * 3);
    }
    return [pos, col];
  };

  // Points picked from a logo file, edges first so the shape stays crisp
  const trace = async (src, w, h) => {
    const image = new Image();
    image.src = src;
    await image.decode();
    const page = document.createElement("canvas");
    page.width = w;
    page.height = h;
    const ink = page.getContext("2d", { willReadFrequently: true });
    ink.drawImage(image, 0, 0, w, h);
    const bits = ink.getImageData(0, 0, w, h).data;
    const on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && bits[(y * w + x) * 4 + 3] > 120;
    const body = [];
    const rim = [];
    for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) {
      if (!on(x, y)) continue;
      const k = (y * w + x) * 4;
      (on(x - 3, y) && on(x + 3, y) && on(x, y - 3) && on(x, y + 3) ? body : rim).push([x, y, bits[k] / 255, bits[k + 1] / 255, bits[k + 2] / 255]);
    }
    return (i) => { const from = i % 2 || !body.length ? rim : body; return [from[Math.floor(rnd() * from.length)], from === rim]; };
  };
  const markAt = await trace("/img/logo-mark.svg", 663, 760);
  const mark = make((i, c) => {
    const [[x, y, r, g, b], edge] = markAt(i);
    c.setRGB(r, g, b, T.SRGBColorSpace).lerp(gold, 0.55).multiplyScalar(edge ? 0.95 : 0.42);
    return [(x - 331 + rnd() * 2) / 142, (756 - y + rnd() * 2) / 142 + 0.15, (rnd() - 0.5) * 0.5];
  });

  // A villa: drawn mostly along its edges, with warm windows
  const boxes = [[-0.4, 0.1, 0, 7.4, 0.18, 3.8], [-0.7, 1.75, 0, 7.8, 0.2, 4.2], [-0.9, 3.45, -0.1, 6.6, 0.2, 4.4], [-0.9, 0.28, 0, 6.2, 1.47, 3.2], [-1.2, 1.95, -0.1, 5, 1.5, 3.4]];
  const panes = [[-1.9, 0.4, 1.62, 1.7, 1.2], [0.2, 0.4, 1.62, 1.9, 1.2], [-0.2, 2.1, 1.62, 2.3, 1.2]];
  const home = count < 2 ? mark : make((i, c) => {
    const pick = rnd();
    if (pick < 0.44) {
      const total = boxes.length;
      const [cx, y0, cz, w, h, d] = boxes[Math.floor(rnd() * total)];
      const axis = rnd() * (w + h + d);
      const s = [rnd() < 0.5 ? -0.5 : 0.5, rnd() < 0.5 ? 0 : 1, rnd() < 0.5 ? -0.5 : 0.5];
      if (axis < w) s[0] = rnd() - 0.5; else if (axis < w + h) s[1] = rnd(); else s[2] = rnd() - 0.5;
      c.copy(pale).multiplyScalar(0.95);
      return [cx + s[0] * w, y0 + s[1] * h, cz + s[2] * d];
    }
    if (pick < 0.66) {
      const [x, y, z, w, h] = panes[Math.floor(rnd() * panes.length)];
      c.copy(gold).multiplyScalar(0.5 + rnd() * 0.5);
      return [x + rnd() * w - 0.4, y + rnd() * h, z - rnd() * 0.5];
    }
    if (pick < 0.75) {
      c.copy(petal).multiplyScalar(0.85);
      return [-3.6 + Math.floor(rnd() * 15) * 0.2, 1.95 + rnd() * 1.5, 1.85];
    }
    if (pick < 0.94) {
      const [tx, tz, h] = [[4.5, -0.4, 4.1], [-5.3, -0.9, 3.4], [5.9, 1, 2.3]][Math.floor(rnd() * 3)];
      if (rnd() < 0.14) { c.copy(pale).multiplyScalar(0.5); return [tx + (rnd() - 0.5) * 0.1, rnd() * h * 0.6, tz]; }
      const a = rnd() * 6.283;
      const b = Math.acos(rnd() * 2 - 1);
      const r = h * 0.3 * (0.86 + 0.14 * Math.sin(a * 5) * Math.sin(b * 6));
      c.copy(leaf).multiplyScalar(0.35 + rnd() * 0.4);
      return [tx + Math.sin(b) * Math.cos(a) * r, h * 0.74 + Math.cos(b) * r * 0.85, tz + Math.sin(b) * Math.sin(a) * r];
    }
    c.copy(leaf).multiplyScalar(0.7);
    return [2.6 + rnd() * 2.2, 0.06, 1.4 + rnd() * 1.6];
  });

  // The name, in the logo's own lettering
  const wordAt = count > 2 && await trace("/img/logo-word.svg", 900, 188);
  const name = !wordAt ? mark : make((i, c) => {
    const [[x, y], edge] = wordAt(i);
    c.lerpColors(gold, pale, clamp((x - 100) / 700) * 0.6).multiplyScalar(edge ? 1 : 0.5);
    return [(x - 450 + rnd() * 2) / 92, (188 - y + rnd() * 2) / 92 + 0.75, (rnd() - 0.5) * 0.34];
  });

  const geometry = new T.BufferGeometry();
  const shapes = [mark, home, name];
  shapes.forEach(([p, c], i) => {
    geometry.setAttribute(`p${i}`, new T.BufferAttribute(p, 3));
    geometry.setAttribute(`c${i}`, new T.BufferAttribute(c, 3));
  });
  geometry.setAttribute("position", new T.BufferAttribute(mark[0], 3));
  const luck = new Float32Array(N * 4);
  for (let i = 0; i < luck.length; i++) luck[i] = rnd();
  geometry.setAttribute("luck", new T.BufferAttribute(luck, 4));

  const shared = { uTime: { value: 0 }, uFrom: { value: 0 }, uTo: { value: 0 }, uMix: { value: 0 }, uGather: { value: 0 }, uMouse: { value: new T.Vector3(99, 99, 0) }, uPixel: { value: 1 } };
  const vertexShader = `
    attribute vec3 p0, p1, p2, c0, c1, c2;
    attribute vec4 luck;
    uniform float uTime, uFrom, uTo, uMix, uGather, uPixel, uMirror;
    uniform vec3 uMouse;
    varying vec3 vColor;
    vec3 place(float i){ return i < .5 ? p0 : i < 1.5 ? p1 : p2; }
    vec3 tint(float i){ return i < .5 ? c0 : i < 1.5 ? c1 : c2; }
    float soft(float t){ t = clamp(t, 0., 1.); return t * t * (3. - 2. * t); }
    void main(){
      float t = soft(uMix * 1.7 - luck.x * .7);
      vec3 p = mix(place(uFrom), place(uTo), t);
      // In between, everything lifts and turns like a slow gust.
      float gust = sin(3.14159 * t);
      float a = gust * (1.1 + luck.y * 1.7);
      p.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * p.xz * (1. + gust * (.25 + luck.z * .7));
      p.y += gust * (.5 + luck.w * 1.9);
      p += .022 * sin(uTime * (1. + luck.xyz * 1.5) + luck.wzy * 40.);
      // Before they gather, the lights lie scattered over the water.
      float g = soft(uGather * 1.6 - luck.y * .6);
      vec3 rest = vec3((luck.x - .5) * 30., .04 + .05 * sin(uTime + luck.z * 30.), (luck.w - .5) * 16. - 1.);
      p = mix(rest, p, g);
      p.y += sin(3.14159 * g) * (.6 + luck.z * 1.6);
      // The pointer pushes them aside.
      vec3 away = p - uMouse;
      float near = exp(-dot(away.xy, away.xy) * .9);
      p += normalize(away + vec3(.001, .002, (luck.x - .5) * 1.4)) * near * (.65 + luck.y * .8);
      vColor = mix(tint(uFrom), tint(uTo), t) * (.72 + .28 * sin(uTime * (1. + luck.w * 3.) + luck.x * 50.));
      vColor = mix(vec3(.5, .75, .68) * .45, vColor, g) + near * vec3(.5, .3, .2);
      if (uMirror > .5) {
        p.x += sin(p.y * 7. + uTime * 1.8) * .05 * (1. + p.y);
        vColor *= .34 * exp(-p.y * .3);
        p.y = -p.y;
      }
      vec4 view = modelViewMatrix * vec4(p, 1.);
      gl_Position = projectionMatrix * view;
      gl_PointSize = uPixel * (.55 + luck.z * .8 + gust * .5) * 92. / -view.z;
    }`;
  const fragmentShader = "varying vec3 vColor; void main(){ float d = length(gl_PointCoord - .5) * 2.; if (d > 1.) discard; float a = smoothstep(.36, .1, d) + .2 * pow(1. - d, 2.); gl_FragColor = vec4(vColor * a * .8, 0.); }";
  const lights = [0, 1].map((mirror) => {
    const m = new T.Points(geometry, new T.ShaderMaterial({ uniforms: { ...shared, uMirror: { value: mirror } }, vertexShader, fragmentShader, transparent: true, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneFactor }));
    m.frustumCulled = false;
    return m;
  });
  const group = new T.Group();
  group.add(...lights);
  scene.add(group);

  // The water itself: rows of faint dots that swell and settle
  const wide = 150;
  const deep = 46;
  const dots = new Float32Array(wide * deep * 3);
  for (let i = 0; i < wide * deep; i++) dots.set([((i % wide) / (wide - 1) - 0.5) * 44, 0, (Math.floor(i / wide) / (deep - 1)) * 22 - 14], i * 3);
  const pond = new T.BufferGeometry();
  pond.setAttribute("position", new T.BufferAttribute(dots, 3));
  const surface = new T.Points(pond, new T.ShaderMaterial({
    uniforms: shared, transparent: true, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneFactor,
    vertexShader: `uniform float uTime, uPixel; uniform vec3 uMouse; varying float vA;
      void main(){ vec3 p = position; float r = length(p.xz);
        float w = sin(r * 1.7 - uTime * 1.5) * exp(-r * .13) + .35 * sin(p.x * .6 + uTime * .6) * cos(p.z * .8 - uTime * .4);
        float m = exp(-pow(p.x - uMouse.x, 2.) * .35 - p.z * p.z * .1); w += m * sin(uTime * 5. + p.x * 2.) * .5;
        p.y = w * .16 - .04; vA = (.16 + .5 * smoothstep(-.1, 1., w)) * smoothstep(22., 8., abs(p.x)) * smoothstep(-14., -7., p.z);
        vec4 v = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * v; gl_PointSize = uPixel * 52. / -v.z; }`,
    fragmentShader: "varying float vA; void main(){ float d = length(gl_PointCoord - .5); if (d > .5) discard; gl_FragColor = vec4(vec3(.5, .86, .78) * vA * smoothstep(.5, .1, d), 0.); }",
  }));
  surface.frustumCulled = false;
  scene.add(surface);

  const pointer = { x: 0, y: 0, on: false };
  const ray = new T.Raycaster();
  const wall = new T.Plane(new T.Vector3(0, 0, 1), 0);
  const hit = new T.Vector3();
  const aim = new T.Vector2();
  let ratio = 1;
  let gather = 0;
  let goal = 0;
  let clock = 0;
  let last = 0;
  let look = 0;
  let step = 0;

  const resize = (r = ratio) => {
    ratio = r;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    if (!isTall()) camera.setViewOffset(w, h, -w * 0.2, 0, w, h);
    else camera.setViewOffset(w, h, 0, -h * lift, w, h);
    camera.updateProjectionMatrix();
    shared.uPixel.value = ratio * Math.max(h / 760, 0.8);
  };

  return {
    pointer,
    resize,
    set(p) { goal = p; },
    async warm() {
      renderer.setSize(64, 64, false);
      camera.position.set(0, 3, 20);
      await renderer.compileAsync(scene, camera);
      renderer.render(scene, camera);
    },
    draw(time) {
      const dt = clamp(time - last, 0, 0.05);
      last = time;
      gather = time ? gather + (goal - gather) * 0.045 : goal;
      if (gather > 0.93) clock += dt;
      const turn = HOLD + MOVE;
      const now = Math.floor(clock / turn);
      if (now !== step) step = now;
      shared.uFrom.value = step % count;
      shared.uTo.value = (step + 1) % count;
      shared.uMix.value = clamp((clock - step * turn - HOLD) / MOVE);
      shared.uTime.value = time;
      shared.uGather.value = gather;
      look += (pointer.x - look) * 0.04;
      group.rotation.y = Math.sin(time * 0.21) * 0.2 + look * 0.16;
      const far = 17.6 * Math.max(1, (count < 2 ? 0.92 : isTall() ? 1.24 : 1.02) / camera.aspect);
      camera.position.set(look * 0.8, mix(4.4, 3.3, gather), far);
      camera.lookAt(0, 1.7, 0);
      if (pointer.on) {
        camera.updateMatrixWorld();
        ray.setFromCamera(aim.set(pointer.x, pointer.y), camera);
        if (ray.ray.intersectPlane(wall, hit)) shared.uMouse.value.lerp(hit, shared.uMouse.value.x > 50 ? 1 : 0.14);
      } else shared.uMouse.value.set(99, 99, 0);
      renderer.render(scene, camera);
    },
    destroy() {
      geometry.dispose();
      pond.dispose();
      lights.forEach((l) => l.material.dispose());
      surface.material.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
