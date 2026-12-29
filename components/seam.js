"use client";

import { useEffect, useRef } from "react";
import { calm } from "./petal";
import { clamp, isTall, whileVisible } from "@/lib/motion";

// The line where the two pictures meet. It starts as a vine and, half way
// down, turns into a circuit trace. Offsets are fractions of the width.
const TURN = 0.52;
const TRACE = [[0, TURN], [0, 0.585], [0.026, 0.61], [0.026, 0.69], [-0.014, 0.72], [-0.014, 0.815], [0.012, 0.84], [0.012, 1]];
const LEAVES = [0.05, 0.11, 0.18, 0.25, 0.32, 0.39, 0.455];

function line(t) {
  const points = [];
  for (let i = 0; i <= 30; i++) {
    const y = (i / 30) * TURN;
    const loose = 1 - y / TURN;
    points.push([(Math.sin(y * 13 + t * 0.7) * 0.016 + Math.sin(y * 27 - t * 0.5) * 0.007) * Math.min(1, loose * 3), y]);
  }
  return points.concat(TRACE.slice(1));
}

function draw(ink, w, h, x, points, t) {
  ink.clearRect(0, 0, w, h);
  const at = points.map(([dx, y]) => [(x + dx) * w, y * h]);
  const unit = clamp(w / 1200, 0.62, 1.3);
  const bright = ink.createLinearGradient(0, h * (TURN - 0.08), 0, h * (TURN + 0.08));
  bright.addColorStop(0, "#dff0d2");
  bright.addColorStop(1, "#ffd27a");
  ink.lineWidth = 2 * unit;
  ink.lineJoin = "round";
  ink.strokeStyle = bright;
  ink.beginPath();
  at.forEach(([px, py], i) => (i ? ink.lineTo(px, py) : ink.moveTo(px, py)));
  ink.stroke();

  // Leaves along the vine
  LEAVES.forEach((y, i) => {
    if (h < 420 && i % 2) return;
    const k = Math.round((y / TURN) * 30);
    const [px, py] = at[k];
    const side = i % 2 ? 1 : -1;
    const size = (15 + ((i * 7) % 11)) * unit;
    ink.save();
    ink.translate(px, py);
    ink.rotate(side * (0.75 + Math.sin(t * 0.9 + i) * 0.1) + Math.PI / 2 - side * Math.PI / 2);
    ink.fillStyle = i % 3 ? "#a9cf98" : "#dff0d2";
    ink.beginPath();
    ink.moveTo(0, 0);
    ink.quadraticCurveTo(size * 0.55, -size * 0.62, size * 1.7, 0);
    ink.quadraticCurveTo(size * 0.55, size * 0.5, 0, 0);
    ink.fill();
    ink.restore();
  });

  // Side traces and contacts along the circuit
  const trace = TRACE.map(([dx, y]) => [(x + dx) * w, y * h]);
  ink.fillStyle = "#ffd27a";
  ink.strokeStyle = "rgb(255 210 122 / .8)";
  ink.lineWidth = 1.4 * unit;
  [2, 3, 4, 5, 6].forEach((i) => {
    const [px, py] = trace[i];
    const side = i % 2 ? 1 : -1;
    const reach = (26 + i * 9) * unit;
    ink.beginPath();
    ink.moveTo(px, py);
    ink.lineTo(px + side * reach, py);
    ink.lineTo(px + side * (reach + 9 * unit), py + 9 * unit);
    ink.stroke();
    ink.beginPath();
    ink.arc(px + side * (reach + 9 * unit), py + 9 * unit, 3 * unit, 0, 7);
    ink.fill();
  });
  // A signal running down the trace
  for (let s = 0; s < 2; s++) {
    const y = TURN + ((t * 0.16 + s / 2) % 1) * (1 - TURN);
    const j = trace.findIndex(([, py]) => py / h >= y);
    if (j < 1) continue;
    const [a, b] = [trace[j - 1], trace[j]];
    const f = (y * h - a[1]) / (b[1] - a[1] || 1);
    ink.beginPath();
    ink.shadowColor = "#ffd27a";
    ink.shadowBlur = 14 * unit;
    ink.arc(a[0] + (b[0] - a[0]) * f, y * h, 3.6 * unit, 0, 7);
    ink.fill();
    ink.shadowBlur = 0;
  }
}

