import HingeTitle from "@/components/hinge-title";
import Enquiry from "@/components/enquiry";
import { company, office, telHref } from "@/data/site";

export const metadata = {
  title: "Contact",
  description: "Pick a day to see a site, ask a question on WhatsApp, or visit our Whitefield office.",
  alternates: { canonical: "/contact" },
};

export default function Contact() {
  return (
    <>
      <section className="contact wrap">
        <div>
          <HingeTitle>Plan a site visit</HingeTitle>
          <p>Pick a project and a day. We will reply to confirm the time and where to meet.</p>
          <dl data-hinge>
            <div><dt>Phone</dt>{company.phones.map((p) => <dd key={p}><a href={telHref(p)}>{p}</a></dd>)}</div>
            <div><dt>Email</dt><dd><a href={`mailto:${company.email}`}>{company.email}</a></dd></div>
            <div><dt>Office</dt><dd>{company.address}</dd><dd><a href={office.directions} target="_blank" rel="noopener noreferrer">Get directions</a></dd></div>
          </dl>
        </div>
        <Enquiry />
      </section>
      <iframe
        className="map"
        title="Map to our Whitefield office"
        loading="lazy"
        src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3887.8141128193292!2d77.7557274!3d12.9837382!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bae0fcc7b42a113%3A0xc359101fe9fdb000!2sKEERTHI%20%26%20CO!5e0!3m2!1sen!2sin!4v1734589241887!5m2!1sen!2sin"
      />
    </>
  );
}
