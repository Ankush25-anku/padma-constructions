import { clamp, isTall } from "./motion";

// Each service card is one rendered picture plus a "map" made from the same 3D
// scene and camera: its line drawing in the top two thirds, and below that, at
// half size, how near everything is.
// A single small shader turns the drawing into the picture.
const vertex = `#version 300 es
in vec2 at; out vec2 vUv;
void main(){ vUv = at * .5 + .5; gl_Position = vec4(at, 0., 1.); }`;

const fragment = `#version 300 es
precision highp float;
in vec2 vUv; out vec4 result;
uniform sampler2D uPhoto, uMap;
uniform vec2 uSize, uScale, uShift, uLean;
uniform vec3 uPaper, uInk, uLens;
uniform float uSweep, uRise, uTime, uUnit;
float line(vec2 p){ return texture(uMap, vec2(p.x, clamp(p.y, .002, .998) * .66667)).r; }
float depth(vec2 p){ return texture(uMap, vec2(clamp(p.x, .002, .998) * .5, .66667 + clamp(p.y, .004, .996) * .33333)).r; }
float grid(vec2 p, float s){ vec2 g = abs(fract(p / s) - .5); return smoothstep(.5 - 1.2 / s, .5, max(g.x, g.y)); }
void main(){
  vec2 px = vUv * uSize;
  vec2 at = vec2(vUv.x, 1. - vUv.y) * uScale + uShift;
  // Near things move more than far ones as the pointer or the page moves.
  float near = depth(at);
  near = depth(at + uLean * (near - .45));
  vec2 p = at + uLean * (near - .45);

  // The picture arrives from the left behind a slanted, unsteady front.
  float front = mix(-.35, 1.35, uSweep) * uSize.x;
  float wave = sin(px.y / (46. * uUnit) + uTime * 1.6) * 9. * uUnit + sin(px.y / (17. * uUnit) - uTime * 2.3) * 3. * uUnit;
  float sweep = px.x - front + (px.y - uSize.y * .5) * .32 + wave;
  float r = uLens.z + sin(atan(px.y - uLens.y, px.x - uLens.x) * 8. + uTime * 1.2) * uLens.z * .035;
  float lens = uLens.z > 1. ? r - distance(px, uLens.xy) : -1e4;
  float side = max(sweep, lens);
  float mask = smoothstep(-.8, .8, side);
  float rim = smoothstep(3.2 * uUnit, 0., abs(side)) * step(.001, uSweep) * step(-9e3, max(lens, uSweep < .999 ? 1. : -1e4));

  vec3 col = texture(uPhoto, p).rgb;
  if (mask + rim > .004) {
    // Lines draw themselves from the nearest edge of the scene to the farthest.
    float drawn = smoothstep(0., .22, uRise * 1.25 - (1. - near));
    float first = line(p) * drawn;
    float ghost = line(p + vec2(1.8, 1.4) * uUnit * uScale / uSize) * .22 * drawn;
    vec3 paper = mix(uPaper, uInk, grid(px, 26. * uUnit) * .06 + grid(px, 130. * uUnit) * .08);
    vec3 ink = mix(paper, uInk, clamp(max(first, ghost), 0., 1.));
    col = mix(mix(col, ink, mask), vec3(.95, .68, .64), rim);
  }
  result = vec4(col, 1.);
}`;

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

