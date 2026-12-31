// One piece of land on its way to becoming a layout, drawn on a 2D canvas.
// It is an illustration, not one of our projects. u runs along the front,
// v away from it, z is up. cl clamps to 0..1, sm eases between two stages.
import { clamp, mix } from "./motion";
const cl = clamp, sm = (p, a, b) => {
  const t = cl((p - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)), tint = (a, b, t) => {
  const x = hex(a), y = hex(b);
  return `rgb(${x.map((v, i) => Math.round(mix(v, y[i], t))).join(" ")})`;
};
const W = 124, D = 88, A = 37 * Math.PI / 180, T = 35 * Math.PI / 180, ca = Math.cos(A), sa = Math.sin(A), ct = Math.cos(T), st = Math.sin(T);
const seed = (i) => {
  const x = Math.sin(i * 127.1) * 43758.5453;
  return x - Math.floor(x);
};
const scrub = Array.from({ length: 150 }, (_, i) => [seed(i) * W, seed(i + 500) * D, 0.5 + seed(i + 900) * 1.3]);
const old = [[14, 74, 6.2], [108, 70, 6.8], [96, 14, 5.6], [24, 26, 5]];
const rocks = [[40, 60, 3.4], [44, 63, 2.2], [84, 30, 3], [72, 72, 2.6]];
const lots = [];
for (const u0 of [4, 72]) for (const v0 of [4, 52]) for (let i = 0; i < 4; i++) lots.push([u0 + i * 12, v0, u0 + i * 12 + 12, v0 + 32]);
// Draws the land at stage `p`, from 0 (bare soil) to 4 (finished layout).
// `t` is the time in seconds, for the things that keep moving.
export function drawLand(c, w, h, p, t, font) {
  const k = Math.min(w * 0.93 / (W * ca + D * sa), h * 0.8 / ((W * sa + D * ca) * st + 34)), x0 = (W * ca + D * sa) / 2, y0 = (W * sa - D * ca) * st / 2;
  const P = (u, v, z = 0) => [w / 2 + (u * ca + v * sa - x0) * k, h * 0.555 + ((u * sa - v * ca) * st - y0 - z * ct) * k];
  const path = (q2, close) => {
    c.beginPath();
    q2.forEach((a, i) => {
      const [x, y] = P(...a);
      i ? c.lineTo(x, y) : c.moveTo(x, y);
    });
    if (close) c.closePath();
  };
  const face = (q2, s) => {
    path(q2, 1);
    c.fillStyle = s;
    c.fill();
  }, line = (q2, s, l = 1, dash = [], off = 0) => {
    path(q2);
    c.strokeStyle = s;
    c.lineWidth = l;
    c.setLineDash(dash);
    c.lineDashOffset = off;
    c.stroke();
    c.setLineDash([]);
  };
  const flat = (a, b, e, d, z, s) => face([[a, b, z], [e, b, z], [e, d, z], [a, d, z]], s);
  const block = (a, b, e, d, z, y, s1, s2, s3) => {
    flat(a, b, e, d, y, s1);
    face([[e, b, z], [e, d, z], [e, d, y], [e, b, y]], s2);
    face([[a, b, z], [e, b, z], [e, b, y], [a, b, y]], s3);
  };
  const part = (q2, f) => {
    const L = [];
    let tot = 0;
    for (let i = 1; i < q2.length; i++) tot += Math.hypot(q2[i][0] - q2[i - 1][0], q2[i][1] - q2[i - 1][1]);
    let left = tot * f;
    L.push(q2[0]);
    for (let i = 1; i < q2.length && left > 0; i++) {
      const a = q2[i - 1], b = q2[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), s = Math.min(left / l, 1);
      L.push(a.map((n, j) => mix(n, b[j], s)));
      left -= l;
    }
    return L;
  };
  const ball = (u, v, z, r, a = "#86b487", b = "#2c6455") => {
    const [x, y] = P(u, v, z), q2 = r * k;
    const g = c.createRadialGradient(x - q2 * 0.35, y - q2 * 0.4, q2 * 0.1, x, y, q2);
    g.addColorStop(0, a);
    g.addColorStop(1, b);
    c.beginPath();
    c.arc(x, y, q2, 0, 7);
    c.fillStyle = g;
    c.fill();
  };
  const oval = (u, v, r, z, s) => {
    const [x, y] = P(u, v, z);
    c.beginPath();
    c.ellipse(x, y, r * k, r * k * st, 0, 0, 7);
    c.fillStyle = s;
    c.fill();
  };
  const bound = sm(p, 0.3, 0.95), plan = sm(p, 1.15, 1.95), up = sm(p, 2.15, 2.75) * (1 - sm(p, 3.2, 3.6)), pipes = sm(p, 2.4, 2.95), done = sm(p, 3.45, 4), study = 1 - sm(p, 0.35, 0.8);
  c.clearRect(0, 0, w, h);
  const [sx, sy] = P(W / 2, D / 2, -20);
  c.beginPath();
  c.ellipse(sx, sy + k * 12, k * 86, k * 36, 0, 0, 7);
  c.fillStyle = "rgb(16 48 47/.13)";
  c.fill();
  [[-22, -14, "#5b5148", "#73675b"], [-14, -7, "#8e4a2f", "#a9593a"], [-7, -2.5, "#a8603c", "#c1714a"]].forEach(([a, b, r, f]) => {
    face([[W, 0, a], [W, D, a], [W, D, b], [W, 0, b]], r);
    face([[0, 0, a], [W, 0, a], [W, 0, b], [0, 0, b]], f);
  });
  for (let i = 0; i < 26; i++) {
    const u = seed(i + 40) * W, z = -15 - seed(i + 70) * 6, [x, y] = P(u, 0, z);
    c.beginPath();
    c.ellipse(x, y, k * (0.8 + seed(i) * 1.5), k * 0.8, 0.4, 0, 7);
    c.fillStyle = "#93867a";
    c.fill();
  }
  flat(0, 0, W, D, -2.5, "#9c5637");
  if (up > 0.01 || pipes > 0 && p < 3.6) {
    const trench = [[[62, -0, 0], [62, D, 0]], [[0, 44, 0], [W, 44, 0]]];
    trench.forEach((q2) => line(q2.map((a) => [a[0], a[1], -2.4]), "#6d3823", k * 9));
    const run = (q2, s, l, sp) => {
      const z = q2.map((a) => [a[0], a[1], -1.6]), f = part(z, pipes);
      line(f, "rgb(30 20 15/.35)", l * 1.7);
      line(f, s, l);
      if (pipes > 0.98) line(f, "rgb(255 255 255/.75)", l * 0.35, [k * 2, k * 4], -t * sp * k);
    };
    [[59.5, "#c9d3d0", 1.9, 9], [63, "#5fb3cc", 1.1, 14], [65.4, "#ffd27a", 0.8, 18]].forEach(([u, s, l, sp], i) => {
      run([[u, D - 2], [u, 2]], s, k * l, sp);
      const v = 41.5 + i * 2.6;
      run([[W - 2, v], [66, v]], s, k * l, sp);
      run([[2, v], [58, v]], s, k * l, sp);
    });
    lots.forEach(([a, b, e]) => {
      const m = (a + e) / 2;
      run([[m, b < 40 ? 30 : 58], [m, b < 40 ? 41.5 : 46.5]], "#c9d3d0", k * 0.8, 7);
    });
  }
  const Z = up * 31;
  c.globalAlpha = mix(1, 0.42, up);
  const grass = tint("#b98a5c", "#a9c69f", Math.max(bound * 0.35, plan * 0.75, done));
  if (up > 0.02) for (const [u, v] of [[0, 0], [W, 0], [W, D]]) line([[u, v, -2.5], [u, v, Z - 2.5]], "rgb(23 48 47/.5)", 1, [3, 5]);
  block(0, 0, W, D, Z - 2.5, Z, grass, tint("#94633d", "#6f9a72", done), tint("#a97248", "#83ad84", done));
  const q = (a, z = 0) => a.map((x) => [x[0], x[1], Z + z]);
  c.globalAlpha *= 1 - plan * 0.85;
  scrub.forEach(([u, v, r]) => oval(u, v, r, Z, "#8c8a4e"));
  c.globalAlpha = mix(1, 0.42, up);
  if (plan > 0) {
    const road = tint(grass.startsWith("rgb") ? "#cdb48f" : "#cdb48f", "#66757a", done);
    c.save();
    c.globalAlpha *= plan;
    flat(56, 0, 68, D, Z, done > 0 ? tint("#cdb48f", "#dfe0d6", done) : "#cdb48f");
    flat(0, 38, W, 50, Z, done > 0 ? tint("#cdb48f", "#dfe0d6", done) : "#cdb48f");
    flat(57.5, 0, 66.5, D, Z, road);
    flat(0, 39.5, W, 48.5, Z, road);
    c.restore();
    if (done > 0.3) {
      c.globalAlpha *= done;
      line(q([[62, 1], [62, 38]]), "#fff", k * 0.4, [k * 3, k * 3]);
      line(q([[62, 50], [62, D - 1]]), "#fff", k * 0.4, [k * 3, k * 3]);
      line(q([[2, 44], [56, 44]]), "#fff", k * 0.4, [k * 3, k * 3]);
      line(q([[68, 44], [W - 2, 44]]), "#fff", k * 0.4, [k * 3, k * 3]);
      c.globalAlpha = mix(1, 0.42, up);
    }
    lots.forEach(([a, b, e, d], i) => {
      const f = cl(plan * 2.2 - i * 0.075);
      if (f <= 0) return;
      if (done > 0) {
        c.globalAlpha *= done;
        flat(a + 0.6, b + 0.6, e - 0.6, d - 0.6, Z, i % 2 ? "#9fc096" : "#b3cda8");
        c.globalAlpha = mix(1, 0.42, up);
      }
      line(part(q([[a, b], [e, b], [e, d], [a, d], [a, b]]), f), "#fffdf4", Math.max(1.2, k * 0.42));
      if (f > 0.9 && done < 0.6) {
        const [x, y] = P((a + e) / 2, (b + d) / 2, Z);
        c.font = `400 ${Math.max(11, k * 5)}px ${font}`;
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.fillStyle = "rgb(23 48 47/" + 0.85 * (1 - done) + ")";
        c.fillText(i + 1, x, y);
      }
    });
  }
  c.globalAlpha = 1;
  const ring = [[1, D - 1], [1, 1], [W - 1, 1], [W - 1, D - 1], [1, D - 1]];
  if (done > 0) {
    const y = Z + 3.6 * done;
    for (const [a, b, e, d] of [[0, D - 1, W, D], [0, 0, 1, D]]) block(a, b, e, d, Z, y, "#fbfaf4", "#d9d8cc", "#e9e6da");
  } else if (bound > 0) line(part(q(ring, 0.1), bound), "#ffd27a", Math.max(2, k * 0.8));
  const things = [];
  old.forEach(([u, v, r]) => things.push([u, v, () => {
    oval(u + 3, v + 2, r * 0.95, Z, "rgb(16 48 47/.2)");
    line([[u, v, Z], [u, v, Z + r * 1.9]], "#6d5a45", Math.max(2, k * 0.9));
    ball(u, v, Z + r * 2.3, r);
  }]));
  if (done < 1) rocks.forEach(([u, v, r]) => things.push([u, v, () => {
    c.globalAlpha = 1 - sm(p, 3.4, 3.8);
    const [x, y] = P(u, v, Z + r * 0.35);
    c.beginPath();
    c.ellipse(x, y, r * k, r * k * 0.68, -0.15, 0, 7);
    c.fillStyle = "#8f9a96";
    c.fill();
    c.beginPath();
    c.ellipse(x - r * k * 0.2, y - r * k * 0.22, r * k * 0.62, r * k * 0.36, -0.2, 0, 7);
    c.fillStyle = "#b4bdb8";
    c.fill();
    c.globalAlpha = 1;
  }]));
  if (bound > 0 && done < 1) ring.slice(0, 4).forEach(([u, v], i) => {
    const f = sm(bound, i * 0.22, i * 0.22 + 0.25) * (1 - done);
    if (f > 0) things.push([u, v, () => {
      line([[u, v, Z], [u, v, Z + 11 * f]], "#17302f", Math.max(1.5, k * 0.6));
      face([[u, v, Z + 11 * f], [u + 6 * f, v, Z + 9 * f], [u, v, Z + 7 * f]], "#a3444c");
    }]);
  });
  if (done > 0) {
    for (let i = 0; i < 7; i++) {
      const v = 5 + i * 13;
      if (v > 36 && v < 52) continue;
      for (const u of [55, 69]) {
        const f2 = sm(done, i * 0.07, i * 0.07 + 0.45);
        things.push([u, v, () => {
          line([[u, v, Z], [u, v, Z + 5 * f2]], "#6d5a45", Math.max(1.4, k * 0.5));
          ball(u, v, Z + 6.8 * f2, 2.7 * f2 + 0.01, "#a7cc93", "#3b7a5f");
        }]);
      }
    }
    for (const u of [12, 34, 90, 112]) {
      const f2 = sm(done, 0.4, 0.9);
      things.push([u, 37.4, () => {
        line([[u, 37.4, Z], [u, 37.4, Z + 13 * f2], [u, 41, Z + 13 * f2]], "#35585a", Math.max(1.3, k * 0.4));
        if (f2 > 0.9) {
          const [x, y] = P(u, 41, Z + 13), g = c.createRadialGradient(x, y, 0, x, y, k * 7);
          g.addColorStop(0, "rgb(255 226 150/.95)");
          g.addColorStop(1, "rgb(255 210 122/0)");
          c.fillStyle = g;
          c.fillRect(x - k * 7, y - k * 7, k * 14, k * 14);
        }
      }]);
    }
    const f = sm(done, 0.35, 1), a = 97.5, b = 11, e = 106.5, d = 31;
    things.push([a, b + 4, () => {
      const wh = "#fbfaf4", r = "#d5d4c9", fr = "#ebe9df";
      if (f <= 0) return;
      block(a, b, e, d, Z, Z + 8 * f, wh, r, fr);
      block(a, b + 5, e, d, Z + 8 * f, Z + 15 * f, wh, r, fr);
      block(a - 1, b + 3, e + 1, d + 1, Z + 15 * f, Z + 16 * f, "#fff", "#c9c8bd", "#dcdacf");
      if (f > 0.8) {
        const gl = "#ffd894", win = (u0, u1, v, z0, z1) => face([[u0, v, Z + z0], [u1, v, Z + z0], [u1, v, Z + z1], [u0, v, Z + z1]], gl), ws = (v0, v1, z0, z1) => face([[e, v0, Z + z0], [e, v1, Z + z0], [e, v1, Z + z1], [e, v0, Z + z1]], gl);
        win(a + 1, a + 5.5, b, 1.5, 6.5);
        win(a + 1.2, e - 1.2, b + 5, 9.5, 13.5);
        ws(b + 3, b + 8, 2, 6);
        ws(b + 12, b + 17, 2, 6);
        ws(b + 8, b + 13, 9.5, 13.5);
      }
    }]);
  }
  if (study > 0) things.push([W * 0.52, D * 0.42, () => {
    const u = W * 0.52, v = D * 0.42, drop = (Math.sin(t * 2) * 0.5 + 0.5) * 3;
    c.globalAlpha = study;
    for (let i = 0; i < 3; i++) {
      const r = (t * 0.35 + i / 3) % 1, [x, y] = P(u, v, Z);
      c.beginPath();
      c.ellipse(x, y, r * 24 * k, r * 24 * k * st, 0, 0, 7);
      c.strokeStyle = `rgb(163 68 76/${1 - r})`;
      c.lineWidth = 2;
      c.stroke();
    }
    for (const [a, b] of [[-6, -5], [7, -4], [0, 8]]) line([[u + a, v + b, Z], [u, v, Z + 22]], "#17302f", Math.max(2, k * 0.7));
    line([[u, v, Z], [u, v, Z + 26 - drop]], "#a3444c", Math.max(3, k * 1.3));
    c.globalAlpha = 1;
  }]);
  things.sort((m, n) => m[0] * sa - m[1] * ca - (n[0] * sa - n[1] * ca)).forEach((m) => m[2]());
  if (done > 0) {
    const y = Z + 3.6 * done;
    block(W - 1, 0, W, D, Z, y, "#fbfaf4", "#d9d8cc", "#e9e6da");
    block(0, 0, 55, 1, Z, y, "#fbfaf4", "#d9d8cc", "#e9e6da");
    block(69, 0, W, 1, Z, y, "#fbfaf4", "#d9d8cc", "#e9e6da");
    for (const u of [54, 68.5]) block(u, -0.5, u + 2, 1.5, Z, Z + 9 * done, "#fff", "#cfcec2", "#f4f2e8");
  }
  const sheet = sm(p, 0.45, 1) * (1 - sm(p, 1.35, 1.8));
  if (sheet > 0) {
    const z = mix(12, 34, sheet);
    c.globalAlpha = sheet * 0.55;
    for (const [u, v] of ring.slice(0, 4)) line([[u, v, Z], [mix(W / 2, u, 0.55), mix(D / 2, v, 0.55), z]], "#a3444c", 1.2, [3, 5]);
    c.globalAlpha = sheet;
    const m = (u, v) => [mix(W / 2, u, 0.55), mix(D / 2, v, 0.55), z];
    face([m(0, 0), m(W, 0), m(W, D), m(0, D)], "#fdfdf8");
    line([m(12, 12), m(W - 12, 12), m(W - 12, D - 26), m(12, D - 26), m(12, 12)], "#17302f", 1.5);
    for (const v of [D - 10, D - 17]) line([m(12, v), m(v > 75 ? 80 : 64, v)], "#8fa89f", Math.max(1.5, k * 0.8));
    const [x, y] = P(...m(W - 26, 22));
    c.save();
    c.translate(x, y);
    c.scale(1, 0.62);
    c.rotate(-0.3);
    const s = sm(p, 0.8, 1), r = k * 7 * (2 - s);
    c.globalAlpha = sheet * s;
    c.beginPath();
    c.arc(0, 0, r, 0, 7);
    c.strokeStyle = "#a3444c";
    c.lineWidth = Math.max(2, k * 0.7);
    c.stroke();
    c.beginPath();
    c.moveTo(-r * 0.45, 0);
    c.lineTo(-r * 0.1, r * 0.35);
    c.lineTo(r * 0.5, -r * 0.4);
    c.stroke();
    c.restore();
    c.globalAlpha = 1;
  }
}
