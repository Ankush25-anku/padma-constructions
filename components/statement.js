"use client";

import Link from "next/link";
import { useRef } from "react";
import LightPanel from "./light-panel";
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
    <div ref={ref}>
      <LightPanel>
        <ScrollWords>
          Padma Constructions starts where every good building starts: in the ground. We prepare the land, lay the drains and roads, then build the homes and layouts that stand on it.
        </ScrollWords>
        <div className="figures">
          {figures.map(([n, label]) => (
            <p key={label}><b><span data-count={n}>{n}</span>+</b>{label}</p>
          ))}
          <Link className="text-link" href="/about">About the company</Link>
        </div>
      </LightPanel>
    </div>
  );
}
