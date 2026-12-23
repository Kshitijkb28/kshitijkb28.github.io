#!/usr/bin/env node
/**
 * overflow.mjs — layout audit of the whole page in the system Chrome, from 320 px phones to wide desktops:
 *   - nothing is wider than the viewport, and no text is cut off by the box around it
 *   - every link and button is at least 44 × 44 px on phones
 *   - scrolling through reveals everything (no entrance leaves text invisible)
 *   - where the project cards pin (wide screen, mouse), every card fits between the nav bar and the bottom of the
 *     window; where they would not, the page must have fallen back to the swipe row
 *   - no console errors or warnings
 * Run it on a build of the longest allowed content too: CONTENT_FIXTURE=src/data/fixtures/content.max.json.
 *
 * Usage: node scripts/verify/overflow.mjs [url] [--viewports=390x844,1440x900] [--shots=dir]   (default http://localhost:3000)
 * `--shots` saves the full page per viewport. Exit code 1 on any failure.
 */
import { mkdirSync } from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";
import { cutText, findWide, smallTargets, unseenText } from "./audit.mjs";
import { CHROME, CHROME_ARGS, PHONE_UA, driverNote } from "./chrome.mjs";

const args = process.argv.slice(2);
const url = (args.find((a) => !a.startsWith("--")) ?? "http://localhost:3000").replace(/\/$/, "");
const only = args.find((a) => a.startsWith("--viewports="))?.slice("--viewports=".length).split(",");
const shots = args.find((a) => a.startsWith("--shots="))?.slice("--shots=".length);

/** [width, height, kind] */
const VIEWPORTS = [
  [320, 568, "phone"],
  [360, 740, "phone"],
  [390, 844, "phone"],
  [430, 932, "phone"],
  [768, 1024, "tablet"],
  [1024, 768, "desktop"],
  [1280, 720, "desktop"],
  [1366, 768, "desktop"],
  [1440, 900, "desktop"],
  [1920, 1080, "desktop"],
].filter(([w, h]) => !only || only.includes(`${w}x${h}`));
const TAP_MIN = 44;
/** slides sideways under the window by design; how its cards fit is checked below */
const PINNED_TRACK = "#projects .pin-spacer";

if (shots) mkdirSync(shots, { recursive: true });
const browser = await chromium.launch({ executablePath: CHROME, headless: true, args: CHROME_ARGS });
let failures = 0;
try {
  for (const [width, height, kind] of VIEWPORTS) {
    const touch = kind !== "desktop";
    const context = await browser.newContext({
      viewport: { width, height },
      deviceScaleFactor: 1,
      isMobile: kind === "phone",
      hasTouch: touch,
      ...(kind === "phone" ? { userAgent: PHONE_UA } : {}),
    });
    const page = await context.newPage();
    page.setDefaultTimeout(180_000); // a busy machine is not a failure: shaders alone can block a page for half a minute
    const problems = new Set();
    page.on("console", (m) => (m.type() === "error" || m.type() === "warning") && !driverNote(m.text()) && problems.add(`console ${m.type()}: ${m.text().slice(0, 200)}`));
    page.on("pageerror", (e) => problems.add(`pageerror: ${e.message}`));

    await page.goto(`${url}/?tier=low`, { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    await page.waitForTimeout(500);
    const audit = async (where, below) => {
      const size = await page.evaluate(() => [document.scrollingElement.scrollWidth, document.scrollingElement.clientWidth]);
      if (size[0] !== size[1]) problems.add(`${where}: the page is ${size[0]} px wide in a ${size[1]} px window`);
      for (const p of [...(await page.evaluate(findWide, { below, ignore: PINNED_TRACK })), ...(await page.evaluate(cutText, { below }))]) problems.add(`${where}: ${p}`);
    };
    // the hero's own entrance ends within 2.5 s; further down the entrances have not run yet
    await page.waitForTimeout(2000);
    await audit("top", height * 0.9);

    // through the page in steps, so that every entrance runs; then audit all of it
    const total = await page.evaluate(() => document.scrollingElement.scrollHeight);
    for (let y = 0; y <= total; y += Math.round(height * 0.7)) {
      // two painted frames per step: a busy machine must not jump over an entrance
      await page.evaluate((to) => new Promise((done) => (window.scrollTo(0, to), requestAnimationFrame(() => requestAnimationFrame(() => done())))), y);
      await page.waitForTimeout(90);
    }
    await page.waitForTimeout(900);
    await audit("after scrolling");
    for (const p of await page.evaluate(unseenText)) problems.add(p);
    if (kind === "phone") for (const p of await page.evaluate(smallTargets, { min: TAP_MIN })) problems.add(`tap target: ${p}`);

    // the pinned project track
    let note = "";
    if (kind === "desktop") {
      const track = await page.evaluate(() => {
        const spacer = document.querySelector("#projects .pin-spacer");
        const cards = [...document.querySelectorAll("#projects [data-tilt]")];
        if (!spacer || !cards.length) return null;
        return { top: spacer.getBoundingClientRect().top + window.scrollY, height: spacer.offsetHeight, pinned: spacer.firstElementChild.offsetHeight, tallest: Math.max(...cards.map((c) => c.offsetHeight)) };
      });
      if (!track) note = " (swipe row: the cards are too tall to pin here)";
      else {
        note = ` (pinned, tallest card ${track.tallest} px)`;
        for (const at of [0.02, 0.5, 0.98]) {
          await page.evaluate((y) => window.scrollTo(0, y), track.top + (track.height - track.pinned) * at);
          await page.waitForTimeout(1100);
          const out = await page.evaluate(() => {
            const nav = document.querySelector("[data-topbar]").firstElementChild.getBoundingClientRect().bottom;
            return [...document.querySelectorAll("#projects [data-tilt]")]
              .map((c) => ({ name: c.querySelector("h3")?.textContent, r: c.getBoundingClientRect() }))
              .filter(({ r }) => r.right > 0 && r.left < window.innerWidth && (r.top < nav - 0.5 || r.bottom > window.innerHeight + 0.5))
              .map(({ name, r }) => `${name}: ${Math.round(r.top)}…${Math.round(r.bottom)} in a ${window.innerHeight} px window`);
          });
          for (const o of out) problems.add(`pinned card off screen at ${at * 100}%: ${o}`);
          await audit(`pinned at ${at * 100}%`);
          if (shots && at === 0.5) await page.screenshot({ path: path.join(shots, `${width}x${height}-pinned.png`) });
        }
      }
    }
    if (shots) {
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(500);
      await page.screenshot({ path: path.join(shots, `${width}x${height}.png`), fullPage: true });
    }

    await context.close();
    const label = `${width}×${height}`.padEnd(10);
    if (problems.size) {
      failures++;
      console.log(`FAIL ${label} ${problems.size} problem(s)${note}`);
      for (const p of [...problems].slice(0, 30)) console.log(`       ${p}`);
    } else console.log(`ok   ${label}${note}`);
  }
} finally {
  await browser.close();
}
console.log(failures ? `\nFAILED: ${failures} of ${VIEWPORTS.length} runs` : `\nall ${VIEWPORTS.length} runs clean`);
process.exit(failures ? 1 : 0);
