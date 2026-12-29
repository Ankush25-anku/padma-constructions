"use client";

import { useRef } from "react";
import { services } from "@/data/site";
import { calm } from "./petal";
import { isTall, useMotion } from "@/lib/motion";
import { useScene } from "@/lib/use-scene";
import { createPhotoSites } from "@/lib/photo-sites";

// Rendered illustrations, one per service, in public/img. `focus` is the part
// of the picture (0 left, 1 right) kept in view on a narrow phone screen.
const scenes = [
  { photo: "/img/service-1", focus: 0.65, paper: "#1b4542", ink: "#d9f0ea", alt: "Illustration: a round two-storey villa built around a large flowering tree at golden hour" },
  { photo: "/img/service-2", focus: 0.66, paper: "#10302f", ink: "#e6ece9", alt: "Illustration: a drilling rig sampling layers of soil and rock below ground" },
  { photo: "/img/service-3", focus: 0.66, paper: "#4a1f27", ink: "#f3cfcb", alt: "Illustration: a scale model of a villa standing on its floor plan on an architect's desk" },
  { photo: "/img/service-4", focus: 0.66, paper: "#0d2726", ink: "#f0bcb6", alt: "Illustration: a street of villas at dusk, one still under construction beside a tower crane" },
];

export default function ServicesStack({ heading = "What we do, before and after the first stone" }) {
  const ref = useRef(null);
  const closing = useRef(0);
  const progress = useRef(services.map(() => 0));
  const scene = useScene(ref, createPhotoSites, {
    onReady: (s) => {
      ref.current.classList.add("has-scenes");
      services.forEach((_, i) => s.set(i, calm() ? 1 : progress.current[i]));
    },
  });

  useMotion(ref, ({ gsap, ScrollTrigger, el }) => {
    const sheets = [...el.querySelectorAll(".sheet")];
    sheets.forEach((sheet, i) => {
      const follow = (s) => {
        progress.current[i] = s.progress;
        scene.current?.set(i, s.progress);
      };
      // Build while the sheet slides up and settles, before the next arrives.
      ScrollTrigger.create({ trigger: sheet, start: isTall() ? "top 95%" : "top 85%", end: isTall() ? "top 48%" : "top 6%", onUpdate: follow, onRefresh: follow });
      if (i === sheets.length - 1) return;
      const cover = { trigger: sheets[i + 1], start: "top 90%", end: "top 15%", scrub: true };
      gsap.to(sheet.firstElementChild, { scale: 0.9, rotateX: -9, yPercent: -3, ease: "none", scrollTrigger: cover });
      gsap.to(sheet.querySelector(".sheet-dim"), { opacity: 0.4, ease: "none", scrollTrigger: cover });
    });
  });

  const touchLens = (i) => (e) => {
    const lens = scene.current?.lens;
    if (!lens) return;
    clearTimeout(closing.current);
    const box = e.currentTarget.querySelector("canvas").getBoundingClientRect();
    lens.card = i;
    lens.x = (e.clientX - box.left) / box.width;
    lens.y = (e.clientY - box.top) / box.height;
  };

  return (
    <section className="sheets wrap" ref={ref} onPointerMove={(e) => { if (scene.current) scene.current.pointer.x = (e.clientX / window.innerWidth - 0.5) * 2; }}>
      <h2 className="sheets-heading" data-hinge="words">{heading}</h2>
      <p className="sheets-hint" data-hinge><span>Touch or move across a picture to see the drawing beneath it.</span></p>
      {services.map(([name, note], i) => (
        <div className="sheet" key={name} style={{ "--i": i }}>
          <div
            className="sheet-face"
            style={{ "--paper": scenes[i % 4].paper }}
            onPointerDown={touchLens(i)}
            onPointerMove={touchLens(i)}
            onPointerLeave={(e) => {
              const lens = scene.current?.lens;
              if (!lens) return;
              // After a tap the drawing stays open for a moment.
              clearTimeout(closing.current);
              closing.current = setTimeout(() => { if (lens.card === i) lens.card = -1; }, e.pointerType === "touch" ? 1800 : 0);
            }}
          >
            <img className="sheet-photo" src={`${scenes[i % 4].photo}-small.webp`} srcSet={`${scenes[i % 4].photo}-small.webp 1100w, ${scenes[i % 4].photo}.webp 2200w`} sizes="(max-width: 760px) 100vw, 92vw" alt={scenes[i % 4].alt} loading="lazy" decoding="async" style={{ objectPosition: `${scenes[i % 4].focus * 100}% 50%` }} />
            <canvas aria-hidden="true" data-photo={scenes[i % 4].photo} data-focus={scenes[i % 4].focus} data-paper={scenes[i % 4].paper} data-ink={scenes[i % 4].ink} />
            <i className="sheet-shade" />
            <div className="sheet-copy"><h3>{name}</h3><p>{note}</p></div>
            <i className="sheet-dim" />
          </div>
        </div>
      ))}
    </section>
  );
}
