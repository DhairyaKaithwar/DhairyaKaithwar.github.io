// Dev-only screenshot tool.
//   node scripts/shoot.mjs <step-name> [--only=hero,museum] [--sizes=1440x900,390x844] [--themes=light,dark]
//                          [--no-reduced] [--intro] [--url=http://localhost:3000]
// Writes to .screenshots/<step-name>/. Playwright lives in frontend/node_modules.
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const require = createRequire(join(root, "frontend", "package.json"));
const { chromium } = require("playwright");

const args = process.argv.slice(2);
const step = args.find((a) => !a.startsWith("--")) || "adhoc";
const opt = (name, fallback) => {
  const hit = args.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.split("=")[1] : fallback;
};
const URL = opt("url", "http://localhost:3000");
const only = opt("only", "") ? opt("only").split(",") : null;
const sizes = opt("sizes", "1440x900,390x844").split(",").map((s) => s.split("x").map(Number));
const themes = opt("themes", "light,dark").split(",");
const wantReduced = !args.includes("--no-reduced");
const introRun = args.includes("--intro");
const want = (n) => !only || only.includes(n);

const out = join(root, ".screenshots", step);
mkdirSync(out, { recursive: true });

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const scrollToY = async (page, y, settle = 700) => {
  await page.evaluate((v) => (window.__lenis ? window.__lenis.scrollTo(v, { immediate: true, force: true }) : window.scrollTo(0, v)), y);
  await wait(settle);
};

const absTop = (page, sel) =>
  page.evaluate((s) => {
    const el = document.querySelector(s);
    if (!el) return null;
    return el.getBoundingClientRect().top + window.scrollY;
  }, sel);

async function runConfig({ w, h, theme, reduced }) {
  const tag = `${w}x${h}-${theme}${reduced ? "-reduced" : ""}`;
  const browser = await chromium.launch();
  const ctx = await browser.newContext({
    viewport: { width: w, height: h },
    reducedMotion: reduced ? "reduce" : "no-preference",
    deviceScaleFactor: 1,
    hasTouch: w < 768,
    isMobile: w < 768,
  });
  await ctx.addInitScript(({ theme, introRun }) => {
    try {
      localStorage.setItem("theme", theme);
      if (!introRun) sessionStorage.setItem("introSeen", "1");
    } catch (e) { /* ignore */ }
  }, { theme, introRun });
  const page = await ctx.newPage();
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(String(e)));
  const shot = (name) => page.screenshot({ path: join(out, `${name}__${tag}.png`) });

  await page.goto(URL, { waitUntil: "networkidle" });
  await wait(introRun ? 0 : 2500);

  if (introRun) {
    for (const t of opt("times", "500,1500,3000,4500,6500,9000").split(",").map(Number)) {
      await wait(t - (shot.last || 0));
      shot.last = t;
      await shot(`intro-${String(t).padStart(5, "0")}ms`);
    }
  } else {
    const vh = h;
    if (want("hero")) await shot("01-hero");

    if (want("timeline")) {
      const top = await absTop(page, "#timeline");
      if (top != null) {
        const pinned = !reduced && w >= 768;
        for (let i = 0; i < 4; i++) {
          const y = pinned ? top + (0.08 + 0.84 * (i / 3)) * 4 * vh * 0.8 : top + i * vh * 0.8;
          await scrollToY(page, y, 1300);
          await shot(`02-timeline-${i + 1}`);
        }
      }
    }

    if (want("museum")) {
      const top = await absTop(page, "#museum");
      if (top != null) {
        const pinned = !reduced && w >= 1024;
        if (pinned) {
          // card i is in front at progress 0.06 + 0.88 * i / 3; pin length is 4 * 0.9 * viewport height
          for (const [label, i] of [["c1", 0], ["mid12", 0.5], ["c2", 1], ["c3", 2], ["c4", 3]]) {
            await scrollToY(page, top + (0.06 + 0.88 * (i / 3)) * 4 * 0.9 * vh, 2300);
            await shot(`03-museum-${label}`);
          }
        } else {
          const cards = await page.$$(".exhibit-card");
          let i = 1;
          for (const d of cards) {
            const y = await d.evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
            await scrollToY(page, y - vh * 0.12, 1800);
            await shot(`03-museum-card${i++}`);
          }
        }
      }
    }

    for (const [name, sel] of [["04a-work", "#work"], ["04-skills", "#skills"], ["05-achievements", "#achievements"], ["06-contact", "#contact"], ["07-footer", ".site-footer"]]) {
      if (!want(name.replace(/^[0-9]+a?-/, ""))) continue;
      const top = await absTop(page, sel);
      if (top == null) continue;
      await scrollToY(page, top, name === "05-achievements" ? 3800 : 2200);
      await shot(name);
    }
  }

  if (want("pages") && !introRun) {
    for (const path of ["/museum-of-failures/1", "/wispr"]) {
      await page.goto(URL + path, { waitUntil: "networkidle" });
      await wait(1500);
      await shot(`07-page${path.replace(/\W+/g, "-")}`);
    }
  }

  if (errors.length) console.log(`[${tag}] console errors:\n  ` + errors.join("\n  "));
  else console.log(`[${tag}] ok, no console errors`);
  await browser.close();
}

const jobs = [];
for (const [w, h] of sizes) {
  for (const theme of themes) jobs.push({ w, h, theme, reduced: false });
}
if (wantReduced && !introRun) jobs.push({ w: sizes[0][0], h: sizes[0][1], theme: "light", reduced: true });
if (introRun) jobs.length = 0, sizes.forEach(([w, h]) => themes.forEach((theme) => jobs.push({ w, h, theme, reduced: false })));

for (const j of jobs) await runConfig(j);
console.log(`Screenshots: ${out}`);
