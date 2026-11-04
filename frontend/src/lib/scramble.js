import { useEffect } from "react";
import { gsap, ScrollTrigger, MQ, scrambleIn } from "@/lib/motion";

// Elements marked data-scramble decode once when they enter the viewport. Static with reduced motion.
export const useScrambleLabels = (ref) => {
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(MQ.motion, () => {
      const triggers = gsap.utils.toArray("[data-scramble]", ref.current).map((el) => {
        const text = el.textContent;
        el.style.minWidth = `${el.offsetWidth}px`;
        return ScrollTrigger.create({
          trigger: el,
          start: "top 94%",
          once: true,
          onEnter: () => scrambleIn(el, { onComplete: () => { el.textContent = text; } }),
        });
      });
      return () => triggers.forEach((t) => t.kill());
    });
    return () => mm.revert();
  }, [ref]);
};
