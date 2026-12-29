import HingeTitle from "@/components/hinge-title";
import Invite from "@/components/invite";
import ServicesStack from "@/components/services-stack";

export const metadata = {
  title: "Services",
  description: "How Padma Constructions studies, plans and builds residential projects in east Bengaluru.",
  alternates: { canonical: "/services" },
};

export default function Services() {
  return (
    <>
      <section className="page-top wrap">
        <HingeTitle>From an open field to a finished address</HingeTitle>
        <div><p>We plan, develop and build residential projects. This is how we approach each one.</p></div>
      </section>
      <ServicesStack heading="How we approach a project" />
      <Invite />
    </>
  );
}
