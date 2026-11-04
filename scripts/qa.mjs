// Dev-only QA: console errors per route, CPU 4x scroll frames, keyboard reachability, contrast.
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const { chromium } = createRequire(join(root, "frontend", "package.json"))("playwright");
const URL = process.env.QA_URL || "http://localhost:3000";
const b = await chromium.launch();
const init = (t) => { localStorage.setItem("theme", t); sessionStorage.setItem("introSeen", "1"); };

// 1. console errors per route, both themes
for (const theme of ["dark", "light"]) {
  for (const path of ["/", "/museum-of-failures/1", "/museum-of-failures/2", "/museum-of-failures/3", "/museum-of-failures/4", "/wispr", "/whisper"]) {
    const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
    const errs = []; p.on("console", (m) => m.type() === "error" && errs.push(m.text())); p.on("pageerror", (e) => errs.push(String(e)));
    await p.addInitScript(init, theme);
    await p.goto(URL + path, { waitUntil: "networkidle" }); await p.waitForTimeout(1200);
    if (path === "/") { const H = await p.evaluate(() => document.documentElement.scrollHeight); for (let y = 0; y < H; y += 700) { await p.evaluate((v) => window.__lenis?.scrollTo(v, { immediate: true, force: true }), y); await p.waitForTimeout(80); } }
    console.log(`errors ${theme} ${path} -> ${p.url().replace(URL, "")}: ${errs.length ? errs.join(" | ") : "none"}`);
    await p.context().close();
  }
}

// 2. CPU 4x frame pacing while scrolling the whole home page
for (const [w, h, label] of [[1440, 900, "desktop"], [390, 844, "mobile"]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 768, hasTouch: w < 768 });
  const p = await ctx.newPage();
  const c = await ctx.newCDPSession(p); await c.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await p.addInitScript(init, "dark");
  await p.goto(URL, { waitUntil: "networkidle" }); await p.waitForTimeout(2500);
  const r = await p.evaluate(async () => {
    const H = document.documentElement.scrollHeight; const gaps = []; let last = performance.now(); let run = true;
    const f = (t) => { gaps.push(t - last); last = t; if (run) requestAnimationFrame(f); }; requestAnimationFrame(f);
    for (let y = 0; y < H; y += 50) { window.__lenis.scrollTo(y, { immediate: true, force: true }); await new Promise((r) => setTimeout(r, 16)); }
    run = false; gaps.sort((a, b) => a - b);
    const q = (x) => gaps[Math.floor(gaps.length * x)].toFixed(1);
    return { frames: gaps.length, median: q(0.5), p95: q(0.95), p99: q(0.99), over50ms: gaps.filter((g) => g > 50).length };
  });
  console.log(`cpu4x ${label}`, JSON.stringify(r));
  await ctx.close();
}

// 3. keyboard: tab through the home page, list what receives focus and whether focus is visible
{
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  await p.addInitScript(init, "dark");
  await p.goto(URL, { waitUntil: "networkidle" }); await p.waitForTimeout(1500);
  const seen = new Map(); const noRing = [];
  for (let i = 0; i < 90; i++) {
    await p.keyboard.press("Tab"); await p.waitForTimeout(40);
    const a = await p.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return null; const cs = getComputedStyle(e); const r = e.getBoundingClientRect(); const bs = cs.boxShadow; return { tag: e.tagName.toLowerCase(), cls: (e.className && e.className.toString().split(" ")[0]) || "", text: (e.getAttribute("aria-label") || e.textContent || "").trim().slice(0, 28), ring: cs.outlineStyle !== "none" && cs.outlineWidth !== "0px", shadow: bs !== "none", hidden: r.width === 0 }; });
    if (!a) continue; const k = `${a.tag}.${a.cls}|${a.text}`; if (!seen.has(k)) { seen.set(k, a); if (!a.ring && !a.shadow) noRing.push(k); }
  }
  console.log("keyboard stops:", seen.size); console.log([...seen.keys()].join("\n"));
  console.log("no visible focus style:", noRing.length ? noRing.join(" ; ") : "none");
}

// 4. contrast: text colours vs the page background, both themes
for (const theme of ["dark", "light"]) {
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  await p.addInitScript(init, theme);
  await p.goto(URL, { waitUntil: "networkidle" }); await p.waitForTimeout(1200);
  const res = await p.evaluate(() => {
    const parse = (s) => { const m = s.match(/[\d.]+/g).map(Number); return { r: m[0], g: m[1], b: m[2], a: m[3] ?? 1 }; };
    const lum = ({ r, g, b }) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
    const bgOf = (el) => { let e = el; let acc = parse(getComputedStyle(document.body).backgroundColor); const chain = []; while (e) { const c = parse(getComputedStyle(e).backgroundColor); if (c.a > 0) chain.push(c); e = e.parentElement; } let base = { r: 14, g: 14, b: 13 }; const body = parse(getComputedStyle(document.body).backgroundColor); if (body.a > 0) base = body; for (const c of chain.reverse()) base = { r: c.r * c.a + base.r * (1 - c.a), g: c.g * c.a + base.g * (1 - c.a), b: c.b * c.a + base.b * (1 - c.a) }; return base; };
    const ratio = (fg, bg) => { const a = lum(fg), b = lum(bg); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); };
    const out = []; const seen = new Set();
    for (const el of document.querySelectorAll("h1,h2,h3,p,li,a,button,span,dd,dt")) {
      if (!el.childNodes.length || ![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
      const cs = getComputedStyle(el); if (cs.visibility === "hidden" || +cs.opacity === 0) continue; const r = el.getBoundingClientRect(); if (!r.width) continue;
      const fg = parse(cs.color); const bg = bgOf(el); const eff = { r: fg.r * fg.a + bg.r * (1 - fg.a), g: fg.g * fg.a + bg.g * (1 - fg.a), b: fg.b * fg.a + bg.b * (1 - fg.a) };
      const size = parseFloat(cs.fontSize); const large = size >= 24 || (size >= 18.66 && +cs.fontWeight >= 700); const need = large ? 3 : 4.5; const cr = ratio(eff, bg);
      const key = `${el.className}|${cs.color}`; if (cr < need && !seen.has(key)) { seen.add(key); out.push(`${cr.toFixed(2)} (<${need}) ${el.tagName.toLowerCase()}.${String(el.className).split(" ")[0]} "${el.textContent.trim().slice(0, 26)}"`); }
    }
    return out;
  });
  console.log(`contrast ${theme}: ${res.length ? "\n  " + res.join("\n  ") : "all sampled pairs pass"}`);
}
await b.close();
