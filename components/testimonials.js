"use client";

import { useRef, useState } from "react";
import { testimonials } from "@/data/site";
import { useMotion } from "@/lib/motion";

// Samples are visible while you develop and never on the published site.
const list = testimonials.filter((t) => !t.sample || process.env.NODE_ENV !== "production");

export default function Testimonials() {
  return list.length ? <Letters /> : null;
}

function Letters() {
  const ref = useRef(null);
  const [order, setOrder] = useState(list.map((_, i) => i));
  const [leaving, setLeaving] = useState(null);
  const swipe = useRef(null);

  // Letters fly in from three directions and land as a pile.
  useMotion(ref, ({ gsap, el }) => {
    const deck = el.querySelector(".deck");
    const letters = [...deck.children].reverse();
    gsap.set(letters, { "--in": 1 });
    gsap.timeline({
      scrollTrigger: {
        trigger: el, start: "top 80%", end: "top 8%", scrub: true,
        onUpdate: (s) => deck.classList.toggle("is-landing", s.progress < 1),
        onRefresh: (s) => deck.classList.toggle("is-landing", s.progress < 1),
      },
    }).to(letters, { "--in": 0, stagger: 0.28, duration: 1, ease: "power2.out" });
    return () => deck.classList.remove("is-landing");
  });

  const next = (side = 1) => {
    if (leaving !== null || order.length < 2) return;
    setLeaving({ card: order[0], side });
    setTimeout(() => {
      setOrder(([top, ...rest]) => [...rest, top]);
      setLeaving(null);
    }, 480);
  };

  return (
    <section className="voices" ref={ref}>
      <div className="wrap voices-grid">
        <div>
          <h2 data-hinge="words">From the families</h2>
          <div data-hinge>
            <p>Swipe a letter aside to read the next one.</p>
            {list.length > 1 && <button className="button button-solid" onClick={() => next(1)}>Next letter</button>}
          </div>
        </div>
        <div
          className="deck"
          aria-live="polite"
          onPointerDown={(e) => { swipe.current = e.clientX; }}
          onPointerUp={(e) => {
            const moved = e.clientX - (swipe.current ?? e.clientX);
            swipe.current = null;
            if (Math.abs(moved) > 40) next(Math.sign(moved));
          }}
        >
          {list.map((t, i) => {
            const at = order.indexOf(i);
            const out = leaving?.card === i;
            return (
              <figure key={i} className={`letter ${out ? "is-leaving" : ""}`} style={{ "--at": leaving && !out ? at - 1 : at, "--side": leaving?.side ?? 1, "--from": (i % 3) - 1, zIndex: out ? 50 : 20 - at }} aria-hidden={at !== 0}>
                <blockquote>{t.quote}</blockquote>
                <figcaption><b>{t.name}</b>{t.project}</figcaption>
                {t.sample && <span className="letter-sample">Sample, hidden when published</span>}
              </figure>
            );
          })}
        </div>
      </div>
    </section>
  );
}
