/**
 * What the editor needs from the page it runs on. The three portfolio sites carry the same editor; this file,
 * `preview.tsx`, the first block of `editor.module.css` and `src/lib/editor-site.ts` are what differs between them.
 */
import type { Latest } from "@/data/view";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { ScrollTrigger } from "@/lib/gsap";

/** Once, when edit mode opens. Nothing to stop here: previewed sections render without entrances (`PreviewContext`). */
export function onEditStart(): void {}

/** Shortly after the page's height changed (an edit, the panel opening): the scroll-linked animations are measured again. */
export function onLayoutChange(): void {
  ScrollTrigger.refresh();
}

/** Wide enough for the side panel beside the page (globals.css makes room for it); below, the form is a bottom sheet. */
export function useSidePanel(): boolean {
  return useMediaQuery("(min-width: 80rem)");
}

/** The lines of the forms that speak of this site. */
export const NOTES = {
  name: (name: string) => `The name “${name}” and the KB mark stay as they are.`,
  latest: (...[{ label, role, company }]: [latest: Latest, line: string]) => `“${label} · ${role} @ ${company}” under the intro and in this section comes from Experience by itself.`,
  experience: "Newest first. Numbering, dates and the heading’s count update by themselves.",
  projects: (max: number) => `Up to ${max}. On a wide screen the cards slide sideways as you scroll; when a card is too tall for that, they become a swipe row by themselves.`,
  initial: "Card letter",
  stack: "One row per group, top to bottom; each group adds a slab to the stack beside the rows.",
  city: "Beside the clock, in the footer and for search results.",
  timezone: "Drives the live clock in the top bar and the footer.",
} as const;
