"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { calm, openPetal } from "./petal";
import { PetalLink } from "./petal-transition";
import { byStatus, statuses } from "@/data/site";
import { isTall, loadGsap, useMotion } from "@/lib/motion";

function Face({ status, active, level: Heading }) {
  const [view, setView] = useState({ i: 0, under: null });
  const top = useRef(null);
  const origin = useRef(null);
  const list = byStatus(status.id);
  const project = list[view.i];

  useEffect(() => {
    if (!view.under || !top.current) return;
    const { offsetWidth: w, offsetHeight: h } = top.current;
    const p = origin.current || { x: w / 2, y: h / 2 };
    const opening = openPetal(top.current, p.x, p.y, 1000);
    return () => opening.cancel();
  }, [view]);

  if (!project) return null;
  return (
    <div className="face" style={{ "--ar": project.ratio }} inert={!active} aria-hidden={!active}>
      <div className="face-photo">
        {view.under && <Image src={view.under.cover} alt="" fill sizes="(max-width: 700px) 40rem, 90vw" draggable={false} />}
        <div ref={top} key={project.slug} className="face-top">
          <Image src={project.cover} alt={`${project.name}, ${project.place}`} fill sizes="(max-width: 700px) 40rem, 90vw" draggable={false} loading="eager" />
        </div>
      </div>
      <div className="face-copy">
        <div>
          <Heading>{project.name}</Heading>
          <p>{project.place}</p>
          <p className="face-short">{project.short}</p>
          <PetalLink className="button" href={`/projects/${project.slug}`} image={project.cover} draggable={false}>View project</PetalLink>
        </div>
        {list.length > 1 && (
          <div className="face-list">
            {list.map((p, i) => (
              <button
                key={p.slug}
                aria-current={i === view.i}
                onClick={(e) => {
                  if (i === view.i) return;
                  const box = e.currentTarget.closest(".face").getBoundingClientRect();
                  origin.current = e.detail ? { x: e.clientX - box.left, y: e.clientY - box.top } : null;
                  setView({ i, under: project });
                }}
              >
                <Image src={p.cover} alt="" width={160} height={100} draggable={false} />
                <span>{p.name}</span>
              </button>
            ))}
          </div>
        )}
      </div>
      {project.representative && <span className="face-note">Representative image</span>}
    </div>
  );
}

const pose = (angle, scale) => `translateZ(calc(var(--r) * -1)) scale3d(${scale}, ${scale}, ${scale}) rotateY(${angle}deg)`;

// A three-sided block. Ongoing, upcoming and completed are its three faces.
export default function ProjectPrism({ initial = statuses[0].id, heading = "Our projects", level: Heading = "h2" }) {
  const first = Math.max(statuses.findIndex((s) => s.id === initial), 0);
  const [active, setActive] = useState(first);
  const root = useRef(null);
  const prism = useRef(null);
  const turn = useRef({ angle: -first * 120, scale: 1 });
  const drag = useRef(null);
  const moving = useRef(null);

  const paint = () => {
    const { angle, scale } = turn.current;
    if (prism.current) prism.current.style.transform = pose(angle, scale);
  };

  const face = (i) => {
    setActive(i);
    // Take the shorter way round.
    const now = turn.current.angle;
    const goal = -i * 120 + 360 * Math.round((now + i * 120) / 360);
    moving.current?.kill();
    if (calm()) { turn.current = { angle: goal, scale: 1 }; return paint(); }
    loadGsap()
      .then(({ gsap }) => {
        moving.current = gsap.timeline({ onUpdate: paint })
          .to(turn.current, { angle: goal, duration: 1.5, ease: "expo.inOut" }, 0)
          .to(turn.current, { scale: 0.76, duration: 0.7, ease: "power2.inOut" }, 0)
          .to(turn.current, { scale: 1, duration: 0.8, ease: "power2.inOut" }, 0.7);
      })
      .catch(() => { turn.current = { angle: goal, scale: 1 }; paint(); });
  };

  useMotion(root, ({ gsap, el }) => {
    gsap.fromTo(el.querySelector(".prism-lean"), { rotateX: 32, y: 160, scale: 0.72 }, {
      rotateX: 0, y: 0, scale: 1, ease: "none",
      scrollTrigger: { trigger: el, start: "top 90%", end: isTall() ? "top 45%" : "top 5%", scrub: true },
    });
  });

  const onTabKey = (e) => {
    const move = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!move) return;
    e.preventDefault();
    const next = (active + move + 3) % 3;
    face(next);
    document.getElementById(`tab-${statuses[next].id}`)?.focus();
  };

  return (
    <section className="prism-section" id="projects" ref={root}>
      <div className="prism-head">
        <Heading data-hinge="words">{heading}</Heading>
        <div role="tablist" aria-label="Project status" onKeyDown={onTabKey}>
          {statuses.map((s, i) => (
            <button key={s.id} id={`tab-${s.id}`} role="tab" aria-selected={i === active} aria-controls="prism-panel" tabIndex={i === active ? 0 : -1} onClick={() => face(i)}>
              {s.label}<sup>{byStatus(s.id).length}</sup>
            </button>
          ))}
        </div>
      </div>
      <div
        className="prism-scene"
        id="prism-panel"
        role="tabpanel"
        aria-labelledby={`tab-${statuses[active].id}`}
        onPointerDown={(e) => {
          if (e.button || calm()) return;
          moving.current?.kill();
          drag.current = { x: e.clientX, angle: turn.current.angle, far: 0 };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) return;
          const moved = e.clientX - d.x;
          d.far = Math.max(d.far, Math.abs(moved));
          if (d.far < 8) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          turn.current.angle = d.angle + (moved / e.currentTarget.offsetWidth) * 130;
          turn.current.scale = 1 - Math.min(Math.abs(moved) / e.currentTarget.offsetWidth, 0.5) * 0.4;
          paint();
        }}
        onPointerUp={(e) => {
          const d = drag.current;
          drag.current = null;
          if (!d || (d.far < 8 && turn.current.scale === 1)) return;
          const moved = e.clientX - d.x;
          const by = Math.abs(moved) > e.currentTarget.offsetWidth * 0.12 ? -Math.sign(moved) : 0;
          face((active + by + 3) % 3);
        }}
        onPointerCancel={() => { if (drag.current) { drag.current = null; face(active); } }}
        onClickCapture={(e) => {
          if (Math.abs(turn.current.angle + active * 120) % 360 > 4 && !moving.current?.isActive()) e.preventDefault();
        }}
      >
        <div className="prism-lean">
          <div className="prism" ref={prism} style={{ transform: pose(-first * 120, 1) }}>
            {statuses.map((s, i) => <Face key={s.id} status={s} active={i === active} level={Heading === "h1" ? "h2" : "h3"} />)}
          </div>
        </div>
      </div>
      <p className="prism-hint">Drag sideways, or choose a status above</p>
    </section>
  );
}
