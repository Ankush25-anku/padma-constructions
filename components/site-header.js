"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const links = [
  ["/projects", "Projects"],
  ["/services", "Services"],
  ["/about", "About"],
  ["/contact", "Contact"],
  ["/careers", "Careers"],
];

export default function SiteHeader() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [away, setAway] = useState(false);
  const bar = useRef(null);
  const overDark = pathname === "/" || pathname.startsWith("/projects");

  useEffect(() => {
    let last = window.scrollY;
    let room = 0;
    const measure = () => { room = document.documentElement.scrollHeight - window.innerHeight; };
    const watch = new ResizeObserver(measure);
    watch.observe(document.body);
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      // Step aside while reading down, return on the way up.
      if (Math.abs(y - last) > 6) {
        setAway(y > last && y > 500);
        last = y;
      }
      if (bar.current) bar.current.style.transform = `scaleX(${room > 0 ? y / room : 0})`;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { watch.disconnect(); window.removeEventListener("scroll", onScroll); };
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.documentElement.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // The gold logo needs a dark ground, so the bar is solid wherever the page behind is light.
  const solid = scrolled || !overDark;

  return (
    <header className={`header is-dark ${solid && !open ? "is-solid" : ""} ${scrolled && !open ? "is-scrolled" : ""} ${open ? "is-open" : ""} ${away && !open ? "is-away" : ""}`}>
      <i ref={bar} className="header-bar" aria-hidden="true" />
      <Link href="/" className="brand" aria-label="Padma, building dreams together. Home">
        <img className="brand-mark" src="/img/logo-mark.svg" width="55" height="63" alt="" />
        <img className="brand-word" src="/img/logo-name.svg" width="200" height="59" alt="" />
      </Link>
      <button className="menu-button" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}>
        {open ? "Close" : "Menu"}
      </button>
      <nav id="nav" className="nav" aria-label="Main">
        {links.map(([href, label]) => (
          <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={pathname.startsWith(href) ? "page" : undefined}>
            <span className="roll"><span>{label}</span></span>
          </Link>
        ))}
        <Link href="/contact" className="nav-visit" onClick={() => setOpen(false)}>Plan a site visit</Link>
      </nav>
    </header>
  );
}
