import DayCarousel from "@/components/day-carousel";
import Statement from "@/components/statement";
import VillaBuild from "@/components/villa-build";
import ProjectPrism from "@/components/project-prism";
import WorldTeaser from "@/components/world-teaser";
import PlotStudio from "@/components/plot-studio";
import Doors from "@/components/doors";
import ServicesStack from "@/components/services-stack";
import Testimonials from "@/components/testimonials";
import Directors from "@/components/directors";
import Invite from "@/components/invite";

export default function Home() {
  return (
    <>
      <DayCarousel />
      <Statement />
      <VillaBuild />
      <ProjectPrism />
      <WorldTeaser />
      <PlotStudio />
      <Doors />
      <ServicesStack />
      <Testimonials />
      <Directors />
      <Invite />
    </>
  );
}
