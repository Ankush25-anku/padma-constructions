import ProjectPrism from "@/components/project-prism";
import ProjectMap from "@/components/project-map";
import { statuses } from "@/data/site";

export const metadata = {
  title: "Projects",
  description: "Ongoing, upcoming and completed villa plots and homes in Whitefield, Varthur, Brookefield, Malur and Hoskote, on one map.",
  alternates: { canonical: "/projects" },
};

export default async function ProjectsPage({ searchParams }) {
  const { status } = await searchParams;
  const initial = statuses.some((s) => s.id === status) ? status : statuses[0].id;
  return (
    <>
      <ProjectPrism key={initial} initial={initial} level="h1" />
      <section className="index wrap">
        <h2 data-hinge="words">Where to find us</h2>
        <ProjectMap />
      </section>
    </>
  );
}
