import type { SiteView } from "@/data/view";
import { EditSlot } from "@/components/editor/EditSlot";
import { HeroCanvas } from "./HeroCanvas";
import { HeroIntro } from "./HeroIntro";
import { HeroText } from "./HeroText";

/**
 * Hero: server-rendered text (the H1 is the LCP element) + the Soft Stack 3D tower.
 * Phones: tower slot on top (clamp(240px, 42svh, 360px)), text in flow, section may grow past 100svh.
 * Desktop: 7/5 grid, tower on the right. Only the text sits in an `EditSlot`: the tower keeps its WebGL context while editing.
 */
export function Hero({ view }: { view: SiteView }) {
  return (
    <section id="top" data-section="top" aria-labelledby="hero-title" className="relative overflow-x-clip">
      <HeroIntro>
        <div
          className="container-x relative flex min-h-screen-safe flex-col lg:grid lg:grid-cols-12 lg:items-center lg:gap-8"
          style={{
            paddingTop: "calc(76px + env(safe-area-inset-top, 0px))",
            paddingBottom: "calc(40px + env(safe-area-inset-bottom, 0px))",
          }}
        >
          <div
            data-hero-canvas-slot
            className="relative h-[clamp(240px,42svh,360px)] w-full shrink-0 lg:order-2 lg:col-span-5 lg:h-[min(78vh,760px)]"
          >
            <HeroCanvas />
          </div>

          <EditSlot id="hero">
            <HeroText view={view} />
          </EditSlot>

          <div
            className="pointer-events-none absolute bottom-7 left-[var(--gutter)] hidden items-center gap-3 lg:flex"
            aria-hidden="true"
            data-hero-secondary
          >
            <span className="label-mono text-muted">scroll</span>
            <span className="block h-10 w-px overflow-hidden bg-line">
              <span className="animate-cue block h-full w-full bg-tangerine" />
            </span>
          </div>
        </div>
      </HeroIntro>
    </section>
  );
}
