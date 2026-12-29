import HingeTitle from "@/components/hinge-title";
import Image from "next/image";
import Directors from "@/components/directors";
import Invite from "@/components/invite";

export const metadata = {
  title: "About",
  description: "Who we are, what we have developed in east Bengaluru, and the people you will deal with.",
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
      <Directors />
      <Invite />
    </>
  );
}
