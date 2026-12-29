"use client";

import { useEffect, useRef } from "react";
import { calm } from "@/components/petal";
import { whileVisible } from "./motion";

// 3D scenes are built one at a time while the page is resting, so building
// one never interrupts a scroll. The scene nearest the screen goes first.
const waiting = [];
let working = false;
let lastScroll = 0;
let listening = false;

const wait = (ms) => new Promise((done) => setTimeout(done, ms));
const distance = (el) => {
  const box = el.getBoundingClientRect();
  return Math.max(box.top - window.innerHeight, -box.bottom, 0);
};

async function rest(el) {
  // Up to 2.5 s for a pause in scrolling, unless the scene is already in view.
  for (let i = 0; i < 25 && distance(el) > 0; i++) {
    if (performance.now() - lastScroll > 250) break;
    await wait(100);
  }
  await new Promise((done) => (window.requestIdleCallback ? requestIdleCallback(done, { timeout: 400 }) : setTimeout(done, 50)));
}

async function work() {
  if (working) return;
  working = true;
  if (document.readyState !== "complete") await new Promise((done) => window.addEventListener("load", done, { once: true }));
  await wait(500);
  while (waiting.length) {
    waiting.sort((a, b) => distance(a.el) - distance(b.el));
    const job = waiting.shift();
    if (job.gone()) continue;
    await rest(job.el);
    if (!job.gone()) await job.run();
    await wait(120);
  }
  working = false;
}

// If a device cannot keep up, lower the drawing resolution step by step.
function governor(apply) {
  // Large screens get no more than about 1.6 million drawn pixels to begin with.
  const roomy = Math.sqrt(1.6e6 / (window.innerWidth * window.innerHeight));
  const best = Math.min(window.devicePixelRatio || 1, 1.5, Math.max(roomy, 1));
  let ratio = best;
  let last = 0;
  let slow = 0;
  let pace = 0.0167;
  let before = 0;
  let capped = false;
  let fine = 0;
  let tries = 0;
  apply(ratio);
  return {
    get ratio() { return ratio; },
    tick(t) {
      const dt = t - last;
      last = t;
      if (dt > 0.4 || capped) return;
      pace += (dt - pace) * Math.min(dt * 5, 0.4);
      // Counted in seconds, so the slowest devices are helped the soonest.
      slow = dt > 0.0215 ? slow + dt : Math.max(slow - dt * 0.5, 0);
      // After a good spell, sharpen again, but do not keep going back and forth.
      fine = dt > 0.0215 ? 0 : fine + 1;
      if (fine > 240 && ratio < best && tries < 2) {
        tries += 1;
        fine = 0;
        before = 0;
        ratio = best;
        apply(ratio);
      }
      if (slow <= 0.6) return;
      slow = 0;
      if (ratio > 0.7) {
        before ||= pace;
        ratio = Math.max(ratio * 0.76, 0.7);
        apply(ratio);
        return;
      }
      // At the lowest setting and still slow. If that gained nothing, the
      // browser is holding the frame rate, so go back to full sharpness.
      capped = true;
      if (pace > before * 0.9) {
        ratio = best;
        apply(ratio);
      }
    },
  };
}

// `create(el)` returns { warm, resize(ratio), draw(time), destroy }.
export function useScene(ref, create, { onReady, onFail } = {}) {
  const scene = useRef(null);
  useEffect(() => {
    const el = ref.current;
    let gone = false;
    let stop;
    if (!listening) {
      listening = true;
      window.addEventListener("scroll", () => { lastScroll = performance.now(); }, { passive: true });
    }
    waiting.push({
      el,
      gone: () => gone,
      run: async () => {
        try {
          const made = await create(el);
          await made.warm();
          if (gone) return made.destroy();
          scene.current = made;
          const pace = governor((r) => made.resize(r));
          let first = true;
          const watch = new ResizeObserver(() => { if (!first) made.resize(pace.ratio); first = false; });
          watch.observe(el);
          const unloop = whileVisible(el, (t) => { pace.tick(t); made.draw(calm() ? 0 : t); });
          stop = () => { watch.disconnect(); unloop(); made.destroy(); scene.current = null; };
          onReady?.(made);
        } catch {
          if (!gone) onFail?.();
        }
      },
    });
    work();
    return () => { gone = true; stop?.(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref]);
  return scene;
}
