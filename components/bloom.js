"use client";

import { useRef, useState } from "react";
import { calm } from "./petal";
import { useMotion } from "@/lib/motion";
import { useScene } from "@/lib/use-scene";
import { createDream } from "@/lib/dream-scene";

// Points of light that gather into the logo. The footer uses it, and so do the
// panels about the company.
export default function Bloom({ children, className = "bloom", start = "top 70%", end = "top 12%", ...options }) {
  const ref = useRef(null);
  const canvas = useRef(null);
  const progress = useRef(0);
  const [state, setState] = useState("waiting");
  const scene = useScene(canvas, (el) => createDream(el, options), {
    onReady: (dream) => {
      dream.set(calm() ? 1 : progress.current);
      setState("ready");
    },
    onFail: () => setState("failed"),
  });

  useMotion(ref, ({ ScrollTrigger, el }) => {
    const follow = (s) => {
      progress.current = s.progress;
      scene.current?.set(progress.current);
    };
    ScrollTrigger.create({ trigger: el, start, end, onUpdate: follow, onRefresh: follow });
  });

  return (
    <div className={className} ref={ref}
      onPointerMove={(e) => {
        const pointer = scene.current?.pointer;
        if (!pointer) return;
        const box = e.currentTarget.getBoundingClientRect();
        pointer.x = ((e.clientX - box.left) / box.width) * 2 - 1;
        pointer.y = 1 - ((e.clientY - box.top) / box.height) * 2;
        pointer.on = true;
      }}
      onPointerLeave={() => { if (scene.current) scene.current.pointer.on = false; }}
    >
      {state === "failed" ? <img className="footer-lotus" src="/img/logo-mark.svg" alt="" /> : <canvas ref={canvas} className={state === "ready" ? "is-ready" : ""} aria-hidden="true" />}
      {children}
    </div>
  );
}
