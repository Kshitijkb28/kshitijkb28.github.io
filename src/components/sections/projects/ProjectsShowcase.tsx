"use client";

import { useState, useSyncExternalStore } from "react";
import type { ViewProject } from "@/data/view";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useStill } from "@/hooks/useStill";
import { MQ } from "@/lib/gsap";
import { ProjectsCarousel } from "./ProjectsCarousel";
import { ProjectsPinned, type RoomNeeded } from "./ProjectsPinned";

/** Window size as a store, settled 150 ms after the last resize event. */
const onSettledResize = (notify: () => void) => {
  let timer = 0;
  const onResize = () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(notify, 150);
  };
  window.addEventListener("resize", onResize);
  return () => {
    window.clearTimeout(timer);
    window.removeEventListener("resize", onResize);
  };
};
const windowSize = () => `${window.innerWidth}x${window.innerHeight}`;
const serverSize = () => "0x0";

/**
 * Picks the layout. The carousel is the SSR / hydration default (phones are the primary target);
 * once hydrated, ≥1024px + fine pointer + motion-ok gets the pinned horizontal track.
 * `useMediaQuery` is SSR-safe (false on the server and during hydration), so the first client render matches the server HTML.
 *
 * A pinned track cannot scroll vertically, so a card taller than the screen would lose its bottom: when the track
 * reports it needs more height than the window has, the carousel (which scrolls with the page) takes over until the
 * window is tall enough or its width changes. The editor's preview always shows the carousel.
 */
export function ProjectsShowcase({ projects }: { projects: readonly ViewProject[] }) {
  const desktopFine = useMediaQuery(MQ.desktopFine);
  const still = useStill();
  const [needed, setNeeded] = useState<RoomNeeded | null>(null);
  const [width, height] = useSyncExternalStore(onSettledResize, windowSize, serverSize).split("x").map(Number);
  const tooTall = needed !== null && needed.width === width && height < needed.height;
  return desktopFine && !still && !tooTall ? <ProjectsPinned projects={projects} onTooTall={setNeeded} /> : <ProjectsCarousel projects={projects} />;
}
