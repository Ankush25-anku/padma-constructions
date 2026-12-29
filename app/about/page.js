import HingeTitle from "@/components/hinge-title";
import Image from "next/image";
import Directors from "@/components/directors";
import Invite from "@/components/invite";
import { PetalLink } from "@/components/petal-transition";
import { about, company, published, statusLabel, telHref } from "@/data/site";

export const metadata = {
  title: "About",
  description: "Padma Constructions and Developers is a Whitefield company developing villa plots and homes across east Bengaluru. Our projects, how we work, and who you will deal with.",
  alternates: { canonical: "/about" },
};

export default function About() {
  return (
    <>
      <section className="page-top wrap">
        <HingeTitle>We start with the land and stay until it feels like home</HingeTitle>
        <div>
          <p>Padma Constructions and Developers plans and develops residential land and homes in east Bengaluru, from Whitefield and Brookefield to Varthur and Malur.</p>
          <p>More than 40 acres developed and over 450 clients later, the promise is unchanged: clear paperwork, sound construction and a person you can call.</p>
        </div>
      </section>
      <div className="wide-photo"><Image src="/img/p-3.jpg" alt="Flowering beds along the main road at NVN Green Park" fill sizes="100vw" /></div>

      <section className="statement about-story wrap">
        <p>{about.lead}</p>
        <div>{about.story.map((t) => <p key={t}>{t}</p>)}</div>
      </section>

      <section className="about-work wrap">
        <h2 data-hinge="words">Where we have built so far</h2>
        <ul>
          {published.map((p) => (
            <li key={p.slug}>
              <PetalLink href={`/projects/${p.slug}`} image={p.cover}>
                <Image src={p.cover} alt="" width={640} height={Math.round(640 / p.ratio)} sizes="(max-width: 700px) 92vw, 30vw" />
                <span><b>{p.name}</b>{p.place}</span>
                <span>{p.type}{p.size ? `, ${p.size.toLowerCase()}` : ""}</span>
                <span>{statusLabel(p.status)}, {p.year}</span>
              </PetalLink>
            </li>
          ))}
        </ul>
      </section>

      <section className="about-steps">
        <div className="wrap">
          <h2 data-hinge="words">From open land to your front gate</h2>
          <ol>
            {about.steps.map(([name, text]) => <li key={name}><h3>{name}</h3><p>{text}</p></li>)}
          </ol>
        </div>
      </section>

      <Directors />

      <section className="about-ask wrap">
        <div>
          <h2 data-hinge="words">Ask to see these before you pay anyone</h2>
          <p>That includes us. These four papers tell you more than any brochure.</p>
          <dl>
            {about.ask.map(([name, text]) => <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}
          </dl>
        </div>
        <address>
          <b>{about.legalName}</b>
          <p>Company registration number (CIN)<br /><span>{about.cin}</span></p>
          <p>{company.address}</p>
          <p>{company.phones.map((n) => <a key={n} href={telHref(n)}>{n}</a>)}<a href={`mailto:${company.email}`}>{company.email.split("@")[0]}@<wbr />{company.email.split("@")[1]}</a></p>
        </address>
      </section>
      <Invite />
    </>
  );
}
