"use client";

import { useRef } from "react";
import { useMotion } from "@/lib/motion";

// A paragraph whose words stand up one by one as it is scrolled into view.
export default function ScrollWords({ children, className = "" }) {
  const ref = useRef(null);
  useMotion(ref, ({ gsap, el }) => {
    gsap.fromTo(
      el.querySelectorAll("span"),
      { opacity: 0.14, rotateX: -70, y: "0.25em" },
      { opacity: 1, rotateX: 0, y: 0, stagger: 0.06, ease: "power1.out", scrollTrigger: { trigger: el, start: "top 88%", end: "bottom 52%", scrub: true } }
    );
  });
  return (
    <p ref={ref} className={`words ${className}`}>
      {children.split(" ").map((w, i) => [<span key={i}>{w}</span>, " "])}
    </p>
  );
}
