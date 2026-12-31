// A building going up, drawn on a 2D canvas. Each floor is a team. The one in
// use slides out like a drawer, and the next one hangs from the crane.
// u runs along the front, v away from it, z is up.
import { clamp, mix } from "./motion";

const W = 32, D = 23, TALL = 9, OUT = 12.5;
export const FLOORS = 4;
const A = (38 * Math.PI) / 180, T = (31 * Math.PI) / 180;
const ca = Math.cos(A), sa = Math.sin(A), ct = Math.cos(T), st = Math.sin(T);
const ease = (t) => { const k = clamp(t); return 1 - (1 - k) ** 3; };
const TOP = 71;

// Fits the site, the building and the crane into the canvas.
function project(w, h) {
  const k = Math.min(w / 78, h / 99);
  const cx = (W * ca + D * sa) / 2;
  const cy = ((W * sa - D * ca) * st) / 2;
  const P = (u, v, z = 0) => [w / 2 + (u * ca + v * sa - cx) * k, h * 0.468 + ((u * sa - v * ca) * st - cy - (z - TOP * 0.41) * ct) * k];
  return { P, k };
}

// Which floor is under a point on the canvas, or -1.
export function floorAt(w, h, x, y) {
  const { P, k } = project(w, h);
  if (Math.abs(x - w / 2) > 30 * k) return -1;
  const i = Math.floor((P(W * 0.6, 0, 0)[1] - y) / (TALL * ct * k));
  return i >= 0 && i < FLOORS ? i : -1;
}

