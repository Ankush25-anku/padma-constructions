"use client";

import { useState } from "react";
import { PetalLink } from "./petal-transition";
import { office, projects, statusLabel } from "@/data/site";

// Kilometres east and north of the office, then onto the drawing.
const KM = 20;
const away = ([lon, lat]) => [(lon - office.at[0]) * 108.4, (lat - office.at[1]) * 110.6];
const O = [190, 385];
const spot = (at) => { const [e, n] = away(at); return [O[0] + e * KM, O[1] - n * KM]; };
const distance = (at) => Math.max(1, Math.round(Math.hypot(...away(at))));

// The list of projects beside a map of where they are. Pointing at either
// one lights up the other.
export default function ProjectMap() {
  const [active, setActive] = useState(projects[0].slug);
  const now = projects.find((p) => p.slug === active);
  const [x, y] = spot(now.at);

  return (
    <div className="atlas">
      <div className="atlas-map">
        <svg viewBox="0 0 660 540" aria-hidden="true">
          <defs>
            <radialGradient id="atlas-fade"><stop offset=".62" stopColor="#fff" /><stop offset="1" stopColor="#000" /></radialGradient>
            <mask id="atlas-edge"><rect width="660" height="540" fill="url(#atlas-fade)" /></mask>
          </defs>
          <g mask="url(#atlas-edge)">
            {[5, 10, 20].map((r) => <circle key={r} className="atlas-ring" cx={O[0]} cy={O[1]} r={r * KM} />)}
          </g>
          {[5, 10, 20].map((r) => <text key={r} className="atlas-km" x={O[0] + r * KM * 0.82} y={O[1] + r * KM * (r === 5 ? 0.66 : -0.6)}>{r} km</text>)}
          <path key={active} className="atlas-thread" d={`M${O[0]} ${O[1]}Q${(O[0] + x) / 2 + (O[1] - y) * 0.18} ${(O[1] + y) / 2 - Math.abs(x - O[0]) * 0.18 - 18} ${x} ${y}`} pathLength="1" />
          <path className="atlas-office" d={`M${O[0]} ${O[1] - 13}q11 13 0 26q-11 -13 0 -26z`} />
          <text className="atlas-office-name" x={O[0] - 18} y={O[1] - 10} textAnchor="end">Our office</text>
          {projects.map((p) => {
            const [px, py] = spot(p.at);
            const left = p.label === "left";
            return (
              <g key={p.slug} className="atlas-pin" data-on={p.slug === active || undefined} data-status={p.status} onPointerEnter={() => setActive(p.slug)} onClick={() => setActive(p.slug)}>
                <circle className="atlas-hit" cx={px} cy={py} r="30" />
                <circle className="atlas-halo" cx={px} cy={py} r="19" />
                <circle className="atlas-dot" cx={px} cy={py} r="8" />
                <text x={px + (left ? -26 : 26)} y={py + 6} textAnchor={left ? "end" : "start"}>{p.name}</text>
              </g>
            );
          })}
        </svg>
        <p aria-live="polite"><b>{now.name}</b> is about {distance(now.at)} km from our Whitefield office in a straight line. Pins mark the area, not the exact site.</p>
      </div>
      <ul>
        {projects.map((p) => (
          <li key={p.slug} data-on={p.slug === active || undefined} onPointerEnter={() => setActive(p.slug)} onFocus={() => setActive(p.slug)}>
            <PetalLink href={`/projects/${p.slug}`} image={p.cover}>
              <b>{p.name}</b>
              <span>{p.place}</span>
              <span>{p.type}, {statusLabel(p.status).toLowerCase()}</span>
            </PetalLink>
          </li>
        ))}
      </ul>
    </div>
  );
}
