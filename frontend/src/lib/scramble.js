import { useEffect } from "react";
import { gsap, ScrollTrigger, MQ, decode } from "@/lib/motion";

// Elements marked data-scramble decode once when they enter the viewport. Static with reduced motion.
// The final text is always restored, even if the section is scrolled past or the page unmounts mid-decode.
export const useScrambleLabels = (ref) => {
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(MQ.motion, () => {
      const runs = [];
      const triggers = gsap.utils.toArray("[data-scramble]", ref.current).map((el) => {
        const text = el.textContent;
        el.style.minWidth = `${el.offsetWidth}px`;
        return ScrollTrigger.create({
          trigger: el,
          start: "top 94%",
          once: true,
          onEnter: () => runs.push(decode(el, text)),
        });
      });
      return () => {
        triggers.forEach((t) => t.kill());
        runs.forEach((r) => r.kill());
      };
    });
    return () => mm.revert();
  }, [ref]);
};
