// One petal, used for every opening on the site.
// Returns a CSS polygon centred on (cx, cy); `s` is half its height in px.
const SIDE = 28;
const WIDTH = 0.58;

export function petal(cx, cy, s) {
  const pts = [];
  for (let i = 0; i <= SIDE; i++) {
    const t = i / SIDE;
    pts.push([cx + s * WIDTH * Math.sin(Math.PI * t), cy - s + 2 * s * t]);
  }
  for (let i = SIDE - 1; i > 0; i--) {
    const t = i / SIDE;
    pts.push([cx - s * WIDTH * Math.sin(Math.PI * t), cy - s + 2 * s * t]);
  }
  return `polygon(${pts.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(",")})`;
}

// Smallest petal that covers a w by h box from (cx, cy).
export function coverSize(cx, cy, w, h) {
  const dx = Math.max(cx, w - cx);
  const dy = Math.max(cy, h - cy);
  let s = Math.max(dx, dy);
  while (s * WIDTH * Math.cos((Math.PI * dy) / (2 * s)) < dx * 1.03) s *= 1.06;
  return s;
}

export const calm = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function openPetal(el, cx, cy, duration = 1100) {
  const { offsetWidth: w, offsetHeight: h } = el;
  if (calm()) return el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200 });
  return el.animate(
    [{ clipPath: petal(cx, cy, 1) }, { clipPath: petal(cx, cy, coverSize(cx, cy, w, h)) }],
    { duration, easing: "cubic-bezier(.7,0,.2,1)" }
  );
}
