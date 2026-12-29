"use client";

import Image, { getImageProps } from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { calm, openPetal } from "./petal";
import { day } from "@/data/site";
import { loadGsap, useMotion, whileVisible } from "@/lib/motion";
import { createHero } from "@/lib/hero-scene";

const HOLD = 7500;

// A photo that swaps for another on tall screens, when it has one.
function Photo({ tall, ...rest }) {
  if (!tall) return <Image {...rest} />;
  const { props } = getImageProps(rest);
  return (
    <picture>
      <source media="(max-width: 1100px) and (max-aspect-ratio: 1/1)" srcSet={`${tall}-small.webp 1280w, ${tall}.webp 2000w`} sizes="100vw" />
      {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
      <img {...props} />
    </picture>
  );
}

export default function DayCarousel() {
  const [{ index, prev }, setView] = useState({ index: 0, prev: 0 });
  const [playing, setPlaying] = useState(true);
  const [live, setLive] = useState(false);
  const root = useRef(null);
  const canvas = useRef(null);
  const line = useRef(null);
  const slides = useRef([]);
  const origin = useRef(null);
  const swipe = useRef(null);
  const hero = useRef(null);
  const current = useRef(0);

  const show = useCallback((next, point) => {
    origin.current = point || null;
    setView((v) => {
      const to = (next + day.length) % day.length;
      return to === v.index ? v : { index: to, prev: v.index };
    });
  }, []);

  useEffect(() => { if (calm()) setPlaying(false); }, []);

  // Upgrade the plain photos to WebGL once they have all loaded.
  useEffect(() => {
    if (calm()) return;
    let gone = false;
    let stop;
    const el = canvas.current;
    const images = slides.current.map((s) => s.querySelector("img"));
    Promise.all(images.map((img) => img.decode()))
      .then(() => (gone ? null : createHero(el, images, current.current)))
      .then((scene) => {
        if (!scene) return;
        if (gone) return scene.destroy();
        hero.current = scene;
        const watch = new ResizeObserver(() => scene.resize());
        watch.observe(el);
        const unloop = whileVisible(el, (t) => scene.draw(t));
        stop = () => { watch.disconnect(); unloop(); scene.destroy(); hero.current = null; };
        setLive(true);
      })
      .catch(() => {});
    return () => { gone = true; stop?.(); };
  }, []);

  useEffect(() => {
    current.current = index;
    if (index === prev) return;
    const el = slides.current[index];
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    const p = origin.current
      ? { x: origin.current.x, y: Math.min(Math.max(origin.current.y - el.offsetTop, 0), h) }
      : { x: w * 0.64, y: h * 0.42 };
    if (hero.current) {
      hero.current.go(index, p.x / w, 1 - p.y / h);
      return;
    }
    const opening = openPetal(el, p.x, p.y, 1300);
    return () => opening.cancel();
  }, [index, prev]);

  // Each line swings up word by word, hinged at its top edge.
  useEffect(() => {
    if (calm()) return;
    let tween;
    let gone = false;
    loadGsap().then(({ gsap }) => {
      if (gone || !line.current) return;
      tween = gsap.fromTo(line.current.querySelectorAll("span"),
        { rotateX: -95, yPercent: 60, opacity: 0 },
        { rotateX: 0, yPercent: 0, opacity: 1, duration: 1.1, stagger: 0.07, ease: "power4.out", delay: index === prev ? 0.1 : 0.35 });
    }).catch(() => {});
    return () => { gone = true; tween?.kill(); };
  }, [index, prev]);

  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => show(index + 1), HOLD);
    return () => clearTimeout(t);
  }, [index, playing, show]);

  // Leaving the hero, the whole picture leans back and away.
  useMotion(root, ({ gsap, el }) => {
    gsap.to(el.querySelector(".day-lean"), {
      rotateX: 16, scale: 0.82, yPercent: 14, ease: "none",
      scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true },
    });
  });

  const at = (e) => {
    const box = root.current.getBoundingClientRect();
    return { x: e.clientX - box.left, y: e.clientY - box.top };
  };

  return (
    <section
      ref={root}
      className={`day ${live ? "is-live" : ""}`}
      aria-roledescription="carousel"
      aria-label="A day at home"
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") show(index + 1);
        if (e.key === "ArrowLeft") show(index - 1);
      }}
      onPointerDown={(e) => { swipe.current = e.clientX; }}
      onPointerMove={(e) => {
        if (!hero.current || e.pointerType === "touch") return;
        const { x, y } = at(e);
        hero.current.mouse.x = (x / e.currentTarget.offsetWidth - 0.5) * 2;
        hero.current.mouse.y = -(y / e.currentTarget.offsetHeight - 0.5) * 2;
      }}
      onPointerUp={(e) => {
        const moved = e.clientX - (swipe.current ?? e.clientX);
        swipe.current = null;
        if (Math.abs(moved) > 60) show(index + (moved < 0 ? 1 : -1), at(e));
      }}
    >
      <h1 className="sr-only">Padma Constructions and Developers: villa plots and homes in Bengaluru</h1>
      <div className="day-lean">
        {day.map((s, i) => (
          <div
            key={s.time}
            ref={(el) => { slides.current[i] = el; }}
            className="day-slide"
            style={{ zIndex: i === index ? 2 : i === prev ? 1 : 0, visibility: i === index || i === prev ? "visible" : "hidden" }}
            aria-hidden={i !== index}
          >
            <Photo tall={s.tall} src={s.image} alt={s.alt} fill sizes="(max-aspect-ratio: 3/2) 80vh, 100vw" priority={i === 0} loading={i === 0 ? undefined : "eager"} draggable={false} />
          </div>
        ))}
        <canvas ref={canvas} className="day-canvas" aria-hidden="true" />
        <div className="day-shade" />
        <div className="day-copy">
          <p ref={line} key={index} className="day-line">
            {day[index].line.split(" ").map((w, i) => [<span key={i}>{w}</span>, " "])}
          </p>
          <p className="day-sub">Villa plots and homes in east Bengaluru, planned for every hour of the day.</p>
          <div className="actions">
            <Link className="button" href="/projects">See our projects</Link>
            <Link className="button button-quiet" href="/contact">Plan a site visit</Link>
          </div>
        </div>
        <div className="day-clock">
          {day.map((s, i) => (
            <button key={s.time} aria-label={`Show ${s.time}`} aria-current={i === index} onClick={(e) => show(i, e.detail ? at(e) : undefined)}>
              <i style={i === index && playing ? { animationDuration: `${HOLD}ms` } : undefined} className={i === index ? (playing ? "run" : "full") : ""} />
              {s.time}
            </button>
          ))}
          <button className="day-pause" onClick={() => setPlaying(!playing)}>{playing ? "Pause" : "Play"}</button>
        </div>
        <p className="day-note">Representative images</p>
      </div>
    </section>
  );
}
