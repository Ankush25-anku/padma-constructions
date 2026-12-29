"use client";

import { useRef } from "react";
import { coverSize, petal } from "./petal";
import { useMotion } from "@/lib/motion";

// One day, three pictures. Each opens like a petal over the one before it.
export default function Moments({ items }) {
  const ref = useRef(null);

  useMotion(ref, ({ gsap, ScrollTrigger, el }) => {
    const layers = [...el.querySelectorAll(".moment")];
    const words = layers.map((l) => l.querySelector("figcaption"));
    const photos = layers.map((l) => l.querySelector("img"));
    const times = [...el.querySelectorAll(".scene-list li")];
    let last = -1;
    const show = ({ progress }) => {
      const p = progress * (layers.length - 0.35);
      const w = layers[0].clientWidth;
      const h = layers[0].clientHeight;
      layers.forEach((layer, i) => {
        // How far this picture has opened: 0 shut, 1 full screen.
        const open = i ? Math.min(Math.max((p - i + 0.55) / 0.55, 0), 1) : 1;
        const [x, y] = items[i].from;
        layer.style.visibility = open > 0 ? "visible" : "hidden";
        layer.style.clipPath = open >= 1 ? "none" : petal(x * w, y * h, Math.max(open * open * coverSize(x * w, y * h, w, h), 1));
        photos[i].style.transform = `scale(${1.16 - 0.16 * Math.min(Math.max(p - i + 0.55, 0), 1)})`;
      });
      const now = Math.min(Math.max(Math.floor(p + 0.12), 0), layers.length - 1);
      if (now !== last) { last = now; [words, times].forEach((set) => set.forEach((c, i) => c.classList.toggle("is-now", i === now))); }
    };
    ScrollTrigger.create({ trigger: el, start: "top top", end: "bottom bottom", onUpdate: show, onRefresh: show });
    return () => {
      layers.forEach((l, i) => { l.style.clipPath = ""; l.style.visibility = ""; photos[i].style.transform = ""; });
    };
  });

  return (
    <section className="moments" ref={ref} style={{ "--count": items.length }}>
      <div className="moments-pin">
        {items.map((m) => (
          <figure className="moment" key={m.time}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${m.image}.webp`} srcSet={`${m.image}-small.webp 1280w, ${m.image}.webp 2000w`} sizes="(max-aspect-ratio: 3/2) 90vh, 100vw" alt={m.alt} style={{ objectPosition: m.focus }} loading="lazy" decoding="async" />
            <figcaption><b>{m.time}</b><span>{m.line}</span></figcaption>
          </figure>
        ))}
        <p className="world-note">Artist&rsquo;s impressions</p>
        <ol className="scene-list" aria-hidden="true">{items.map((m) => <li key={m.time}>{m.time}</li>)}</ol>
      </div>
    </section>
  );
}
