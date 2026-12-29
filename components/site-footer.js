import Link from "next/link";
import Bloom from "./bloom";
import { company, statuses, telHref } from "@/data/site";

export default function SiteFooter() {
  return (
    <footer className="footer">
      <Bloom><p className="footer-line" data-hinge="words">{company.tagline}</p></Bloom>
      <div className="footer-grid" data-hinge>
        <img className="footer-logo" src="/img/logo-full.svg" width="274" height="334" alt="Padma, building dreams together" loading="lazy" />
        <div>
          <h2>Visit</h2>
          <address>{company.address}</address>
        </div>
        <div>
          <h2>Talk to us</h2>
          <ul>
            {company.phones.map((p) => <li key={p}><a href={telHref(p)}>{p}</a></li>)}
            <li><a href={`mailto:${company.email}`}>{company.email}</a></li>
          </ul>
        </div>
        <div>
          <h2>Projects</h2>
          <ul>
            {statuses.map((s) => <li key={s.id}><Link href={`/projects?status=${s.id}`}>{s.label}</Link></li>)}
          </ul>
        </div>
      </div>
      <div className="footer-base">
        <span>&copy; {new Date().getFullYear()} {company.name}</span>
        <span>Designed by <a href="https://rctechbox.com" target="_blank" rel="noopener noreferrer">RCTechBox</a></span>
      </div>
    </footer>
  );
}
