"use client";

import { useEffect, useRef, useState } from "react";
import { about } from "@/data/site";
import { drawLand } from "@/lib/land-model";
import { clamp, whileVisible } from "@/lib/motion";
import { calm } from "./petal";

const LAST = about.steps.length - 1;

// The section is tall and its content stays put, so scrolling moves the land
// through its stages. With reduced motion it is a list beside the finished layout.
export default function LandSteps() {
  const ref = useRef(null);
  const canvas = useRef(null);
  const [step, setStep] = useState(0);
  const room = () => ref.current.offsetHeight - window.innerHeight;

  useEffect(() => {
    const el = canvas.current;
    const ctx = el.getContext("2d");
    const font = getComputedStyle(ref.current.querySelector("h2")).fontFamily;
    const still = calm();
    let w = 0, h = 0, last = 0, now = -1, dirty = true;
    const measure = new ResizeObserver(([entry]) => {
      w = entry.contentRect.width;
      h = entry.contentRect.height;
      const ratio = Math.min(window.devicePixelRatio || 1, w < 700 ? 2 : 1.5);
      el.width = Math.round(w * ratio);
      el.height = Math.round(h * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      dirty = true;
    });
    measure.observe(el);
    document.fonts?.ready.then(() => { dirty = true; });

    const stop = whileVisible(el, (t) => {
      if (!w) return;
      const goal = still ? LAST : clamp(-ref.current.getBoundingClientRect().top / Math.max(room(), 1)) * LAST;
      const share = 1 - Math.exp(-Math.min(t - last, 0.1) * 8);
      last = t;
      now = now < 0 || still ? goal : now + (goal - now) * share;
      setStep(Math.round(goal));
      // The soil test and the water in the pipes move by themselves.
      const alive = !still && (now < 0.85 || (now > 2.1 && now < 3.65));
      if (!dirty && !alive && Math.abs(goal - now) < 0.0008) return;
      dirty = false;
      drawLand(ctx, w, h, now, still ? 1 : t, font);
    });
    return () => { stop(); measure.disconnect(); };
  }, []);

  const go = (i) => {
    if (calm()) return;
    const top = ref.current.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + (room() * i) / LAST, behavior: "smooth" });
  };

  return (
    <section className="land" ref={ref}>
      <div className="land-pin">
        <canvas ref={canvas} role="img" aria-label="Illustration: one piece of land changing from bare soil to a finished layout with roads, trees, lights and a first house" />
        <div className="land-copy">
          <h2>From open land to your front gate</h2>
          <ol>
            {about.steps.map(([name, text], i) => (
              <li key={name} className={i === step ? "is-now" : undefined}>
                <button type="button" aria-current={i === step ? "step" : undefined} onClick={() => go(i)}>{name}</button>
                <div><p><b aria-hidden="true">{name}</b>{text}</p></div>
              </li>
            ))}
          </ol>
        </div>
        <p className="land-note">An illustration, not one of our layouts</p>
      </div>
    </section>
  );
}
