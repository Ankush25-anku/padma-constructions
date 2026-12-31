"use client";

import { useEffect, useRef, useState } from "react";
import HingeTitle from "./hinge-title";
import { calm } from "./petal";
import { careers } from "@/data/site";
import { whileVisible } from "@/lib/motion";
import { drawTower, floorAt, FLOORS } from "@/lib/tower-model";

const teams = careers.teams.slice(0, FLOORS);

// The opening of the careers page. Choosing a team slides its floor out.
// Until someone does, the building shows them one after another.
export default function TeamTower({ onChoose, onOpen, hiring }) {
  const canvas = useRef(null);
  const [team, setTeam] = useState(0);
  const now = useRef(0);
  const touched = useRef(false);
  now.current = team;

  const pick = (i) => { touched.current = true; setTeam(i); };

  useEffect(() => {
    const el = canvas.current;
    const ctx = el.getContext("2d");
    const still = calm();
    const open = Array(FLOORS).fill(0);
    let w = 0, h = 0, last = 0, built = still ? 9 : 0, turn = 0;
    const measure = new ResizeObserver(([entry]) => {
      w = entry.contentRect.width;
      h = entry.contentRect.height;
      const ratio = Math.min(window.devicePixelRatio || 1, w < 600 ? 2 : 1.6);
      el.width = Math.round(w * ratio);
      el.height = Math.round(h * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    });
    measure.observe(el);
    const stop = whileVisible(el, (t) => {
      const dt = Math.min(t - last, 0.05);
      last = t;
      if (!w) return;
      built += dt;
      if (built > 2.6) turn += dt;
      if (!still && !touched.current && turn > 3.6) {
        turn = 0;
        setTeam((i) => (i + 1) % teams.length);
      }
      for (let i = 0; i < FLOORS; i++) {
        const goal = built > 2 && i === now.current ? 1 : 0;
        open[i] += (goal - open[i]) * (still ? 1 : 1 - Math.exp(-dt * 5));
      }
      drawTower(ctx, w, h, { open, built, t: still ? 0 : t });
    });
    return () => { stop(); measure.disconnect(); };
  }, []);

  const under = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    return floorAt(box.width, box.height, e.clientX - box.left, e.clientY - box.top);
  };

  return (
    <section className="tower">
      <canvas
        ref={canvas}
        role="img"
        aria-label="Illustration: a four-storey building under construction. Each floor is a team, and a crane is bringing the next floor."
        onClick={(e) => { const i = under(e); if (i >= 0) pick(i); }}
        onPointerMove={(e) => { e.currentTarget.style.cursor = under(e) >= 0 ? "pointer" : ""; }}
      />
      <div className="tower-copy">
        <HingeTitle>There is a floor here with your name on it</HingeTitle>
        <p>Every floor stands on somebody&rsquo;s work. Choose one to see who builds it.</p>
        <ol reversed>
          {teams.map(([name, text], i) => (
            <li key={name} className={i === team ? "is-now" : undefined}>
              <button type="button" aria-expanded={i === team} onClick={() => pick(i)}>{name}</button>
              <div inert={i !== team}><p>{text} <button type="button" className="tower-ask" onClick={() => onChoose(name)}>Join this team</button></p></div>
            </li>
          )).reverse()}
        </ol>
        <button type="button" className="button" onClick={onOpen}>{hiring ? "See who we are hiring" : "Send us your details"}</button>
      </div>
    </section>
  );
}
