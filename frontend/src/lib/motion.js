// One place for the site's motion language: plugins, ease, timings, media queries.
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CustomEase } from "gsap/CustomEase";
import { SplitText } from "gsap/SplitText";
import { Flip } from "gsap/Flip";
import { Observer } from "gsap/Observer";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";

gsap.registerPlugin(ScrollTrigger, CustomEase, SplitText, Flip, Observer, ScrambleTextPlugin, DrawSVGPlugin);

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

// Mono labels decode once as they enter (0.6s). The final text is always the real text.
export const scrambleIn = (el, vars = {}) => {
  const text = el.textContent;
  return gsap.fromTo(
    el,
    { scrambleText: { text: "", chars: "01+/<>_", speed: 1 } },
    { duration: 0.6, ease: "none", scrambleText: { text, chars: "01+/<>_", speed: 0.8, revealDelay: 0.1 }, ...vars },
  );
};

export { gsap, ScrollTrigger, SplitText, Flip, Observer };
