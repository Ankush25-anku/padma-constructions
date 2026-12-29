"use client";

import { useRef, useState } from "react";
import { hubs } from "@/data/hubs";

// Approximate positions, placed from longitude and latitude.
const spot = ([lon, lat]) => [(lon - 77.35) * 706, (13.32 - lat) * 724];
const city = spot([77.59, 12.975]);

// Every hub is wired to the city the way a circuit is: straight, then 45 degrees.
function trace([x, y]) {
  const [cx, cy] = city;
  const dx = x - cx;
  const dy = y - cy;
  const cut = Math.min(Math.abs(dx), Math.abs(dy));
  const long = Math.abs(dx) > Math.abs(dy);
  const mid = long ? [x - Math.sign(dx) * cut, cy] : [cx, y - Math.sign(dy) * cut];
  return `M${cx} ${cy}L${mid[0]} ${mid[1]}L${x} ${y}`;
}

export default function HubMap({ near = "" }) {
  const first = Math.max(hubs.findIndex((h) => h.id === near), 0);
  const [active, setActive] = useState(first);
  const tabs = useRef([]);
  const hub = hubs[active];

  const onKey = (e) => {
    const move = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!move) return;
    e.preventDefault();
    const next = (active + move + hubs.length) % hubs.length;
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <div className="hubs">
      <svg className="hubs-map" viewBox="-20 0 640 510" aria-hidden="true">
        <path className="hubs-road" d="M134 22L254 51L318 181" />
        <path className="hubs-road" d="M318 181L415 236L500 252L615 262" />
        <text className="hubs-road-name" x="470" y="282">Expressway, open section</text>
        <text className="hubs-road-name" x="118" y="14">Satellite ring road, open section</text>
        {hubs.map((h, i) => <path key={h.id} className="hubs-wire" d={trace(spot(h.at))} data-on={i === active || undefined} />)}
        <path key={hub.id} className="hubs-pulse" d={trace(spot(hub.at))} pathLength="100" />
        <circle className="hubs-city" cx={city[0]} cy={city[1]} r="13" />
        <text className="hubs-city-name" x={city[0] - 20} y={city[1] + 6} textAnchor="end">Bengaluru</text>
        {hubs.map((h, i) => {
          const [x, y] = spot(h.at);
          return (
            <g key={h.id} className="hubs-node" data-on={i === active || undefined} onClick={() => setActive(i)}>
              <circle className="hubs-hit" cx={x} cy={y} r="36" />
              <circle className="hubs-halo" cx={x} cy={y} r="20" />
              <rect x={x - 8} y={y - 8} width="16" height="16" transform={`rotate(45 ${x} ${y})`} />
              <text x={h.above ? x : h.left ? x - 24 : x + 24} y={h.above ? y - 28 : y + 6} textAnchor={h.above ? "middle" : h.left ? "end" : "start"}>{h.name}</text>
            </g>
          );
        })}
      </svg>

      <div className="hubs-text">
        <div className="hubs-tabs" role="tablist" aria-label="KIADB hubs" onKeyDown={onKey}>
          {hubs.map((h, i) => (
            <button key={h.id} ref={(el) => { tabs.current[i] = el; }} role="tab" id={`hub-${h.id}`} aria-selected={i === active} aria-controls="hub-panel" tabIndex={i === active ? 0 : -1} onClick={() => setActive(i)}>{h.name}</button>
          ))}
        </div>
        <div className="hubs-panel" role="tabpanel" id="hub-panel" aria-labelledby={`hub-${hub.id}`} key={hub.id}>
          {hub.id === near && <p className="hubs-near">The hub nearest to this project</p>}
          <h3>{hub.known}</h3>
          <ul>
            {hub.facts.map(([text, source, link]) => (
              <li key={text}>{text} <a href={link} target="_blank" rel="noopener noreferrer">{source}</a></li>
            ))}
          </ul>
          {hub.distances && (
            <div className="hubs-far">
              <dl>{hub.distances.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
              <p>Measured from the industrial area, not from the villas.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
