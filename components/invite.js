"use client";

import { useRef } from "react";
import Enquiry from "./enquiry";
import { company, telHref } from "@/data/site";
import { useMotion } from "@/lib/motion";

export default function Invite({
  project,
  heading = "Come and stand on the land",
  note = "Photos only tell you so much. Tell us which project you like and we will arrange a visit.",
}) {
  const ref = useRef(null);

  // The form arrives folded in the post and opens one crease at a time.
  useMotion(ref, ({ gsap, el }) => {
    const folds = [...el.querySelector(".enquiry").children];
    gsap.set(folds, { transformPerspective: 1100, transformOrigin: "50% 0%" });
    gsap.fromTo(folds, { rotateX: (i) => (i % 2 ? 88 : -88), opacity: 0 }, {
      rotateX: 0, opacity: 1, stagger: 0.35, duration: 1, ease: "power2.out",
      scrollTrigger: { trigger: el, start: "top 72%", end: "top 12%", scrub: true },
    });
  });

  return (
    <section className="invite" ref={ref}>
      <div className="invite-grid wrap">
        <div>
          <h2 data-hinge="words">{heading}</h2>
          <div data-hinge>
            <p>{note}</p>
            <p><a className="text-link" href={telHref(company.phones[0])}>Call {company.phones[0]}</a></p>
          </div>
        </div>
        <Enquiry project={project} />
      </div>
    </section>
  );
}
