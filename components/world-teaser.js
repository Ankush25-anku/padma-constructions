import Seam from "./seam";
import { PetalLink } from "./petal-transition";
import { projects } from "@/data/site";

// The home page's window onto the new villa project.
export default function WorldTeaser() {
  const p = projects.find((x) => x.world);
  if (!p) return null;
  return (
    <section className="world-teaser" aria-label={p.world.caption}>
      <Seam day={p.world.day} night={p.world.night} alt={p.world.alt} start={0.5}>
        <div className="world-title">
          <h2 data-hinge="words">{p.world.caption}</h2>
          <p>{p.short}</p>
          <PetalLink className="button" href={`/projects/${p.slug}`} image={p.cover}>See the new villas</PetalLink>
        </div>
        <p className="world-note">Artist&rsquo;s impression</p>
      </Seam>
    </section>
  );
}
