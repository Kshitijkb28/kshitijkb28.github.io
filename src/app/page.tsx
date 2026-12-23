import content from "@content";
import { parseContent } from "@/data/schema";
import { deriveView } from "@/data/view";
import { Hero } from "@/components/hero/Hero";
import { About } from "@/components/sections/About";
import { Experience } from "@/components/sections/Experience";
import { Projects } from "@/components/sections/Projects";
import { Stack } from "@/components/sections/Stack";
import { Education } from "@/components/sections/Education";
import { Contact } from "@/components/sections/Contact";
import { Footer } from "@/components/sections/Footer";
import { EditSlot } from "@/components/editor/EditSlot";

/** Checked once per build: an invalid `content.json` fails here, so a bad edit never deploys (the live site keeps the last good one). */
const view = deriveView(parseContent(content));

/**
 * Each section sits in an `EditSlot`: no extra DOM; while the in-page editor is open it renders the draft instead. The
 * hero has its slot inside, around the words only, so the 3D tower keeps running while they change.
 */
export default function Home() {
  return (
    <>
      <main id="content">
        <Hero view={view} />
        <EditSlot id="about">
          <About view={view} />
        </EditSlot>
        <EditSlot id="experience">
          <Experience view={view} />
        </EditSlot>
        <EditSlot id="projects">
          <Projects view={view} />
        </EditSlot>
        <EditSlot id="stack">
          <Stack view={view} />
        </EditSlot>
        <EditSlot id="education">
          <Education meta={view.sections.education} entries={view.education} />
        </EditSlot>
        <EditSlot id="contact">
          <Contact view={view} />
        </EditSlot>
      </main>
      <EditSlot id="footer">
        <Footer profile={view.profile} links={view.links} year={view.site.year} />
      </EditSlot>
    </>
  );
}
