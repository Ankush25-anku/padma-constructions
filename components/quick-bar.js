"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { company, projects, telHref } from "@/data/site";

// On phones and tablets: call, WhatsApp and visit within reach of a thumb.
// It waits until the first screen has passed, and leaves when the enquiry
// form or the footer is in view, since both already offer the same things.
// It also steps aside for the full-screen scenes, whose words sit at the bottom.
export default function QuickBar() {
  const pathname = usePathname();
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const busy = new Set();
    const update = () => setShown(window.scrollY > window.innerHeight * 0.8 && busy.size === 0);
    const note = (entries) => {
      entries.forEach((e) => (e.isIntersecting ? busy.add(e.target) : busy.delete(e.target)));
      update();
    };
    const watch = new IntersectionObserver(note);
    document.querySelectorAll(".enquiry, .footer").forEach((el) => watch.observe(el));
    // Counted from when a scene reaches the lower part of the screen.
    const scenes = new IntersectionObserver(note, { rootMargin: "0px 0px -18% 0px" });
    document.querySelectorAll(".build, .doors, .moments, .seam, .prism-section").forEach((el) => scenes.observe(el));
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => { watch.disconnect(); scenes.disconnect(); window.removeEventListener("scroll", update); };
  }, [pathname]);

  // Someone looking for a job has no use for a site visit.
  if (pathname.startsWith("/careers")) return null;

  const project = projects.find((p) => pathname === `/projects/${p.slug}`);
  const text = `Hello Padma Constructions, I would like to know more about ${project ? project.name : "your projects"}.`;

  return (
    <nav className="quick" data-shown={shown || undefined} aria-label="Contact us" inert={!shown}>
      <a href={telHref(company.phones[0])}>Call</a>
      <a href={`https://wa.me/${company.whatsapp}?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
      <Link href="/contact" className="quick-visit">Plan a visit</Link>
    </nav>
  );
}
