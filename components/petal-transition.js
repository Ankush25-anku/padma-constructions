"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { calm, openPetal } from "./petal";

const PetalContext = createContext(null);

// Clicking a project opens its photo from the pointer to the full screen,
// then the project page appears underneath with the same photo as its header.
export function PetalProvider({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [shot, setShot] = useState(null);
  const ref = useRef(null);

  const go = useCallback(
    (href, image, x, y) => {
      if (calm() || !image) return router.push(href);
      setShot((current) => current || { href, image, x, y });
    },
    [router]
  );

  useEffect(() => {
    const el = ref.current;
    if (!shot || !el) return;
    const opening = openPetal(el, shot.x, shot.y, 950);
    opening.onfinish = () => router.push(shot.href, { scroll: true });
    // Never leave the visitor behind a cover if the page fails to load.
    const safety = setTimeout(() => setShot(null), 9000);
    return () => clearTimeout(safety);
  }, [shot, router]);

  useEffect(() => {
    if (!shot || pathname !== shot.href) return;
    let fade;
    const wait = setTimeout(() => {
      const el = ref.current;
      if (!el) return setShot(null);
      fade = el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 450, fill: "forwards" });
      fade.onfinish = () => setShot(null);
    }, 250);
    return () => clearTimeout(wait);
  }, [pathname, shot]);

  return (
    <PetalContext.Provider value={go}>
      {children}
      {shot && (
        <div className="petal-cover" ref={ref} aria-hidden="true">
          <Image src={shot.image} alt="" fill sizes="100vw" />
        </div>
      )}
    </PetalContext.Provider>
  );
}

export function PetalLink({ href, image, children, ...rest }) {
  const go = useContext(PetalContext);
  return (
    <Link
      href={href}
      {...rest}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        const box = e.currentTarget.getBoundingClientRect();
        // Keyboard activation reports 0,0: open from the link itself.
        const x = e.detail ? e.clientX : box.left + box.width / 2;
        const y = e.detail ? e.clientY : box.top + box.height / 2;
        go(href, image, x, y);
      }}
    >
      {children}
    </Link>
  );
}
