// One place for the site's motion language: plugins, ease, timings, media queries.
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CustomEase } from "gsap/CustomEase";
import { SplitText } from "gsap/SplitText";
import { Flip } from "gsap/Flip";
import { Observer } from "gsap/Observer";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";

gsap.registerPlugin(ScrollTrigger, CustomEase, SplitText, Flip, Observer, DrawSVGPlugin);

// Signature ease: soft expo-out. Registered once under the name "soft".
CustomEase.create("soft", "0.32,0.72,0,1");

export const EASE = "soft";

export const DUR = {
  hover: 0.25,
  reveal: 0.8,
  slow: 1.1,
};

export const STAGGER = { tight: 0.06, base: 0.08, loose: 0.1 };

export const MQ = {
  reduced: "(prefers-reduced-motion: reduce)",
  motion: "(prefers-reduced-motion: no-preference)",
  finePointer: "(hover: hover) and (pointer: fine)",
  desktop: "(min-width: 768px)",
  desktopMotion: "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
};

export const prefersReduced = () => window.matchMedia(MQ.reduced).matches;
export const isFinePointer = () => window.matchMedia(MQ.finePointer).matches;

// True while the page is being scrolled fast (jump scrolls, flicks). Decorative decodes and count-ups
// skip their animation then and write the final text straight away.
let lastY = 0;
let jumpUntil = 0;
// Tracks big per-frame scroll jumps (immediate scrollTo, flicks) that Lenis reports as zero velocity.
gsap.ticker.add(() => {
  const y = window.scrollY;
  if (Math.abs(y - lastY) > 350) jumpUntil = performance.now() + 500;
  lastY = y;
});
export const fastScroll = () => Math.abs(window.__lenis?.velocity || 0) > 120 || performance.now() < jumpUntil;

const GLYPHS = "01+/<>_";

// Every running decode registers here so a theme switch, a reduced-motion change or a hidden tab can
// settle them all on their final text at once.
const active = new Set();
export const settleDecodes = () => { [...active].forEach((d) => d.kill()); };
if (typeof window !== "undefined") {
  window.addEventListener("themechange", settleDecodes);
  document.addEventListener("visibilitychange", settleDecodes);
  window.matchMedia(MQ.reduced).addEventListener("change", settleDecodes);
}

// Decode `el`'s text into `finalText` over ~0.6s. It only ever writes the element's own text node (never
// replaces it), so React keeps owning the DOM, and it ALWAYS leaves the final text behind: on completion,
// on kill, and immediately when reduced motion or a fast scroll is in play.
export const decode = (el, finalText, { duration = 0.6, delay = 0 } = {}) => {
  let node = el.firstChild;
  if (!node || node.nodeType !== 3) {
    node = document.createTextNode("");
    el.textContent = "";
    el.appendChild(node);
  }
  const settle = () => { node.nodeValue = finalText; };
  if (prefersReduced() || fastScroll()) {
    settle();
    return { kill: settle };
  }
  const state = { p: 0 };
  let handle;
  const finish = () => { active.delete(handle); settle(); };
  const tween = gsap.to(state, {
    p: 1, duration, delay, ease: "none",
    onUpdate: () => {
      const keep = Math.floor(state.p * finalText.length);
      let out = finalText.slice(0, keep);
      for (let i = keep; i < finalText.length; i++) {
        const ch = finalText[i];
        out += ch === " " || ch === "\u2014" ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      }
      node.nodeValue = out;
    },
    onComplete: finish,
    onInterrupt: finish,
  });
  handle = { kill: () => { tween.kill(); finish(); } };
  active.add(handle);
  return handle;
};

export { gsap, ScrollTrigger, SplitText, Flip, Observer };
