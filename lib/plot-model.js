// A small architect's model of a plot, drawn on a 2D canvas.
// Lengths are in feet. u runs along the road, v away from it, z is up.
import { clamp, mix } from "./motion";

const RAD = Math.PI / 180;
const LAT = 12.97 * RAD;

// Mid-month sun: declination in degrees, and when it is highest (clock time).
export const seasons = [
  { id: "april", label: "April", decl: 9.7, noon: 12.33 },
  { id: "july", label: "July", decl: 21.5, noon: 12.43 },
  { id: "december", label: "December", decl: -23.3, noon: 12.25 },
];

export function sunAt(hour, season) {
  const d = season.decl * RAD;
  const h = (hour - season.noon) * 15 * RAD;
  const up = Math.sin(LAT) * Math.sin(d) + Math.cos(LAT) * Math.cos(d) * Math.cos(h);
  const east = -Math.cos(d) * Math.sin(h);
  const north = Math.cos(LAT) * Math.sin(d) - Math.sin(LAT) * Math.cos(d) * Math.cos(h);
  return { alt: Math.asin(up), az: Math.atan2(east, north), up };
}

// A compass bearing as a direction on the plot, for a front that faces `facing`.
const toPlot = (az, facing) => {
  const a = az - facing;
  return [-Math.sin(a), -Math.cos(a)];
};

// Which sides of the house have the sun on them.
export function litSides(hour, season, facing) {
  const { alt, az } = sunAt(hour, season);
  const [u, v] = toPlot(az, facing * RAD);
  const flat = Math.cos(alt);
  const side = { front: -v, back: v, right: u, left: -u };
  return Object.entries(side).filter(([, n]) => n * flat > 0.12).sort((a, b) => b[1] - a[1]).map(([k]) => k);
}

const VIEW = 36 * RAD;
const TILT = 33 * RAD;
const cosV = Math.cos(VIEW), sinV = Math.sin(VIEW), cosT = Math.cos(TILT), sinT = Math.sin(TILT);

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const paint = (hex, light, warm) => {
  const [r, g, b] = rgb(hex);
  const f = mix(0.6, 1, light);
  return `rgb(${Math.min(255, r * f + warm * light * 10)} ${Math.min(255, g * f)} ${Math.min(255, b * f - warm * light * 26)})`;
};

function hull(points) {
  const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = (list) => {
    const out = [];
    for (const q of list) {
      while (out.length > 1 && cross(out[out.length - 2], out[out.length - 1], q) <= 0) out.pop();
      out.push(q);
    }
    out.pop();
    return out;
  };
  return [...half(p), ...half(p.reverse())];
}

const E = 12;
const ROAD = 27;

// Fits the plinth and the sun's path into the canvas.
function project(w, h, W, D) {
  const R = Math.max(W, D) * 0.62 + 16;
  const raw = (u, v, z = 0) => {
    const x = u - W / 2;
    const y = v - (D - ROAD) / 2;
    return [x * cosV + y * sinV, (x * sinV - y * cosV) * sinT - z * cosT];
  };
  const corners = [[-E, -ROAD], [W + E, -ROAD], [W + E, D + E], [-E, D + E]];
  // The space allowed for the sun covers every facing, so turning never rescales.
  const box = [...corners.map(([u, v]) => raw(u, v, -5)), ...corners.map(([u, v]) => raw(u, v))];
  const mid = raw(W / 2, D / 2);
  box.push([mid[0] - R, mid[1]], [mid[0] + R, mid[1]], [mid[0], mid[1] - R * cosT - 4], raw(-E - 20, -ROAD + 12));
  const xs = box.map((p) => p[0]);
  const ys = box.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const pad = Math.min(w, h) * 0.05;
  const k = Math.min((w - pad * 2) / (x1 - x0), (h - pad * 2) / (y1 - y0));
  const P = (u, v, z = 0) => {
    const [x, y] = raw(u, v, z);
    return [w / 2 + (x - (x0 + x1) / 2) * k, h / 2 + (y - (y0 + y1) / 2) * k];
  };
  return { P, k, R, corners };
}

