import Image from "next/image";
import CareersDesk from "@/components/careers-desk";
import HingeTitle from "@/components/hinge-title";

export const metadata = {
  title: "Careers",
  description: "Work with Padma Constructions and Developers in Whitefield, Bengaluru. See open roles, or send us your details on WhatsApp or by email.",
  alternates: { canonical: "/careers" },
};

export default function Careers() {
  return (
    <>
      <section className="page-top wrap">
        <HingeTitle>Build something you can drive past for years</HingeTitle>
        <div>
          <p>Roads, drains, plots and homes across east Bengaluru. The work is real, and so is the dust.</p>
          <p>We are a small company in Whitefield, so you will know the people who make the decisions.</p>
        </div>
      </section>
      <div className="wide-photo"><Image src="/img/nanasu-village.jpg" alt="Main road and clubhouse at Nanasu Village" fill sizes="100vw" /></div>
      <CareersDesk />
    </>
  );
}
