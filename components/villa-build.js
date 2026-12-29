"use client";

import { useRef, useState } from "react";
import { calm } from "./petal";
import { useMotion } from "@/lib/motion";
import { useScene } from "@/lib/use-scene";
import { createVilla } from "@/lib/villa-scene";

const steps = [
  ["The land", "Boundaries are marked before anything else moves."],
  ["The roots", "Road, lawn and trees go in early, so they have time to settle."],
  ["The structure", "Walls rise, floors come down on them, and timber shades the west."],
  ["The evening", "Someone finds the switch. It is a home now."],
];
const starts = [0, 0.13, 0.32, 0.84];

export default function VillaBuild() {
  const ref = useRef(null);
  const canvas = useRef(null);
  const progress = useRef(0);
  const [step, setStep] = useState(0);
  const [state, setState] = useState("waiting");
  const scene = useScene(canvas, createVilla, {
    onReady: (villa) => {
      if (calm()) { progress.current = 1; setStep(3); }
      villa.set(progress.current);
      setState("ready");
    },
    onFail: () => setState("failed"),
  });

  useMotion(ref, ({ gsap, ScrollTrigger, el }) => {
    ScrollTrigger.create({
      trigger: el, start: "top top", end: "bottom bottom",
      onRefresh: follow,
      onUpdate: follow,
    });
    function follow({ progress: raw }) {
        const p = Math.min(raw / 0.94, 1);
        progress.current = p;
        scene.current?.set(p);
        setStep(starts.findLastIndex((s) => p >= s));
    }
    gsap.fromTo(el, { backgroundColor: "#e6ece9", color: "#17302f" }, {
      backgroundColor: "#10302f", color: "#ffffff", ease: "none",
      scrollTrigger: { trigger: el, start: "82% bottom", end: "88% bottom", scrub: true },
    });
  });

  if (state === "failed") return null;
  return (
    <section ref={ref} className="build" onPointerMove={(e) => { if (scene.current) scene.current.pointer.x = (e.clientX / window.innerWidth - 0.5) * 2; }}>
      <div className="build-pin">
        <canvas ref={canvas} className={state === "ready" ? "is-ready" : ""} role="img" aria-label="A 3D villa that builds itself from bare land to a lit home as you scroll" />
        <div className="build-copy">
          <h2 data-hinge="words">How a home arrives</h2>
          <ol>
            {steps.map(([name, note], i) => (
              <li key={name} className={i === step ? "is-now" : i < step ? "is-done" : ""}>
                <b>{name}</b>
                <div><p>{note}</p></div>
              </li>
            ))}
          </ol>
        </div>
        <p className="build-note">An illustration, not a specific project</p>
      </div>
    </section>
  );
}
