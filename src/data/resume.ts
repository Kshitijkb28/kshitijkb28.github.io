/**
 * Portfolio content for the layout, the navigation and the generated routes. Every fact lives in `src/data/content.json`
 * (`@content`), the single source of truth that the in-page editor changes; this module is a typed view of it through
 * `deriveView`. The sections get theirs from `src/app/page.tsx`, which is also where an invalid file fails the build
 * (`parseContent`), so a bad edit never deploys.
 */
import content from "@content";
import { deriveView } from "./view";

export { content };

const view = deriveView(content);

export const SITE = view.site;
export const profile = view.profile;
export const links = view.links;
export const allSkills: string[] = Array.from(new Set(view.skills.flatMap((g) => g.items)));

/** Desktop top-nav links. */
export const navLinks = [
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "stack", label: "Stack" },
  { id: "contact", label: "Contact" },
] as const;

/** Mobile bottom tab bar (5 items, thumb reach). */
export const tabs = [
  { id: "top", label: "Home", icon: "home" },
  { id: "about", label: "About", icon: "user" },
  { id: "experience", label: "Exp.", icon: "briefcase" },
  { id: "projects", label: "Projects", icon: "layers" },
  { id: "contact", label: "Contact", icon: "mail" },
] as const;

/** Sections that have no tab map to the nearest one. */
export const tabForSection: Record<string, string> = {
  top: "top",
  about: "about",
  experience: "experience",
  projects: "projects",
  stack: "projects",
  education: "contact",
  contact: "contact",
};

/** The slab colour ramp shared by the hero tower, skills rows, monogram ring, progress bar and favicon. */
export const ramp = {
  tangerine: "#FF6B2C",
  amber: "#FFB86B",
  mint: "#7EF2C5",
} as const;
