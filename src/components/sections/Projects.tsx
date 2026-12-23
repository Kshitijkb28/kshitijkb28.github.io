import type { ReactNode } from "react";
import type { SiteView } from "@/data/view";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ProjectsShowcase } from "./projects/ProjectsShowcase";

/**
 * "03 / Projects" — Selected work.
 * Server component: static shell + heading; the showcase (pinned horizontal scroll on
 * desktop-fine, native snap carousel everywhere else) is a client child.
 */
export function Projects({ view, action }: { view: SiteView; action?: ReactNode }) {
  return (
    <section id="projects" data-section="projects" aria-labelledby="projects-title" className="py-20 md:py-28 lg:py-36">
      <div className="container-x">
        <SectionHeading meta={view.sections.projects} action={action} />
        <ProjectsShowcase projects={view.projects} />
      </div>
    </section>
  );
}
