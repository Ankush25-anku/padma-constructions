"use client";

import { useEffect, useRef, useState } from "react";
import { calm } from "./petal";
import { whileVisible } from "@/lib/motion";
import { drawPlot, litSides, seasons, sunAt } from "@/lib/plot-model";

const sizes = [[30, 40], [30, 50], [40, 60], [50, 80]];
const facings = [["North", 0], ["East", 90], ["South", 180], ["West", 270]];
const START = 7;
const END = 17.5;

const clock = (h) => {
  const m = Math.round(h * 60);
  const hour = Math.floor(m / 60);
  return `${((hour + 11) % 12) + 1}:${String(m % 60).padStart(2, "0")} ${hour < 12 ? "am" : "pm"}`;
};
const number = (n, digits = 0) => n.toLocaleString("en-IN", { maximumFractionDigits: digits });
const and = (list) => (list.length > 1 ? `${list.slice(0, -1).join(", ")} and ${list[list.length - 1]}` : list[0]);

// Buyers can set a plot's size and facing, then move the sun over it.
export default function PlotStudio({ heading = "Try a plot for size", project }) {
  const [plot, setPlot] = useState({ W: 30, D: 40, facing: 90, hour: 9, season: 0 });
  const set = (change) => { touched.current = true; setPlot((p) => ({ ...p, ...change })); };
  const touched = useRef(false);
  const target = useRef(plot);
  const canvas = useRef(null);
  target.current = plot;

  useEffect(() => {
    const el = canvas.current;
    const ctx = el.getContext("2d");
    const style = getComputedStyle(el);
    const font = style.fontFamily;
    const display = getComputedStyle(el.closest("section").querySelector("h2")).fontFamily;
    const now = { ...target.current, decl: seasons[0].decl, noon: seasons[0].noon };
    const still = calm();
    let w = 0, h = 0, last = 0, dirty = true;
    if (!still) now.hour = START;

    const measure = new ResizeObserver(([entry]) => {
      w = entry.contentRect.width;
      h = entry.contentRect.height;
      const ratio = Math.min(window.devicePixelRatio || 1, w < 700 ? 2 : 1.75);
      el.width = Math.round(w * ratio);
      el.height = Math.round(h * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      dirty = true;
    });
    measure.observe(el);
    document.fonts?.ready.then(() => { dirty = true; });

    const stop = whileVisible(el, (t) => {
      const step = still || !last ? 1 : 1 - Math.exp(-Math.min(t - last, 0.1) * (touched.current ? 9 : 1.6));
      const first = !last;
      last = t;
      if (!w) return;
      const goal = target.current;
      const s = seasons[goal.season];
      let turn = ((goal.facing - now.facing + 540) % 360) - 180;
      const change = { W: goal.W - now.W, D: goal.D - now.D, hour: goal.hour - now.hour, facing: turn, decl: s.decl - now.decl, noon: s.noon - now.noon };
      const moving = Object.values(change).some((c) => Math.abs(c) > 0.004);
      if (!moving && !dirty) return;
      const share = first && !still ? 0 : step;
      for (const key in change) now[key] += Math.abs(change[key]) < 0.004 ? change[key] : change[key] * share;
      dirty = false;
      ctx.clearRect(0, 0, w, h);
      drawPlot(ctx, w, h, { ...now, season: now, font, display });
    });
    return () => { stop(); measure.disconnect(); };
  }, []);

  const area = plot.W * plot.D;
  const season = seasons[plot.season];
  const lit = litSides(plot.hour, season, plot.facing);
  const high = sunAt(plot.hour, season).alt > 1.22;
  const story = high || !lit.length
    ? `At ${clock(plot.hour)} in ${season.label} the sun is almost overhead. Shadows are short, and the roof takes most of the heat.`
    : `At ${clock(plot.hour)} in ${season.label} the sun reaches the ${and(lit)} of the house, seen from the road.`;
  const facing = facings.find(([, a]) => a === plot.facing)[0].toLowerCase();

  return (
    <section className="studio">
      <div className="studio-grid wrap">
        <div className="studio-head">
          <h2 data-hinge="words">{heading}</h2>
          <p>Choose a size, turn it to face the road, and move the sun. The person at the gate is five and a half feet tall, and the car is 14 feet long.</p>
        </div>

        <div className="studio-stage">
          <canvas ref={canvas} role="img" aria-label={`Scale model of a ${plot.W} by ${plot.D} foot plot facing ${facing}, with a two-storey house. ${story}`} />
        </div>

        <div className="studio-controls">
          <fieldset className="studio-pick">
            <legend>Plot size</legend>
            {sizes.map(([W, D]) => (
              <button key={W + "x" + D} type="button" aria-pressed={plot.W === W && plot.D === D} onClick={() => set({ W, D })}>{W} × {D}</button>
            ))}
          </fieldset>
          <label className="studio-range"><span>Width along the road <b>{plot.W} ft</b></span>
            <input type="range" min="25" max="70" value={plot.W} onChange={(e) => set({ W: +e.target.value })} style={{ "--at": (plot.W - 25) / 45 }} />
          </label>
          <label className="studio-range"><span>Depth <b>{plot.D} ft</b></span>
            <input type="range" min="35" max="100" value={plot.D} onChange={(e) => set({ D: +e.target.value })} style={{ "--at": (plot.D - 35) / 65 }} />
          </label>
          <fieldset className="studio-pick">
            <legend>Front faces</legend>
            {facings.map(([name, a]) => (
              <button key={name} type="button" aria-pressed={plot.facing === a} onClick={() => set({ facing: a })}>{name}</button>
            ))}
          </fieldset>
          <dl className="studio-area">
            <div><dt>Square feet</dt><dd>{number(area)}</dd></div>
            <div><dt>Square yards</dt><dd>{number(area / 9)}</dd></div>
            <div><dt>Square metres</dt><dd>{number(area * 0.09290304, 1)}</dd></div>
            <div><dt>Guntas</dt><dd>{number(area / 1089, 2)}</dd></div>
          </dl>
        </div>

        <div className="studio-sun">
          <label className="studio-range"><span>Time of day <b>{clock(plot.hour)}</b></span>
            <input type="range" min={START} max={END} step="0.25" value={plot.hour} aria-valuetext={clock(plot.hour)} onChange={(e) => set({ hour: +e.target.value })} style={{ "--at": (plot.hour - START) / (END - START) }} />
          </label>
          <fieldset className="studio-pick">
            <legend>Month</legend>
            {seasons.map((s, i) => (
              <button key={s.id} type="button" aria-pressed={plot.season === i} onClick={() => set({ season: i })}>{s.label}</button>
            ))}
          </fieldset>
          <p className="studio-story">{story}</p>
          <p className="studio-note">{project ? `These sizes are examples. Ask us which plots are available at ${project}. ` : ""}The house is a sketch to show scale. What you can build depends on the approved plan and local rules. Sun positions are calculated for Bengaluru.</p>
        </div>
      </div>
    </section>
  );
}
