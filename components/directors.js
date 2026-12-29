"use client";

import Image from "next/image";
import { useRef } from "react";
import { directors } from "@/data/site";
import { calm } from "./petal";
import { isTall, useMotion } from "@/lib/motion";

const tilt = (e) => {
  if (e.pointerType === "touch" || calm()) return;
  const box = e.currentTarget.getBoundingClientRect();
  const x = (e.clientX - box.left) / box.width - 0.5;
  const y = (e.clientY - box.top) / box.height - 0.5;
  e.currentTarget.style.setProperty("--ry", `${x * 22}deg`);
  e.currentTarget.style.setProperty("--rx", `${-y * 16}deg`);
};
const rest = (e) => {
  e.currentTarget.style.setProperty("--ry", "0deg");
  e.currentTarget.style.setProperty("--rx", "0deg");
};

export default function Directors() {
  const ref = useRef(null);

  // Each portrait swings open like a door, then the two drift at different speeds.
  useMotion(ref, ({ gsap, el }) => {
    el.querySelectorAll("figure").forEach((figure, i) => {
      const side = i % 2 ? 1 : -1;
      gsap.fromTo(figure.querySelector(".portrait-swing"),
        { rotateY: side * 82, transformOrigin: i % 2 ? "100% 50%" : "0% 50%" },
        { rotateY: 0, ease: "power2.out", scrollTrigger: { trigger: figure, start: "top 98%", end: isTall() ? "top 72%" : "top 35%", scrub: true } });
      gsap.fromTo(figure.querySelector("img"), { scale: isTall() ? 1 : 1.35 }, { scale: isTall() ? 1 : 1.02, ease: "none", scrollTrigger: { trigger: figure, start: "top bottom", end: "bottom 40%", scrub: true } });
      gsap.fromTo(figure, { y: isTall() ? 0 : i % 2 ? 110 : 30 }, { y: isTall() ? 0 : i % 2 ? -70 : -10, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
    });
  });

  return (
    <section className="people wrap" ref={ref}>
      <h2 data-hinge="words">The people you will meet</h2>
      <div>
        {directors.map((d) => (
          <figure key={d.name} onPointerMove={tilt} onPointerLeave={rest}>
            <div className="portrait-swing">
              <div className="portrait">
                <div className="portrait-crop"><Image src={d.image} alt={d.name} width={560} height={680} loading="eager" fetchPriority="low" /></div>
                <figcaption><b>{d.name}</b>{d.role}</figcaption>
              </div>
            </div>
          </figure>
        ))}
      </div>
    </section>
  );
}
