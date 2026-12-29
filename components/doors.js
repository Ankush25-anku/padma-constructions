"use client";

import Image from "next/image";
import { useRef } from "react";
import { rooms } from "@/data/site";
import { isTall, useMotion } from "@/lib/motion";

// Each room is seen first through a doorway in the one before it.
// Scrolling walks you through. Without motion it is a swipeable row.
export default function Doors() {
  const ref = useRef(null);

  useMotion(ref, ({ gsap, el }) => {
    const wide = !isTall();
    const layers = [...el.querySelectorAll(".door-room")];
    const intro = el.querySelector(".door-intro");
    const door = (c, w, h, floor) => `inset(${100 - h - floor}% ${100 - c - w / 2}% ${floor}% ${c - w / 2}% round 50vw 50vw 0vw 0vw)`;
    const shut = (c, w, floor) => `inset(${100 - floor}% ${100 - c - w / 2}% ${floor}% ${c - w / 2}% round 50vw 50vw 0vw 0vw)`;
    const open = "inset(0% 0% 0% 0% round 0vw 0vw 0vw 0vw)";
    const w = 20;
    const h = 62;

    const line = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: true, onUpdate: keep, onRefresh: keep },
    });

    // Only the room you are in and its neighbours are drawn. Phones have
    // little graphics memory, and five full-screen photos can exhaust it.
    function keep({ animation }) {
      const t = animation?.time() ?? 0;
      layers.forEach((l, i) => { l.style.visibility = i < t - 1.75 || i > t + 0.75 ? "hidden" : ""; });
    }

    layers.forEach((layer, i) => {
      const photo = layer.querySelector(".door-photo");
      const words = layer.querySelector("figcaption");
      const last = i === layers.length - 1;
      // Not exactly 50: browsers shorten equal sides, and GSAP then mismatches them.
      const c = i === 0 ? 74 : i % 2 ? 66 : 38;
      const floor = i === 0 ? 0 : 6;
      const behind = i ? layers[i - 1].querySelector(".door-photo") : intro;
      const t = i;

      // Tall screens: the next room rises like a sheet with an arched top,
      // carrying its whole photo. Nothing is zoomed or seen through a gap.
      if (!wide) {
        const arch = { borderTopLeftRadius: "50vw", borderTopRightRadius: "50vw" };
        const flat = { borderTopLeftRadius: "0vw", borderTopRightRadius: "0vw" };
        // The first one waits just below the words that introduce it.
        const note = intro.querySelector("p");
        const wait = Math.min(Math.max(((note.offsetTop + note.offsetHeight + 24) / intro.offsetHeight) * 100, 48), 80);
        gsap.set(layer, { zIndex: i + 2, clipPath: "none" });
        line.fromTo(layer, { yPercent: i ? 101 : wait, ...arch }, { yPercent: 0, ...flat, duration: 0.55, ease: "power1.inOut" }, t);
        if (i) line.to(layers[i - 1].querySelector(".door-dim"), { opacity: 0.6, duration: 0.5 }, t);
        else {
          line.fromTo(photo, { y: () => layer.clientHeight * -0.08 }, { y: 0, duration: 0.55, ease: "power1.inOut" }, t);
          line.to(intro, { opacity: 0, duration: 0.3 }, 0.1);
        }
        line.fromTo(words, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.12, ease: "power2.out" }, t + 0.42);
        return;
      }

      gsap.set(layer, { zIndex: i + 2, clipPath: i ? shut(c, w, floor) : door(c, w, h, floor) });
      gsap.set(behind, { transformOrigin: `${c}% 88%` });
      if (i) line.to(layer, { clipPath: door(c, w, h, floor), duration: 0.2, ease: "power2.out" }, t - 0.2);
      line.to(layer, { clipPath: open, duration: 0.55, ease: "power2.in" }, t);
      line.fromTo(photo, { scale: 1.5 }, { scale: 1, duration: 0.75, ease: "power1.out" }, i ? t - 0.2 : t);
      if (i) line.to(layers[i - 1].querySelector(".door-dim"), { opacity: 0.6, duration: 0.3 }, t - 0.2);
      line.to(behind, { scale: i ? 2.1 : 1.9, duration: 0.55, ease: "power2.in" }, t);
      if (!i) line.to(intro, { opacity: 0, duration: 0.2 }, 0.22);
      line.fromTo(words, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.12, ease: "power2.out" }, t + 0.42);
      if (!last) line.to(words, { opacity: 0, y: -30, duration: 0.1 }, t + 0.72);
    });
    line.to({}, { duration: 0.15 });

    // Unpack the photos ahead of time, one after another, so none has to be
    // decoded mid-scroll and they do not all land in the same moment.
    let gone = false;
    const near = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return;
      near.disconnect();
      for (const img of el.querySelectorAll("img")) {
        if (gone) return;
        await img.decode().catch(() => {});
        await new Promise((done) => setTimeout(done, 90));
      }
    }, { rootMargin: "350% 0px" });
    near.observe(el);
    return () => {
      gone = true;
      near.disconnect();
      layers.forEach((l) => { l.style.visibility = ""; });
    };
  });

  return (
    <section className="doors" ref={ref} style={{ "--rooms": rooms.length }}>
      <div className="doors-pin">
        <div className="door-intro">
          <h2 data-hinge="words">Come in and look around</h2>
          <p>Our first villas are being planned now. These rooms show the direction. They are representative images, not a finished Padma home.</p>
        </div>
        <div className="door-rooms">
          {rooms.map((r) => (
            <figure key={r.name} className="door-room" style={{ "--ar": r.ratio }}>
              <div className="door-photo"><Image src={r.image} alt={r.name} fill sizes="(max-aspect-ratio: 3/2) 80vh, 100vw" loading="eager" fetchPriority="low" /></div>
              <i className="door-dim" />
              <figcaption><b>{r.name}</b>{r.note}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
