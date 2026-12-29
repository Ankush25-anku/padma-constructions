"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { calm } from "./petal";
import { isTall, loadGsap, loadLenis, refreshSoon } from "@/lib/motion";

// Splits a heading into words once, keeping the text readable to screen readers.
function words(node) {
  if (!node.dataset.split) {
    const text = node.textContent;
    node.dataset.split = "1";
    node.setAttribute("aria-label", text);
    node.replaceChildren(...text.split(" ").flatMap((w) => {
      const s = document.createElement("span");
      s.textContent = w;
      s.setAttribute("aria-hidden", "true");
      return [s, " "];
    }));
  }
  return node.querySelectorAll("span");
}

// Site-wide: smooth wheel scrolling, headings that hinge in, drifting photos.
export default function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    if (calm()) return;
    let lenis;
    let tick;
    let api;
    let gone = false;
    Promise.all([loadGsap(), loadLenis()])
      .then(([motion, Lenis]) => {
        if (gone) return;
        api = motion;
        lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.95, prevent: (node) => node.tagName === "TEXTAREA" });
        lenis.on("scroll", api.ScrollTrigger.update);
        tick = (t) => lenis.raf(t * 1000);
        api.gsap.ticker.add(tick);
        // After a hiccup, carry on from where we were instead of leaping ahead.
        api.gsap.ticker.lagSmoothing(120, 16);
        document.fonts?.ready.then(() => refreshSoon(api.ScrollTrigger));
      })
      .catch(() => {});
    return () => {
      gone = true;
      if (tick) api.gsap.ticker.remove(tick);
      lenis?.destroy();
    };
  }, []);

  useEffect(() => {
    if (calm()) return;
    let context;
    let gone = false;
    loadGsap()
      .then(({ gsap, ScrollTrigger }) => {
        if (gone) return;
        context = gsap.context(() => {
          gsap.utils.toArray("[data-hinge]").forEach((box) => {
            const split = box.dataset.hinge === "words";
            gsap.from(split ? words(box) : box.children, {
              rotateX: split ? -92 : -55, y: split ? 0 : 50, opacity: 0, transformPerspective: 900, transformOrigin: "50% 0%",
              duration: 1.1, stagger: split ? 0.06 : 0.1, ease: "power3.out",
              scrollTrigger: { trigger: box, start: "top 88%", toggleActions: "play none none reverse" },
            });
          });
          // On tall screens these show the whole photo, so it stays still.
          if (!isTall()) gsap.utils.toArray(".cover, .wide-photo").forEach((box) => {
            gsap.fromTo(box.querySelector("img"), { yPercent: 0, scale: 1.02 }, {
              yPercent: 12, scale: 1.14, ease: "none",
              scrollTrigger: { trigger: box, start: box.matches(".cover") ? "top top" : "top bottom", end: "bottom top", scrub: true },
            });
          });
          gsap.utils.toArray(".shot").forEach((shot, i) => {
            gsap.from(shot, {
              rotateY: -28, z: -260, transformPerspective: 1400, transformOrigin: "0% 50%", ease: "none",
              scrollTrigger: { trigger: shot, start: "top 100%", end: isTall() ? "top 78%" : `top ${45 - i * 6}%`, scrub: true },
            });
          });
        });
        refreshSoon(ScrollTrigger);
      })
      .catch(() => {});
    return () => {
      gone = true;
      context?.revert();
    };
  }, [pathname]);

  return null;
}
