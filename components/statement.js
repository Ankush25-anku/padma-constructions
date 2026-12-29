"use client";

import Link from "next/link";
import { useRef } from "react";
import ScrollWords from "./scroll-words";
import { useMotion } from "@/lib/motion";

const figures = [
  [40, "acres developed"],
  [450, "clients in east Bengaluru"],
];

export default function Statement() {
  const ref = useRef(null);
  useMotion(ref, ({ gsap, el }) => {
    el.querySelectorAll("[data-count]").forEach((node) => {
      const to = Number(node.dataset.count);
      const now = { n: 0 };
      gsap.to(now, {
        n: to, duration: 2, ease: "power3.out",
        onUpdate: () => { node.textContent = Math.round(now.n); },
        scrollTrigger: { trigger: node, start: "top 90%", once: true },
      });
      return node;
    });
    return () => el.querySelectorAll("[data-count]").forEach((node) => { node.textContent = node.dataset.count; });
  });
  return (
    <section className="statement wrap" ref={ref}>
      <ScrollWords>
        Padma is Sanskrit for lotus, a flower that starts in the ground and takes its time. We work the same way: the land first, then the roads and trees, then the home.
      </ScrollWords>
      <div className="figures">
        {figures.map(([n, label]) => (
          <p key={label}><b><span data-count={n}>{n}</span>+</b>{label}</p>
        ))}
        <Link className="text-link" href="/about">About the company</Link>
      </div>
    </section>
  );
}
