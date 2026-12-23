#!/usr/bin/env node
/**
 * make-og.mjs — draws the share image (link previews) with the system Chrome into src/app/opengraph-image.png, 1200 × 630
 * (Next's file convention adds the meta tags), and its alt text beside it. The name, the line above it and the tools come
 * from src/data/content.json, one slab per skill group: the deploy workflow runs this before each build, so the image
 * follows what the in-page editor publishes. The fonts are the page's own, from Google Fonts like next/font's.
 * `CHROME_PATH` overrides the system Chrome (CI: /usr/bin/google-chrome).
 *
 * Usage: node scripts/make-og.mjs   (npm run make:og)
 */
import { readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { CHROME } from "./verify/chrome.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const { profile, skills, site } = JSON.parse(readFileSync(path.join(root, "src/data/content.json"), "utf8"));
const WIDTH = 1200;
const HEIGHT = 630;

const escape = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

/** The tools among the site's keywords, in the owner's order; without any, the first of every group. As many as fit one line. */
const all = new Set(skills.flatMap((g) => g.items));
const picked = site.keywords.filter((k) => all.has(k));
const tools = [];
for (const tool of picked.length ? picked : skills.map((g) => g.items[0])) {
  if ([...tools, tool].join(" · ").length > 72) break;
  tools.push(tool);
}

/** tangerine → amber → mint, top to bottom, like the tower and the Stack rows */
const colour = (t) => (t <= 0.5 ? `color-mix(in srgb, #ffb86b ${t * 200}%, #ff6b2c)` : `color-mix(in srgb, #7ef2c5 ${(t - 0.5) * 200}%, #ffb86b)`);
const slabs = skills
  .map((_, i) => {
    const c = colour(skills.length > 1 ? i / (skills.length - 1) : 0);
    return `<i style="background:${c};box-shadow:0 0 46px color-mix(in srgb, ${c} 38%, transparent);translate:${i % 2 ? 26 : 0}px 0"></i>`;
  })
  .join("");

const html = `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,200..800&family=JetBrains+Mono:wght@400;500&display=block">
<style>
  * { margin: 0; box-sizing: border-box; }
  body { width: ${WIDTH}px; height: ${HEIGHT}px; overflow: hidden; background: #0a0b0e; color: #f2f3f5; }
  main { position: absolute; inset: 0; padding: 72px; display: flex; flex-direction: column; justify-content: space-between; }
  p { font: 400 22px/1.35 "JetBrains Mono", monospace; color: #9aa0a8; }
  .eyebrow { max-width: 640px; letter-spacing: 0.08em; text-transform: uppercase; }
  h1 { width: max-content; font: 800 132px/1 "Bricolage Grotesque", sans-serif; font-variation-settings: "opsz" 14; letter-spacing: -0.04em; transform-origin: 0 50%; }
  h1 span { display: block; }
  .stack { position: absolute; right: 88px; top: 0; bottom: 60px; width: 326px; display: flex; flex-direction: column; justify-content: center; gap: 20px; rotate: -8deg; }
  .stack i { display: block; width: 300px; height: 34px; border-radius: 9px; }
</style></head><body>
<div class="stack">${slabs}</div>
<main><p class="eyebrow">${escape(profile.eyebrow)}</p>
<h1><span>${escape(profile.firstName)}</span><span>${escape(profile.lastName)}</span></h1>
<p>${escape(tools.join(" · "))}</p></main></body></html>`;

const browser = await chromium.launch({ executablePath: CHROME, headless: true, args: ["--hide-scrollbars", "--font-render-hinting=none"] });
try {
  const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT }, deviceScaleFactor: 1 });
  page.setDefaultTimeout(120_000); // a busy machine is not a failure
  await page.setContent(html, { waitUntil: "load" });
  const loaded = await page.evaluate(async () => {
    await Promise.all([document.fonts.load('800 100px "Bricolage Grotesque"'), document.fonts.load('400 22px "JetBrains Mono"')]);
    await document.fonts.ready;
    return document.fonts.check('800 100px "Bricolage Grotesque"') && [...document.fonts].some((f) => f.status === "loaded" && /Bricolage/.test(f.family));
  });
  if (!loaded) throw new Error("the page's fonts did not load");
  // a long name gets smaller instead of running into the slabs
  await page.evaluate(() => {
    const h1 = document.querySelector("h1");
    h1.style.scale = String(Math.min(1, 640 / h1.offsetWidth));
  });
  const out = path.join(root, "src/app/opengraph-image.png");
  await page.screenshot({ path: out, type: "png" });
  writeFileSync(path.join(root, "src/app/opengraph-image.alt.txt"), `${profile.name} — ${profile.role}, ${profile.location}`);
  console.log(`wrote src/app/opengraph-image.png — ${WIDTH}×${HEIGHT}, ${(statSync(out).size / 1024).toFixed(0)} KB (${tools.join(", ")})`);
} finally {
  await browser.close();
}
