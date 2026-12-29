import Image from "next/image";
import { notFound } from "next/navigation";
import Gallery from "@/components/gallery";
import ScrollWords from "@/components/scroll-words";
import Invite from "@/components/invite";
import TwoWorlds from "@/components/two-worlds";
import PlotStudio from "@/components/plot-studio";
import { PetalLink } from "@/components/petal-transition";
import { company, isPublished, projects, site, statusLabel } from "@/data/site";

export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  if (!p) return {};
  const url = `/projects/${slug}`;
  return {
    title: p.name,
    description: p.short,
    alternates: { canonical: url },
    openGraph: { type: "website", locale: "en_IN", siteName: company.name, url, images: [{ url: `/share/${slug}.jpg`, width: 1200, height: 630, alt: p.name }] },
    twitter: { card: "summary_large_image" },
    // Kept out of search results until the RERA number is filled in.
    ...(!isPublished(p) && { robots: { index: false, follow: true } }),
  };
}

export default async function ProjectPage({ params }) {
  const { slug } = await params;
  const at = projects.findIndex((x) => x.slug === slug);
  if (at < 0) notFound();
  const p = projects[at];
  const next = projects[(at + 1) % projects.length];
  const facts = [
    ["Status", statusLabel(p.status)],
    [p.status === "completed" ? "Completed" : "Timeline", p.year],
    ["Type", p.type],
    ["Size", p.size],
    ["Developer", p.developer],
    ["RERA number", p.rera],
  ].filter(([, v]) => v);

  if (p.world) {
    return (
      <article className="world">
        <TwoWorlds project={p} />
        <Invite project={p.name} heading="Hear about it first" note="Leave your name and we will tell you when the location, plans and registration are published." />
        <PetalLink className="next" href={`/projects/${next.slug}`} image={next.cover}>
          <span>Next project</span>
          <b>{next.name}</b>
        </PetalLink>
      </article>
    );
  }

  const trail = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [["Projects", "/projects"], [p.name, `/projects/${slug}`]].map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: site + path })),
  };

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(trail) }} />
      <header className="cover" style={{ "--ar": p.ratio }}>
        <Image src={p.cover} alt="" fill sizes="(max-aspect-ratio: 3/2) 80vh, 100vw" priority />
        <div className="cover-copy">
          <h1>{p.name}</h1>
          <p>{p.place}</p>
        </div>
        {p.representative && <span className="cover-note">Representative image</span>}
      </header>

      <section className="brief wrap">
        <ScrollWords className="brief-intro">{p.intro}</ScrollWords>
        <dl className="facts" data-hinge>
          {facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
        </dl>
      </section>

      <Gallery items={p.gallery} representative={p.representative} />

      <section className="details wrap">
        <dl data-hinge>
          {p.highlights.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
        </dl>
        {p.features.length > 0 && (
          <div className="features">
            <h2>Layout features</h2>
            <ul data-hinge>{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
          </div>
        )}
      </section>

      {p.type === "Villa plots" && <div className="after-details"><PlotStudio project={p.name} /></div>}

      <Invite project={p.name} />

      <PetalLink className="next" href={`/projects/${next.slug}`} image={next.cover}>
        <span>Next project</span>
        <b>{next.name}</b>
      </PetalLink>
    </article>
  );
}
