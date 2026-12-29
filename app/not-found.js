import Link from "next/link";

export default function NotFound() {
  return (
    <section className="page-top wrap">
      <h1>This page has moved or never existed</h1>
      <div><p>All of our projects are listed in one place.</p><Link className="text-link" href="/projects">See our projects</Link></div>
    </section>
  );
}
