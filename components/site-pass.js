"use client";

import Image from "next/image";
import { projects } from "@/data/site";

const Person = () => (
  <svg viewBox="0 0 16 34" aria-hidden="true"><circle cx="8" cy="5" r="4.4" /><path d="M2 34V17a6 6 0 0 1 12 0v17Z" /></svg>
);

// A paper pass that shows the visit as it is being planned. `torn` drops the stub.
// Everything on it is also in the form, so screen readers can skip it.
export default function SitePass({ name, project, day, time, people, torn }) {
  const place = projects.find((p) => p.name === project);
  const cover = place?.cover ?? "/img/p-3.jpg";
  return (
    <div className="pass" data-torn={torn ? "" : undefined} aria-hidden="true">
      <div className="pass-body">
        <div className="pass-photo">
          <Image key={cover} src={cover} alt="" fill sizes="(max-width: 700px) 90vw, 480px" />
          <p><img src="/img/logo-mark.svg" alt="" width="38" height="38" /><img src="/img/logo-name.svg" alt="" width="124" height="38" /></p>
        </div>
        <div className="pass-lines">
          <p className="pass-name"><small>Site visit request for</small><b className={name ? undefined : "is-empty"}>{name || "Your name"}</b></p>
          <p><small>Project</small><b key={project}>{project || "Any of our sites"}</b></p>
          <p className="pass-date"><small>{day ? `${day.week}, ${day.month}` : "Day"}</small><b key={day?.date}>{day ? day.date : "?"}</b></p>
          <p><small>Time</small><b key={time}>{time}</b></p>
          <p className="pass-people"><small>{people === 1 ? "One person" : `${people} people`}</small><span>{Array.from({ length: people }, (_, i) => <Person key={i} />)}</span></p>
        </div>
      </div>
      <div className="pass-stub">
        <p>{day ? `${day.week} ${day.date}` : "Choose a day above"}. We will reply to confirm the time and where to meet.</p>
        <svg viewBox="0 0 44 44"><path d="M6 38C6 16 18 6 38 6c0 22-10 32-32 32Zm0 0L27 17M16 28V18M16 28h10" /></svg>
      </div>
    </div>
  );
}
