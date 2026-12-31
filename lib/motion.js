"use client";

import { useEffect } from "react";
import { calm } from "@/components/petal";

// Animation libraries, pinned to exact versions and loaded only in the browser.
// They come from a CDN so the project runs without installing anything new.
const CDN = "https://cdn.jsdelivr.net/npm/";

let gsapReady;
export function loadGsap() {
  gsapReady ??= Promise.all([
    import(/* webpackIgnore: true */ CDN + "gsap@3.12.5/index.js"),
    import(/* webpackIgnore: true */ CDN + "gsap@3.12.5/ScrollTrigger.js"),
  ])
    .then(([g, s]) => {
      g.gsap.registerPlugin(s.ScrollTrigger);
      s.ScrollTrigger.config({ ignoreMobileResize: true });
      return { gsap: g.gsap, ScrollTrigger: s.ScrollTrigger };
    })
    .catch((error) => {
      gsapReady = undefined;
      throw error;
    });
  return gsapReady;
}

let threeReady;
export function loadThree() {
  threeReady ??= import(/* webpackIgnore: true */ CDN + "three@0.170.0/build/three.module.min.js").catch((error) => {
    threeReady = undefined;
    throw error;
  });
  return threeReady;
}

export const loadLenis = () =>
  import(/* webpackIgnore: true */ CDN + "lenis@1.1.18/dist/lenis.mjs").then((m) => m.default);

let refreshTimer;
export function refreshSoon(ScrollTrigger) {
  clearTimeout(refreshTimer);
  refreshTimer = setTimeout(() => ScrollTrigger.refresh(), 150);
}

// Runs `build` once GSAP is ready and undoes everything on unmount.
// Without GSAP, or with reduced motion, the plain layout stays as it is.
export function useMotion(ref, build) {
  useEffect(() => {
    if (calm()) return;
    let context;
    let cleanup;
    let turned;
    let gone = false;
    loadGsap()
      .then(({ gsap, ScrollTrigger }) => {
        if (gone || !ref.current) return;
        const start = () => {
          context = gsap.context(() => {
            cleanup = build({ gsap, ScrollTrigger, el: ref.current });
          }, ref.current);
          refreshSoon(ScrollTrigger);
        };
        start();
        // Turning a phone or tablet changes the layout, so set it up again.
        turned = window.matchMedia(TALL);
        turned.onchange = () => {
          if (gone || !ref.current) return;
          cleanup?.();
          context.revert();
          start();
        };
      })
      .catch(() => ref.current?.classList.add("is-plain"));
    return () => {
      gone = true;
      if (turned) turned.onchange = null;
      cleanup?.();
      context?.revert();
    };
    // `build` is written inline by each component and only needs to run once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref]);
}

// Calls draw(time) every frame, but only while the element is on screen.
export function whileVisible(el, draw) {
  let frame = 0;
  const loop = (t) => {
    frame = requestAnimationFrame(loop);
    draw(t / 1000);
  };
  const watch = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && !frame) frame = requestAnimationFrame(loop);
    if (!entry.isIntersecting && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  }, { rootMargin: "80px" });
  watch.observe(el);
  return () => {
    watch.disconnect();
    cancelAnimationFrame(frame);
  };
}

// Tall screens, phones and upright tablets, put the words above or below the
// scene. Wide ones, a phone on its side included, put them beside it.
// The same query is used in motion.css.
const TALL = "(max-width: 1100px) and (max-aspect-ratio: 1/1)";
export const isTall = () => window.matchMedia(TALL).matches;

export const clamp = (n, a = 0, b = 1) => Math.min(Math.max(n, a), b);
export const mix = (a, b, t) => a + (b - a) * t;
