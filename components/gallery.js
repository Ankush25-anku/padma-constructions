"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { openPetal } from "./petal";

// A row of photos. Each opens to fill the screen from the point that was
// tapped, and can then be browsed with buttons, arrow keys or a swipe.
export default function Gallery({ items, representative }) {
  const row = useRef(null);
  const dialog = useRef(null);
  const swipe = useRef(null);
  const from = useRef([0, 0]);
  const [at, setAt] = useState(-1);
  const open = at >= 0;

  const move = (d) => {
    const el = row.current;
    el.scrollBy({ left: d * el.clientWidth * 0.7, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  const turn = (d) => setAt((n) => (n + d + items.length) % items.length);

  useEffect(() => {
    const el = dialog.current;
    if (!open || !el) return;
    el.showModal();
    openPetal(el, ...from.current, 800);
    document.documentElement.style.overflow = "hidden";
    return () => { document.documentElement.style.overflow = ""; };
  }, [open]);

  return (
    <section className="gallery" aria-label="Photos">
      <div className="gallery-row" ref={row} tabIndex={0} role="group" aria-label="Photo row">
        {items.map((g, i) => (
          <div key={g.src} className={g.tall ? "shot shot-tall" : "shot"} style={{ "--ar": g.ratio }}>
            <Image src={g.src} alt={g.alt} fill sizes="(max-width: 900px) 88vw, 70vw" />
            <button
              type="button"
              className="shot-open"
              aria-label={`Open photo: ${g.alt}`}
              onClick={(e) => {
                const box = e.currentTarget.getBoundingClientRect();
                from.current = e.detail ? [e.clientX, e.clientY] : [box.left + box.width / 2, box.top + box.height / 2];
                setAt(i);
              }}
            ><span>View full screen</span></button>
          </div>
        ))}
      </div>
      <div className="gallery-foot">
        <span>{representative ? "Representative images. Final design may differ." : ""}</span>
        {items.length > 1 && (
          <span>
            <button onClick={() => move(-1)}>Previous</button>
            <button onClick={() => move(1)}>Next</button>
          </span>
        )}
      </div>

      <dialog
        ref={dialog}
        className="viewer"
        aria-label="Photo viewer"
        data-lenis-prevent
        onClose={() => setAt(-1)}
        onKeyDown={(e) => {
          if (items.length < 2) return;
          if (e.key === "ArrowRight") turn(1);
          if (e.key === "ArrowLeft") turn(-1);
        }}
        onPointerDown={(e) => { swipe.current = e.clientX; }}
        onPointerUp={(e) => {
          const d = e.clientX - (swipe.current ?? e.clientX);
          swipe.current = null;
          if (items.length > 1 && Math.abs(d) > 60) turn(d < 0 ? 1 : -1);
        }}
      >
        {open && (
          <>
            <div className="viewer-photo" key={at}>
              <Image src={items[at].src} alt={items[at].alt} fill sizes="100vw" draggable={false} />
            </div>
            <div className="viewer-bar">
              <p aria-live="polite">{items[at].alt}</p>
              {items.length > 1 && (
                <>
                  <button type="button" onClick={() => turn(-1)}>Previous</button>
                  <button type="button" onClick={() => turn(1)}>Next</button>
                </>
              )}
              <button type="button" onClick={() => dialog.current.close()}>Close</button>
            </div>
          </>
        )}
      </dialog>
    </section>
  );
}