// `open` holds how far each floor has slid out, 0 to 1. `built` counts up in
// seconds while the floors arrive. `t` is the time.
export function drawTower(ctx, w, h, { open, built, t }) {
  const { P, k } = project(w, h);
  const shape = (pts, fill, line, width = 1) => {
    ctx.beginPath();
    pts.forEach((p, i) => { const [x, y] = P(...p); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
    if (fill) { ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); }
    if (line) { ctx.strokeStyle = line; ctx.lineWidth = width; ctx.stroke(); }
  };
  const flat = (a, b, c, d, z, fill) => shape([[a, b, z], [c, b, z], [c, d, z], [a, d, z]], fill);
  const front = (a, c, v, z0, z1, fill) => shape([[a, v, z0], [c, v, z0], [c, v, z1], [a, v, z1]], fill);
  const right = (u, b, d, z0, z1, fill) => shape([[u, b, z0], [u, d, z0], [u, d, z1], [u, b, z1]], fill);
  const block = (a, b, c, d, z0, z1, top, side, face) => { flat(a, b, c, d, z1, top); right(c, b, d, z0, z1, side); front(a, c, b, z0, z1, face); };
  const line = (pts, color, width = 1) => shape(pts, null, color, width);
  const person = (u, v, z, color, hat = "#ffd27a") => {
    line([[u, v, z], [u, v, z + 3.6]], color, Math.max(2, k * 1.15));
    const [x, y] = P(u, v, z + 4.6);
    ctx.beginPath(); ctx.arc(x, y, k * 0.8, 0, 7); ctx.fillStyle = "#e9c3a2"; ctx.fill();
    ctx.beginPath(); ctx.arc(x, y - k * 0.15, k * 0.88, Math.PI, 0); ctx.fillStyle = hat; ctx.fill();
  };
  const tree = (u, v, r) => {
    line([[u, v, 0], [u, v, r * 1.6]], "#6d5a45", Math.max(1.5, k * 0.6));
    const [x, y] = P(u, v, r * 2.1);
    const g = ctx.createRadialGradient(x - r * k * 0.3, y - r * k * 0.4, 0, x, y, r * k);
    g.addColorStop(0, "#7db08a"); g.addColorStop(1, "#245c50");
    ctx.beginPath(); ctx.arc(x, y, r * k, 0, 7); ctx.fillStyle = g; ctx.fill();
  };

  ctx.clearRect(0, 0, w, h);
  ctx.lineCap = "round";

  /* The site */
  const [gx, gy] = P(W / 2, D / 2, 18);
  const glow = ctx.createRadialGradient(gx, gy, 0, gx, gy, k * 48);
  glow.addColorStop(0, "rgb(255 210 122 / .17)"); glow.addColorStop(1, "rgb(255 210 122 / 0)");
  ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h);
  block(-11, -17, W + 11, D + 11, -5, -2, "#8e4a2f", "#7d3f28", "#a9593a");
  block(-11, -17, W + 11, D + 11, -2, 0, "#7fa58a", "#4f7a66", "#5f8c74");
  flat(-11, -14.5, W + 11, -8, 0.01, "#5d6f73");
  for (let u = -8; u < W + 8; u += 8) line([[u, -11.2, 0.02], [u + 4, -11.2, 0.02]], "rgb(255 255 255 / .75)", Math.max(1, k * 0.3));
  flat(-3, -3, W + 3, D + 3, 0.02, "#c9cfc3");
  tree(-7, D + 6, 3.4);
  tree(-7.5, 9, 2.7);

  /* The crane's mast stands behind the building */
  const mu = W + 6.5, mv = D + 5;
  const JIB = 62;
  const steel = "#ffd27a";
  const thin = Math.max(1, k * 0.32);
  for (let z = 0; z < JIB; z += 4) {
    line([[mu, mv, z], [mu + 2, mv, z + 4]], steel, thin);
    line([[mu + 2, mv, z], [mu, mv, z + 4]], steel, thin);
  }
  for (const d of [0, 2]) line([[mu + d, mv, 0], [mu + d, mv, JIB]], steel, thin * 1.7);

  /* Floors, from the ground up */
  const inside = [
    // Site: bricks, a trestle and two people in hats
    (v, z) => { block(5, v + 3, 10, v + 6, z, z + 2.4, "#c9714b", "#8e4a2f", "#b05f3c"); block(5.6, v + 3.4, 8.8, v + 5.6, z + 2.4, z + 3.6, "#d07e58", "#8e4a2f", "#b86743"); person(14, v + 4, z, "#a3444c"); person(24, v + 5, z, "#246b63"); block(17, v + 3, 21, v + 6, z + 2, z + 2.6, "#e6d3ab", "#a98a5c", "#c9a872"); },
    // Design: a drawing table with a plan on it
    (v, z) => { block(6, v + 3, 17, v + 8, z + 2.2, z + 2.8, "#f7f5ec", "#b9b6a8", "#d5d2c4"); flat(7.5, v + 3.8, 15.5, v + 7.2, z + 2.82, "#3f8f9c"); line([[9, v + 4.6, z + 2.85], [14, v + 4.6, z + 2.85], [14, v + 6.4, z + 2.85], [9, v + 6.4, z + 2.85], [9, v + 4.6, z + 2.85]], "#fff", thin); person(20, v + 4, z, "#17302f", "#17302f"); person(25.5, v + 6, z, "#a3444c", "#5b3a2a"); },
    // Sales: a model of a house, and visitors
    (v, z) => { block(5, v + 3, 14, v + 8.5, z, z + 2.4, "#dfe7dd", "#93a89f", "#b7c7bd"); block(7.5, v + 4.4, 11.5, v + 7, z + 2.4, z + 4.4, "#fff", "#c9c8bd", "#ece9dd"); block(7, v + 4, 12, v + 7.4, z + 4.4, z + 4.8, "#a3444c", "#7d3038", "#a3444c"); person(17, v + 4, z, "#246b63", "#17302f"); person(21, v + 5, z, "#ebb3ae", "#5b3a2a"); person(24, v + 5.6, z, "#17302f", "#17302f"); },
    // Paperwork: desk, screen and stacks of files
    (v, z) => { block(5, v + 3, 15, v + 7, z + 2.1, z + 2.7, "#c79a66", "#8a6539", "#aa7f4d"); front(8.4, 11.6, v + 6, z + 2.7, z + 5, "#17302f"); block(5.6, v + 3.6, 7.6, v + 5.6, z + 2.7, z + 4.2, "#fff", "#c5cfca", "#e3e8e4"); block(12.4, v + 3.6, 14.4, v + 5.6, z + 2.7, z + 3.6, "#ebb3ae", "#b97e7a", "#d59a95"); person(18, v + 4.6, z, "#a3444c", "#17302f"); block(23, v + 3, 28, v + 6, z, z + 5.4, "#dfe7dd", "#93a89f", "#b7c7bd"); for (const q of [1.8, 3.6]) line([[23, v + 3, z + q], [28, v + 3, z + q]], "#6d8481", thin); },
  ];
  for (let i = 0; i < FLOORS; i++) {
    const land = ease((built - 0.25 - i * 0.32) / 0.8);
    if (land <= 0) continue;
    const s = open[i];
    const z = 0.6 + i * TALL + (1 - land) * 26;
    const v = -OUT * s;
    ctx.globalAlpha = clamp(land * 1.6);
    // A core stays behind when a floor slides out
    if (s > 0.01) block(3, 3, W - 3, D, z, z + TALL, "#1b4542", "#173b38", "#214f4b");
    const lit = 0.24 + 0.76 * s;
    const warm = (a, b) => a.map((n, j) => Math.round(mix(n, b[j], lit)));
    const c = (a, b, o = 1) => `rgb(${warm(a, b).join(" ")} / ${o})`;
    block(-0.8, v - 0.8, W + 0.8, v + D, z, z + 1, "#e9e6da", "#b9b7ab", "#fbfaf4");
    flat(0, v, W, v + D, z + 1.01, c([70, 104, 100], [236, 205, 150]));
    // The inner faces of the back and left walls
    front(0, W, v + D, z + 1, z + TALL, c([40, 84, 80], [250, 226, 176]));
    right(0, v, v + D, z + 1, z + TALL, c([34, 74, 71], [232, 200, 144]));
    if (s > 0.02) inside[i](v, z + 1);
    // Glass in front, clearer when the floor is out
    front(0, W, v, z + 1, z + TALL, `rgb(92 158 156 / ${mix(0.62, 0.1, s)})`);
    right(W, v, v + D, z + 1, z + TALL, `rgb(48 104 102 / ${mix(0.78, 0.16, s)})`);
    if (s < 0.98) for (const [a, b] of [[3, 7], [13, 18], [24, 28]]) if ((a + i) % 2) front(a, b, v, z + 2, z + TALL - 1.2, `rgb(255 216 148 / ${0.62 * (1 - s)})`);
    const post = "#fbfaf4";
    for (let u = 0; u <= W; u += W / 4) line([[u, v, z + 1], [u, v, z + TALL]], post, thin * (u % W ? 1 : 2));
    for (let q = D / 3; q <= D; q += D / 3) line([[W, v + q, z + 1], [W, v + q, z + TALL]], "#c9c8bd", thin);
    line([[0, v, z + TALL], [W, v, z + TALL], [W, v + D, z + TALL]], post, thin * 1.4);
    ctx.globalAlpha = 1;
  }
  const done = ease((built - 1.5) / 0.7);
  if (done > 0) {
    const z = 0.6 + FLOORS * TALL;
    ctx.globalAlpha = done;
    block(-0.8, -0.8, W + 0.8, D + 0.8, z, z + 1, "#dedccf", "#b9b7ab", "#fbfaf4");
    // Steel waiting for the next floor
    for (const [u, q] of [[1, D - 1], [W / 2, D - 1], [W - 1, D - 1], [1, 1], [W / 2, 1], [W - 1, 1]]) line([[u, q, z + 1], [u, q, z + 4]], "#c9714b", thin * 2);
    person(8, 9, z + 1, "#a3444c");
    person(W - 6, 6, z + 1, "#246b63");
    ctx.globalAlpha = 1;
  }

  /* The next floor, on its way */
  const hang = ease((built - 1.7) / 1.1);
  const swing = Math.sin(t * 0.5) * 0.045;
  const dir = Math.atan2(D / 2 - mv, W / 2 - mu) + swing;
  const reach = Math.hypot(D / 2 - mv, W / 2 - mu);
  const at = (r, z = JIB) => [mu + 1 + Math.cos(dir) * r, mv + Math.sin(dir) * r, z];
  const hook = at(reach);
  if (hang > 0) {
    const z = 44.5 + (1 - hang) * 12 + Math.sin(t * 0.8) * 0.7;
    const a = hook[0] - 9, b = hook[1] - 6.5, c = hook[0] + 9, d = hook[1] + 6.5;
    ctx.globalAlpha = hang;
    block(a, b, c, d, z, z + 0.8, "#ffe3a8", "#c99a45", "#ffd27a");
    front(a, c, d, z + 0.8, z + 6.4, "rgb(255 210 122 / .18)");
    right(a, b, d, z + 0.8, z + 6.4, "rgb(255 210 122 / .12)");
    person(hook[0], hook[1], z + 0.8, "rgb(255 255 255 / .55)", "#ffd27a");
    front(a, c, b, z + 0.8, z + 6.4, "rgb(255 210 122 / .2)");
    right(c, b, d, z + 0.8, z + 6.4, "rgb(255 210 122 / .28)");
    const top = z + 6.4;
    for (const [u, q] of [[a, b], [c, b], [c, d], [a, d]]) {
      line([[u, q, z + 0.8], [u, q, top]], steel, thin * 1.6);
      line([[u, q, top], [hook[0], hook[1], top + 5]], "rgb(255 255 255 / .75)", thin * 0.8);
    }
    line([[a, b, top], [c, b, top], [c, d, top], [a, d, top], [a, b, top]], steel, thin * 1.6);
    line([[hook[0], hook[1], top + 5], hook], "#fff", thin);
    ctx.globalAlpha = 1;
  }
  const tip = at(reach + 9), tail = at(-10);
  const peak = [mu + 1, mv, JIB + 7];
  line([tail, tip], steel, thin * 2.4);
  line([at(-10, JIB + 1.6), at(reach + 6, JIB + 1.6)], steel, thin);
  for (let r = -10; r < reach + 5; r += 3) line([at(r), at(r + 1.5, JIB + 1.6), at(r + 3)], steel, thin * 0.8);
  line([[mu, mv, JIB], peak, [mu + 2, mv, JIB]], steel, thin * 1.6);
  line([at(reach * 0.75, JIB + 1.6), peak, at(-9, JIB + 1.6)], steel, thin * 0.8);
  shape([at(-10), at(-6.5), at(-6.5, JIB - 4), at(-10, JIB - 4)], "#c9cfc3");

  /* In front of the building */
  tree(W + 7, -4.5, 2.6);
  tree(W + 7.5, 9, 2.1);
}