// Sketch of a house. Margins are only there to look plausible.
const F1 = 1.5, F2 = 12, F3 = 22.5;
function house(W, D) {
  const side = Math.max(3, W * 0.1);
  const b0 = Math.max(7, D * 0.17);
  const b1 = D - Math.max(4, D * 0.09);
  return { a0: side, a1: W - side, b0, b1, split: mix(side, W - side, 0.56), porch: Math.min(17, (b1 - b0) * 0.55), up0: b0 + (b1 - b0) * 0.2 };
}

// Rain. A tank of 6 by 4.5 feet, 6.5 deep, stands by the gate.
const TANK = { u0: 4, u1: 10, v0: 1.2, v1: 5.7, z0: 0.6, deep: 6.5 };
export const TANK_LITRES = 5000;
// Litres that `mm` of rain leaves on the roof. About 15% is lost on the way.
export function roofRain(W, D, mm) {
  const { a0, a1, b0, b1 } = house(W, D);
  return (a1 - a0) * (b1 - b0) * 0.09290304 * mm * 0.85;
}

// `rain` goes from 0, a clear day, to 1. `fill` is how full the tank is.
export function drawPlot(ctx, w, h, { W, D, hour, season, facing, font, display, rain = 0, fill: level = 0 }) {
  const sun = sunAt(hour, season);
  const [su, sv] = toPlot(sun.az, facing * RAD);
  const flat = Math.cos(sun.alt);
  const low = clamp(1 - sun.alt / (38 * RAD)) * (1 - rain);
  const S = [su * flat, sv * flat, sun.up];
  const { P, k, R, corners } = project(w, h, W, D);
  const arcAt = (t) => {
    const s = sunAt(t, season);
    const [a, b] = toPlot(s.az, facing * RAD);
    const f = Math.cos(s.alt);
    return [W / 2 + a * f * R, D / 2 + b * f * R, s.up * R];
  };
  const arc = [];
  for (let t = 5.5; t <= 19; t += 0.1) if (sunAt(t, season).up > 0) arc.push(arcAt(t));
  const fill = (pts, style) => {
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    ctx.fillStyle = style;
    ctx.fill();
  };
  const face = (pts, style) => fill(pts.map((p) => P(...p)), style);
  const line = (pts, style, width = 1, dash = []) => {
    ctx.beginPath();
    pts.forEach((p, i) => { const [x, y] = P(...p); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
    ctx.strokeStyle = style;
    ctx.lineWidth = width;
    ctx.setLineDash(dash);
    ctx.stroke();
    ctx.setLineDash([]);
  };
  // Under cloud every side gets the same soft light, and hard ground turns dark.
  const lit = { front: mix(clamp(-S[1]), 0.34, rain), right: mix(clamp(S[0]), 0.26, rain), top: mix(clamp(S[2]), 0.42, rain) };
  const wet = rain * 0.5;

  const block = (u0, v0, u1, v1, z0, z1, color) => {
    face([[u0, v0, z1], [u1, v0, z1], [u1, v1, z1], [u0, v1, z1]], paint(color, 0.6 + lit.top * 0.4, low));
    face([[u1, v0, z0], [u1, v1, z0], [u1, v1, z1], [u1, v0, z1]], paint(color, 0.18 + lit.right * 0.82, low));
    face([[u0, v0, z0], [u1, v0, z0], [u1, v0, z1], [u0, v0, z1]], paint(color, 0.28 + lit.front * 0.72, low));
  };
  const onFront = (u0, u1, v, z0, z1, style) => face([[u0, v, z0], [u1, v, z0], [u1, v, z1], [u0, v, z1]], style);
  const onRight = (u, v0, v1, z0, z1, style) => face([[u, v0, z0], [u, v1, z0], [u, v1, z1], [u, v0, z1]], style);

  const { a0, a1, b0, b1, split, porch, up0 } = house(W, D);

  /* Plinth and ground */
  const deep = -5;
  face([[W + E, -ROAD, deep], [W + E, D + E, deep], [W + E, D + E, 0], [W + E, -ROAD, 0]], "#1b4542");
  face([[-E, -ROAD, deep], [W + E, -ROAD, deep], [W + E, -ROAD, 0], [-E, -ROAD, 0]], "#10302f");
  face(corners.map(([u, v]) => [u, v]), paint("#cddccb", 0.35 + lit.top * 0.65, low));
  face([[-E, -ROAD + 2], [W + E, -ROAD + 2], [W + E, -5], [-E, -5]], paint(rain > 0.5 ? "#8ea3a3" : "#aebbb7", 0.4 + lit.top * 0.6 - wet, low));
  for (let u = -E + 3; u < W + E - 8; u += 14) line([[u, -ROAD / 2 - 1.5], [u + 7, -ROAD / 2 - 1.5]], "rgb(255 255 255 / .85)", Math.max(1, k * 0.45));
  face([[0, 0], [W, 0], [W, D], [0, D]], paint("#a9c69f", 0.35 + lit.top * 0.65, low));
  face([[split + 1, -5], [a1, -5], [a1, b0 + porch], [split + 1, b0 + porch]], paint("#dcdcd2", 0.4 + lit.top * 0.6 - wet, low));

  /* Shadows, kept to the plinth */
  if (sun.alt > 0.02) {
    const reach = 1 / Math.max(Math.tan(sun.alt), 0.12);
    const throwBox = (u0, v0, u1, v1, z0, z1) => {
      const base = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
      return hull([z0, z1].flatMap((z) => base.map(([u, v]) => [u - su * z * reach, v - sv * z * reach])));
    };
    const throwBall = (u, v, z, r) => {
      const c = [u - su * z * reach, v - sv * z * reach];
      const long = Math.min(r / Math.sin(sun.alt), r * 8);
      return Array.from({ length: 28 }, (_, i) => {
        const t = (i / 28) * Math.PI * 2;
        return [c[0] + su * Math.cos(t) * long - sv * Math.sin(t) * r, c[1] + sv * Math.cos(t) * long + su * Math.sin(t) * r];
      });
    };
    const shapes = [
      throwBox(a0, b0, split, b1, 0, F2), throwBox(split, b0 + porch, a1, b1, 0, F2),
      throwBox(a0 - 1, up0, a1 + 1, b1, F2, F3 + 1), throwBox(split, b0, a1, up0, F2 - 1, F2),
      throwBox(a1 - 1, b0, a1, b0 + 1, 0, F2),
      throwBox(0, D - 0.5, W, D, 0, 4.5), throwBox(0, 0, 0.5, D, 0, 4.5), throwBox(W - 0.5, 0, W, D, 0, 4.5), throwBox(0, 0, split, 0.5, 0, 4.5),
      ...trees(W, D).map(([u, v, z, r]) => throwBall(u, v, z, r)),
    ];
    ctx.save();
    ctx.beginPath();
    corners.forEach(([u, v], i) => { const [x, y] = P(u, v); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
    ctx.clip();
    // One path for all of them, so overlaps do not darken twice.
    ctx.beginPath();
    for (const s of shapes) {
      let area = 0;
      const q = s.map(([u, v]) => P(u, v));
      q.forEach(([x, y], i) => { const n = q[(i + 1) % q.length]; area += x * n[1] - n[0] * y; });
      (area < 0 ? q.reverse() : q).forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.closePath();
    }
    ctx.fillStyle = `rgb(16 48 47 / ${mix(0.42, 0.3, low) * (1 - rain * 0.82)})`;
    ctx.fill("nonzero");
    ctx.restore();
  }

  /* The sun's path for the day */
  const drawSun = () => {
    const [u, v, z] = arcAt(hour);
    const [x, y] = P(u, v, z);
    const r = Math.max(9, k * 3);
    const glow = ctx.createRadialGradient(x, y, 0, x, y, r * 4);
    glow.addColorStop(0, `rgb(255 ${Math.round(mix(214, 170, low))} 122 / .75)`);
    glow.addColorStop(1, "rgb(255 210 122 / 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(x - r * 4, y - r * 4, r * 8, r * 8);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 7);
    ctx.fillStyle = low > 0.55 ? "#f7a65c" : "#ffce6b";
    ctx.fill();
  };
  const clear = (draw) => { ctx.globalAlpha = 1 - rain; draw(); ctx.globalAlpha = 1; };
  clear(() => line(arc, "rgb(163 68 76 / .6)", 1.4, [2, 6]));
  const sunBehind = -su * sinV + sv * cosV > 0;
  if (sunBehind) clear(drawSun);

  /* Back walls, back tree, house, then what stands in front */
  const wall = "#e9e6da";
  const tree = ([u, v, z, r]) => {
    line([[u, v, 0], [u, v, z]], "#6d5a45", Math.max(2, k * 0.8));
    const [x, y] = P(u, v, z);
    const q = r * k;
    const lx = (su * cosV + sv * sinV) * flat;
    const ly = -((-su * sinV + sv * cosV) * flat * sinT + sun.up * cosT);
    const g = ctx.createRadialGradient(x + lx * q * 0.5, y + ly * q * 0.5, q * 0.1, x, y, q * 1.05);
    g.addColorStop(0, low > 0.5 ? "#8fae6c" : "#7fae82");
    g.addColorStop(1, "#2c6455");
    ctx.beginPath();
    ctx.arc(x, y, q, 0, 7);
    ctx.fillStyle = g;
    ctx.fill();
  };
  const grove = trees(W, D);
  block(0, D - 0.5, W, D, 0, 4.5, wall);
  block(0, 0, 0.5, D, 0, 4.5, wall);
  tree(grove[0]);

  const glass = low > 0.75 || rain > 0.5 ? "#ffd894" : "#41696c";
  const timber = "#b98455";
  const white = "#fbfaf4";
  block(a0, b0, split, b1, 0, F2, white);
  onRight(split, b0 + 2, b0 + porch - 2, F1 + 1, F2 - 2.5, paint(timber, 0.35, 0));
  const g0 = split - a0;
  onFront(a0 + g0 * 0.12, a0 + g0 * 0.88, b0, F1, F2 - 3, glass);
  for (const t of [0.37, 0.63]) onFront(a0 + g0 * t - 0.15, a0 + g0 * t + 0.15, b0, F1, F2 - 3, white);
  block(split, b0 + porch, a1, b1, 0, F2, white);
  onFront(split + 1.5, split + 5, b0 + porch, F1 - 1, F2 - 3.5, timber);
  const rl = b1 - b0 - porch;
  onRight(a1, b0 + porch + rl * 0.2, b0 + porch + rl * 0.8, 4.5, F2 - 3, glass);
  // A car, true to size: 14 feet by 5.8
  const cu = (split + a1) / 2 - 2.9;
  const cv = Math.max(1.5, b0 + porch - 16);
  if (a1 - split > 7) {
    block(cu, cv, cu + 5.8, cv + 14, 0.8, 3.1, "#a3444c");
    block(cu + 0.5, cv + 3.4, cu + 5.3, cv + 11.6, 3.1, 5, "#35585a");
  }
  block(a1 - 1, b0, a1, b0 + 1, 0, F2 - 1, white);
  block(split, b0, a1, up0, F2 - 1, F2, white);
  // Terrace rail, upper floor and a deep roof
  onFront(a0, a1, b0, F2, F2 + 3, "rgb(190 220 216 / .55)");
  onRight(a1, b0, up0, F2, F2 + 3, "rgb(190 220 216 / .55)");
  block(a0, up0, a1, b1, F2, F3, white);
  const uw = a1 - a0;
  onFront(a0 + uw * 0.08, a0 + uw * 0.5, up0, F2 + 1, F3 - 2, glass);
  onFront(a0 + uw * 0.56, a1 - uw * 0.06, up0, F2 + 0.5, F3 - 0.5, timber);
  for (let u = a0 + uw * 0.56 + 1; u < a1 - uw * 0.06; u += 1.2) line([[u, up0, F2 + 0.5], [u, up0, F3 - 0.5]], "rgb(80 48 24 / .35)", 1);
  const ul = b1 - up0;
  onRight(a1, up0 + ul * 0.15, up0 + ul * 0.45, F2 + 3, F3 - 2, glass);
  onRight(a1, up0 + ul * 0.6, up0 + ul * 0.85, F2 + 3, F3 - 2, glass);
  block(a0 - 1.5, up0 - 3, a1 + 1.5, b1 + 1, F3, F3 + 1, white);

  // The rain tank, with a pipe down to it from the roof
  if (rain > 0.01) {
    const { u0, u1, v0, v1, z0, deep } = TANK;
    ctx.globalAlpha = rain;
    line(pipe(W, D), "#35585a", Math.max(2.4, k * 0.75));
    block(u0 - 0.3, v0 - 0.3, u1 + 0.3, v1 + 0.3, 0, z0, "#6d8481");
    const top = z0 + deep;
    face([[u0, v1, z0], [u1, v1, z0], [u1, v1, top], [u0, v1, top]], "rgb(222 238 238 / .75)");
    face([[u0, v0, z0], [u0, v1, z0], [u0, v1, top], [u0, v0, top]], "rgb(222 238 238 / .75)");
    if (level > 0.005) block(u0, v0, u1, v1, z0, z0 + deep * level, "#4f9db4");
    face([[u0, v0, z0], [u1, v0, z0], [u1, v0, top], [u0, v0, top]], "rgb(235 247 247 / .28)");
    face([[u1, v0, z0], [u1, v1, z0], [u1, v1, top], [u1, v0, top]], "rgb(235 247 247 / .18)");
    for (const [u, v] of [[u0, v0], [u1, v0], [u1, v1]]) line([[u, v, z0], [u, v, top]], "#35585a", 1.3);
    line([[u0, v0, top], [u1, v0, top], [u1, v1, top], [u0, v1, top], [u0, v0, top]], "#35585a", 1.3);
    ctx.globalAlpha = 1;
  }
  tree(grove[1]);
  block(W - 0.5, 0, W, D, 0, 4.5, wall);
  block(0, 0, split, 0.5, 0, 4.5, wall);
  tree(grove[2]);
  // Someone at the gate, five and a half feet tall
  const pu = split + 2, pv = -3;
  line([[pu, pv, 0], [pu, pv, 4]], "#10302f", Math.max(2.4, k * 1.1));
  const [px, py] = P(pu, pv, 5);
  ctx.beginPath();
  ctx.arc(px, py, Math.max(1.8, k * 0.55), 0, 7);
  ctx.fillStyle = "#10302f";
  ctx.fill();

  /* Measurements and north */
  const size = clamp(w / 52, 13, 18);
  const write = (text, [x, y], align, style, f = `550 ${size}px ${font}`) => {
    ctx.font = f;
    ctx.textAlign = align;
    ctx.textBaseline = "middle";
    ctx.fillStyle = style;
    ctx.fillText(text, x, y);
  };
  line([[0, -ROAD - 5, deep], [W, -ROAD - 5, deep]], "#17302f", 1.2);
  for (const u of [0, W]) line([[u, -ROAD - 7, deep], [u, -ROAD - 3, deep]], "#17302f", 1.2);
  line([[W + E + 5, 0, deep], [W + E + 5, D, deep]], "#17302f", 1.2);
  for (const v of [0, D]) line([[W + E + 3, v, deep], [W + E + 7, v, deep]], "#17302f", 1.2);
  const a = P(W / 2, -ROAD - 5, deep);
  const b = P(W + E + 5, D / 2, deep);
  write(`${Math.round(W)} ft`, [a[0] - 6, a[1] + size], "right", "#17302f");
  write(`${Math.round(D)} ft`, [b[0] + 8, b[1] + size * 0.9], "left", "#17302f");

  const [nu, nv] = toPlot(0, facing * RAD);
  const len = 8;
  const o = [-E - 13, -ROAD + 12];
  face([[o[0] + nu * len, o[1] + nv * len], [o[0] - nv * 3 - nu * 4, o[1] + nu * 3 - nv * 4], [o[0] - nu * 1.5, o[1] - nv * 1.5], [o[0] + nv * 3 - nu * 4, o[1] - nu * 3 - nv * 4]], "#a3444c");
  write("N", P(o[0] + nu * 13, o[1] + nv * 13), "center", "#a3444c", `400 ${size * 1.25}px ${display}`);

  if (!sunBehind) clear(drawSun);
}

const pipe = (W, D) => {
  const { a0, b0 } = house(W, D);
  const u = a0 + 1.6;
  return [[u, b0, F2], [u, b0, 9.4], [6, 4, 9.4], [6, 4, 7]];
};

// The same drops every time, scattered evenly over the model.
const drops = Array.from({ length: 460 }, (_, i) => [(i * 0.7548777) % 1, (i * 0.5698403) % 1, (i * 0.6180340) % 1, 0.85 + ((i * 0.3247) % 1) * 0.3]);
const SKY = 58;

// Moving water, drawn over the finished model on every frame.
export function drawRain(ctx, w, h, { W, D, rain, mm, fill, t }) {
  const { P, k } = project(w, h, W, D);
  const { a0, a1, b0, b1, up0 } = house(W, D);
  const strong = clamp(mm / 120);
  const flow = (pts, width, style, speed) => {
    ctx.beginPath();
    pts.forEach((p, i) => { const [x, y] = P(...p); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
    ctx.strokeStyle = style;
    ctx.lineWidth = width;
    ctx.setLineDash([k * 2.6, k * 1.5]);
    ctx.lineDashOffset = -t * speed * k;
    ctx.stroke();
    ctx.setLineDash([]);
  };
  ctx.save();
  ctx.globalAlpha = rain;
  ctx.lineCap = "round";
  // Along the kerb, and down the pipe into the tank
  flow([[-E, -5.8, 0], [W + E, -5.8, 0]], k * mix(0.5, 1.7, strong), "rgb(214 236 240 / .8)", mix(7, 20, strong));
  flow(pipe(W, D), Math.max(1.2, k * 0.36), "#a9dcea", 16);
  if (fill > 0.99) flow([[7, -0.1, 0.6], [7, -5.8, 0]], k * 0.9, "#a9dcea", 14);

  const count = Math.round(mix(110, drops.length, strong) * clamp(w / 700, 0.6, 1));
  const falling = new Path2D();
  const rings = new Path2D();
  for (let i = 0; i < count; i++) {
    const [p, q, start, pace] = drops[i];
    const u = p * (W + E * 2) - E;
    const v = q * (D + E + ROAD) - ROAD;
    const over = u > a0 && u < a1 && v < b1;
    const ground = over && v > up0 - 3 ? F3 + 1 : over && v > b0 ? F2 : 0;
    const z = SKY - ((start + t * 1.25 * pace) % 1) * (SKY + 12);
    if (z > ground) {
      const [x, y] = P(u, v, z);
      const long = k * 5;
      falling.moveTo(x, y);
      falling.lineTo(x - long * 0.1, y - long);
    } else if (ground - z < 9 && (ground || v < b0 - 1 || u > W + 1)) {
      // Splashes behind the house are out of sight.
      const [x, y] = P(u, v, ground);
      const r = k * (0.3 + (ground - z) * 0.17);
      rings.moveTo(x + r, y);
      rings.ellipse(x, y, r, r * sinT, 0, 0, 7);
    }
  }
  ctx.lineWidth = Math.max(1, k * 0.24);
  ctx.strokeStyle = "rgb(58 98 112 / .5)";
  ctx.stroke(falling);
  ctx.strokeStyle = "rgb(236 248 250 / .6)";
  ctx.stroke(rings);
  ctx.restore();
}

// [u, v, height of the crown, radius]
function trees(W, D) {
  return [
    [4, D - 3, 15, 5.2],
    [W + 7, D * 0.72, 12, 4.4],
    [-7, D * 0.3, 11, 4],
  ];
}