export default function Seam({ day, night, alt, start = 0.6, eager = false, children }) {
  const root = useRef(null);
  const view = useRef(null);
  const evening = useRef(null);
  const canvas = useRef(null);
  const slider = useRef(null);
  const goal = useRef(start);
  const held = useRef(false);
  const touched = useRef(0);

  useEffect(() => {
    const el = root.current;
    const paper = canvas.current;
    const ink = paper.getContext("2d");
    let w = 0;
    let h = 0;
    let before = 0;
    let at = calm() ? start : 1.12;
    const size = () => {
      const r = Math.min(window.devicePixelRatio || 1, 1.5);
      w = view.current?.clientWidth || w;
      h = view.current?.clientHeight || h;
      paper.width = Math.round(w * r);
      paper.height = Math.round(h * r);
      ink.setTransform(r, 0, 0, r, 0, 0);
      paint(0);
    };
    const paint = (t) => {
      // A last resize can arrive while the page is being left.
      if (!evening.current) return;
      const points = line(t);
      evening.current.style.clipPath = `polygon(${points.map(([dx, y]) => `${((at + dx) * 100).toFixed(2)}% ${(y * 100).toFixed(2)}%`).join(",")},101% 100%,101% 0%)`;
      el.style.setProperty("--at", at.toFixed(3));
      draw(ink, w, h, at, points, t);
    };
    const watch = new ResizeObserver(size);
    watch.observe(el);
    // Have both pictures ready before this part is scrolled into view.
    const near = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return;
      near.disconnect();
      for (const img of el.querySelectorAll("img")) {
        img.loading = "eager";
        await img.decode().catch(() => {});
      }
    }, { rootMargin: "200% 0px" });
    near.observe(el);
    size();
    const stop = whileVisible(el, (t) => {
      if (calm()) {
        if (Math.abs(goal.current - at) > 0.001) { at = goal.current; paint(0); }
        return;
      }
      // Left alone the line breathes; scrolling on lets the evening take over.
      const idle = held.current || performance.now() - touched.current < 2500 ? 0 : Math.sin(t * 0.45) * 0.035;
      const gone = clamp(-el.getBoundingClientRect().top / (el.clientHeight * 0.85));
      // On a tall screen half a building is all a still line would leave. So
      // the line crosses instead: the whole day, then the whole evening.
      const free = !held.current && performance.now() - touched.current > 2500;
      if (isTall() && free) {
        const beat = (t % 9) / 9;
        at += ((beat < 0.5 ? 1.08 : -0.08) - at) * (1 - Math.exp(-Math.min(t - before, 0.1) * 2.6));
        before = t;
        paint(t);
        return;
      }
      const wish = (goal.current + idle) * (1 - gone) - 0.1 * gone;
      // Paced by the clock, so slower screens see the same movement.
      at += (wish - at) * (1 - Math.exp(-Math.min(t - before, 0.1) * 4.2));
      before = t;
      paint(t);
    });
    return () => { stop(); near.disconnect(); watch.disconnect(); };
  }, [start]);

  const follow = (e) => {
    if (e.pointerType !== "mouse" && !held.current) return;
    if (e.target.closest("a, button")) return;
    const box = root.current.getBoundingClientRect();
    goal.current = clamp((e.clientX - box.left) / box.width, 0.04, 0.96);
    touched.current = performance.now();
    if (slider.current) slider.current.value = Math.round(goal.current * 100);
  };

  return (
    <div
      className="seam"
      ref={root}
      onPointerDown={(e) => { if (e.pointerType !== "mouse") { held.current = true; follow(e); } }}
      onPointerMove={follow}
      onPointerUp={() => { held.current = false; touched.current = performance.now(); }}
      onPointerCancel={() => { held.current = false; }}
      onPointerLeave={() => { held.current = false; goal.current = start; }}
    >
      <div className="seam-view" ref={view}>
      <Picture src={day} alt={alt} eager={eager} />
      <div className="seam-night" ref={evening}><Picture src={night} alt="" eager={eager} /></div>
      <i className="seam-shade" />
      <canvas ref={canvas} aria-hidden="true" />
      <label className="seam-slider">
        <span className="sr-only">Move between the forest at dawn and the hub at dusk</span>
        <input ref={slider} type="range" min="4" max="96" defaultValue={Math.round(start * 100)} onChange={(e) => { goal.current = e.target.value / 100; touched.current = performance.now(); }} />
      </label>
      </div>
      {children}
    </div>
  );
}

function Picture({ src, alt, eager }) {
  return (
    // Already sized and compressed, so it is served as it is.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`${src}.webp`} srcSet={`${src}-small.webp 1280w, ${src}.webp 2000w`} sizes="(max-aspect-ratio: 3/2) 90vh, 100vw" alt={alt} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : "auto"} decoding="async" draggable={false} />
  );
}
