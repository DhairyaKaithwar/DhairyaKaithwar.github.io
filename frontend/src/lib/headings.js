import { useEffect } from "react";
import { gsap, SplitText, EASE, MQ } from "@/lib/motion";

// Section titles rise line by line from behind a mask as they scroll into view.
export const useHeadingReveals = (ref) => {
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(MQ.motion, () => {
      gsap.utils.toArray(".section-title", ref.current).forEach((el) => {
        SplitText.create(el, {
          type: "lines",
          mask: "lines",
          autoSplit: true,
          onSplit: (self) =>
            gsap.fromTo(self.lines, { yPercent: 110 }, {
              yPercent: 0,
              duration: 1,
              ease: EASE,
              stagger: 0.1,
              // Reverting at the end keeps descenders (g, y) from ever being clipped by the mask.
              onComplete: () => self.revert(),
              scrollTrigger: { trigger: el, start: "top 88%", once: true },
            }),
        });
      });
    });
    return () => mm.revert();
  }, [ref]);
};
