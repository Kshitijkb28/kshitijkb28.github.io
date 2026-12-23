# Kshitij Bhardwaj — portfolio

Single-page developer portfolio with a real-time 3D hero ("Soft Stack": a tower of glowing slabs that leans, whips and spins under the pointer), scroll choreography and a mobile-first layout.

## Stack

Next.js 16 (App Router, Cache Components, Turbopack) · React 19 · TypeScript · Tailwind CSS v4 · three.js + React Three Fiber + drei (+ postprocessing on capable desktops) · GSAP (ScrollTrigger, SplitText) · motion · Lenis (desktop wheel only) · zustand.

## Run

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # static prerender of / plus generated favicon, OG image, robots and sitemap
npm run start
npm run lint
npm test             # vitest: content rules, derivations, the editor's GitHub client
npm run build:static # static export to out/ (what GitHub Pages serves)
```

Set `NEXT_PUBLIC_SITE_URL` to the deployed origin (used for canonical/Open Graph URLs and the sitemap); it falls back to `https://kshitijkb28.github.io`.

Everything on the page comes from `src/data/content.json`, which mirrors `public/Kshitij-Bhardwaj-Resume.pdf` and can be
edited on the live site (below).

## Editing the site

Open the live site with `?edit` (https://kshitijkb28.github.io/?edit). Nothing on the page links to it: visitors never see any of
this, and none of the editor's code loads for them.

1. **Sign in** with a GitHub token. The dialog links to GitHub's "new fine-grained token" page with the name, a 90-day
   expiry and the permissions filled in (**Contents: Read and write**, **Actions: Read-only** to see when a publish is
   live). Choose **Only select repositories** there and pick all three: `kshitijkb28.github.io`, `heavy` and
   `signal`. One token then edits the three sites, and signing in on one signs in on the others. The token is only
   ever sent to api.github.com and kept for that tab until you close it or sign out; the page then shows an **Edit**
   button. Tick **Remember on this device** to keep it in the browser. Every page on the github.io address shares that
   storage, so your other Pages sites could read a remembered token: leave it off on shared computers. **Sign out**,
   beside Publish, removes it.
2. **Edit.** Every section gets an Edit button. Its panel (beside the page on wide screens, a bottom sheet below) has the
   fields, and add / remove / reorder for every list. The page updates as you type: numbering, dates, the section
   counts, the stats and the line about your current role follow by themselves (with no current role it reads
   "Latest"). A field with a problem is marked where it is, and Publish waits until it is fixed. Websites (of a role or
   a project), the phone number and an education score are optional: without them the name shows as text and the button,
   the row or the score is left out. The draft is kept in the browser until you publish or discard it; the next time you
   open the editor it offers to restore it.
3. **Publish.** One commit to `main` (`content: …`, the draft as `src/data/content.json` plus a replacement résumé PDF
   if you picked one under Contact); the Pages workflow rebuilds and the edit bar says when the site is live (about two
   minutes). Every publish is a commit, so history and rollbacks are plain git. If `content.json` changed somewhere else
   in between, the editor stops before writing anything.

Each site keeps its own `content.json`: publish on each one you want to change.

What follows the content on its own: the project track (it pins on wide screens and becomes a swipe row where the cards
would not fit), the skills ribbon and rows, the share image (redrawn by the workflow) and the sitemap date.
What stays fixed: the name, and the order and labels of the sections.
Counts and lengths are capped by `LIMITS` in `src/data/contract.ts`, the sizes the layout is proven against from 320 px
up; the build checks the file with the same rules (`src/data/schema.ts`), so an invalid commit never deploys and the live
site keeps its last good version.

Without GitHub: `npm run dev`, then http://localhost:3000/?edit=demo edits a draft that cannot publish (demo mode also
works in a build made with `NEXT_PUBLIC_EDITOR_DEMO=1`, never on the deployed site).

## Verification

```bash
npm run verify:overflow  # 320 px phones to 1920 px: nothing wider than the screen, no cut-off or hidden text, 44 px tap targets, clean console
npm run verify:editor    # the editor in demo mode (a NEXT_PUBLIC_EDITOR_DEMO=1 build): every panel, live edits, restore, the longest content
npm run verify:publish   # the editor's GitHub flow against a scripted api.github.com (nothing reaches GitHub)
npm run make:og          # redraws the share image from content.json
```

The scripts drive the installed Chrome through `playwright-core` (`CHROME_PATH` overrides where it is). Serve a static
export for them with `node tools/static-serve.mjs out 3000`, or pass another URL.

Content stress tests: `src/data/fixtures/content.max.json` fills every limit and `content.min.json` keeps one of
everything. `CONTENT_FIXTURE=src/data/fixtures/content.max.json npm run build:static` builds the site from one (the
`@content` alias in `next.config.ts`); run the checks above on it.

## How the 3D hero adapts

`src/lib/device-tier.ts` picks a tier on the client (never on the server):

| tier | when | what renders |
|---|---|---|
| low | reduced motion, data saver, no WebGL2 | 12 slabs, dpr 1, no edges/post, static pose under reduced motion |
| mid | every touch device, modest laptops | 18 slabs, dpr ≤ 1.5, edges, no post |
| high | desktop with ≥ 8 GB / ≥ 6 cores | 24 slabs, dpr ≤ 2, edges, contact shadow, bloom |

A frame-time guard and drei's `PerformanceMonitor` demote at runtime if frames drop. Append `?tier=low|mid|high` to the URL to force a tier while testing. The WebGL chunk loads after the page is idle; a CSS tower paints first and on any WebGL failure. Touch: vertical drags scroll the page, horizontal drags spin the tower; arrow keys rotate it when focused.

## Project layout

```
src/app            layout (fonts, metadata, JSON-LD), page, globals.css (design tokens), icon / opengraph-image / robots / sitemap
src/components/hero       Hero section, entrance choreography, canvas wrapper, CSS fallback, HeroScene, SoftStack, Effects
src/components/nav        TopNav (desktop bar + mobile top row), TabBar (mobile bottom pill), ScrollProgress, Clock
src/components/sections   About, Experience, Projects, Stack, Education, Contact, Footer (+ subfolders)
src/components/ui         SectionHeading, Button, Chip, FlipLink, Marquee, Monogram, Toast, Grain, Cursor, BrandIcons
src/components/providers  LazyMotion + tier detection, Lenis ↔ GSAP ticker wiring
src/components/editor     the in-page editor (`?edit`), a separate chunk that visitors never load
src/data                  content.json (all the copy), contract / schema (its shape, limits and checks), view (what is derived from it)
src/lib                   device-tier, scene-state (60 Hz values), gsap registration, OG font loader
src/hooks · src/store     SSR-safe media queries, clipboard, magnetic, spotlight, scroll-to, zustand UI store
```

## Deploy

GitHub Pages (live at https://kshitijkb28.github.io): every push to `main` runs `.github/workflows/deploy.yml`, which redraws the share image from the content, builds the static export (`npm run build:static` → `out/`) and publishes it with `actions/deploy-pages`; publishing from the editor is such a push. The repository's Pages source must be "GitHub Actions". `public/.nojekyll` keeps the `_next/` folder servable.

Vercel also works with zero configuration (`npm run build`, default output).