export async function createPhotoSites(host) {
  const pause = () => new Promise((done) => setTimeout(done, 0));
  const sheets = [...host.querySelectorAll(".sheet")];
  const faces = sheets.map((s) => s.querySelector("canvas"));
  const paints = faces.map((c) => c.getContext("2d"));

  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", { antialias: false, preserveDrawingBuffer: true, powerPreference: "high-performance" });
  if (!gl) throw new Error("WebGL 2 is not available");
  const program = gl.createProgram();
  [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]].forEach(([type, source]) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  });
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) || "Shader failed");
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.vertexAttribPointer(gl.getAttribLocation(program, "at"), 2, gl.FLOAT, false, 0, 0);
  gl.enableVertexAttribArray(gl.getAttribLocation(program, "at"));
  const u = (name) => gl.getUniformLocation(program, name);
  const at = Object.fromEntries(["uPhoto", "uMap", "uSize", "uScale", "uShift", "uLean", "uPaper", "uInk", "uLens", "uSweep", "uRise", "uTime", "uUnit"].map((n) => [n, u(n)]));
  gl.uniform1i(at.uPhoto, 0);
  gl.uniform1i(at.uMap, 1);

  const texture = async (src) => {
    const answer = await fetch(src);
    if (!answer.ok) throw new Error(`Missing ${src}`);
    // Decoded away from the main thread, so scrolling is not interrupted.
    const picture = await createImageBitmap(await answer.blob(), { premultiplyAlpha: "none", colorSpaceConversion: "none" });
    await pause();
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const shape = picture.width / picture.height;
    picture.close();
    await pause();
    return { t, shape };
  };

  const small = window.innerWidth < 760;
  const sites = faces.map((c) => ({ p: 0, goal: 0, lens: [0, 0, 0], focus: Number(c.dataset.focus || 0.65), paper: rgb(c.dataset.paper), ink: rgb(c.dataset.ink) }));
  for (let i = 0; i < sites.length; i++) {
    const { photo } = faces[i].dataset;
    const [picture, map] = await Promise.all([texture(`${photo}${small ? "-small" : ""}.webp`), texture(`${photo}-map.webp`)]);
    Object.assign(sites[i], { photo: picture.t, shape: picture.shape, map: map.t });
  }

  const pointer = { x: 0 };
  const lens = { card: -1, x: 0, y: 0 };
  let look = 0;
  let ratio = 1;

  const render = (i, time) => {
    const s = sites[i];
    const { width: w, height: h } = faces[i];
    const wide = w / h > 1.1;
    const sweep = clamp((s.p - 0.48) / 0.4);
    // Left alone, the lens drifts over the picture now and then to show itself.
    const hover = lens.card === i;
    const whole = isTall();
    const idle = whole ? 0 : clamp(Math.sin(time * 0.42 + i) * 3 - 1.7);
    const wish = sweep < 1 ? 0 : hover ? h * 0.27 : idle * h * 0.17;
    const gx = hover ? lens.x * w : w * (wide ? 0.67 : 0.5) + Math.sin(time * 0.5) * w * 0.13;
    const gy = hover ? (1 - lens.y) * h : h * 0.5 + Math.cos(time * 0.62) * h * 0.14;
    s.lens[2] += (wish - s.lens[2]) * 0.1;
    s.lens[0] += (gx - s.lens[0]) * 0.14;
    s.lens[1] += (gy - s.lens[1]) * 0.14;

    // Like object-fit: cover, a little closer in at first and easing back out.
    // On a tall screen the frame has the picture's own shape and shows all of it.
    const zoom = whole ? 1 : 1 / (1.05 + (1 - clamp(s.p)) * 0.1);
    const frame = w / h;
    const sx = (frame > s.shape ? 1 : frame / s.shape) * zoom;
    const sy = (frame > s.shape ? s.shape / frame : 1) * zoom;
    gl.viewport(0, 0, w, h);
    gl.uniform2f(at.uSize, w, h);
    gl.uniform2f(at.uScale, sx, sy);
    if (whole) gl.uniform2f(at.uShift, (1 - sx) / 2, (1 - sy) / 2);
    else gl.uniform2f(at.uShift, clamp(s.focus - sx * (wide ? 0.66 : 0.5), 0.02, 0.98 - sx), clamp(0.5 - sy / 2, 0.01, 1 - sy));
    if (whole) gl.uniform2f(at.uLean, 0, 0);
    else gl.uniform2f(at.uLean, look * -0.012 + (0.5 - s.p) * 0.012, (0.5 - s.p) * 0.01);
    gl.uniform3fv(at.uPaper, s.paper);
    gl.uniform3fv(at.uInk, s.ink);
    gl.uniform3fv(at.uLens, s.lens);
    gl.uniform1f(at.uSweep, sweep);
    gl.uniform1f(at.uRise, clamp(s.p / 0.5));
    gl.uniform1f(at.uTime, time);
    gl.uniform1f(at.uUnit, ratio);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, s.photo);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, s.map);
    gl.activeTexture(gl.TEXTURE0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  return {
    pointer,
    lens,
    set(i, p) { sites[i].goal = p; },
    async warm() {
      canvas.width = canvas.height = 32;
      for (let i = 0; i < sites.length; i++) { render(i, 0); await pause(); }
    },
    resize(r) {
      ratio = r;
      let gw = 1;
      let gh = 1;
      faces.forEach((c) => {
        const w = Math.round(c.clientWidth * r);
        const h = Math.round(c.clientHeight * r);
        if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
        gw = Math.max(gw, w);
        gh = Math.max(gh, h);
      });
      if (canvas.width !== gw || canvas.height !== gh) { canvas.width = gw; canvas.height = gh; }
    },
    draw(time) {
      look += (pointer.x - look) * 0.05;
      const tops = sheets.map((s) => s.getBoundingClientRect().top);
      for (let i = 0; i < sheets.length; i++) {
        const { width: w, height: h, clientHeight } = faces[i];
        // Skip sheets that are off screen or already under the next one.
        if (!w || !h || tops[i] > window.innerHeight || tops[i] + clientHeight < 0) continue;
        if (i < sheets.length - 1 && tops[i + 1] < tops[i] + 70) continue;
        sites[i].p += (sites[i].goal - sites[i].p) * 0.14;
        render(i, time);
        paints[i].drawImage(canvas, 0, canvas.height - h, w, h, 0, 0, w, h);
      }
    },
    destroy() {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
