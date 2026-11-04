import { useEffect, useRef } from "react";
import { gsap } from "@/lib/motion";

const STRIP = "0123456789".split("");

// When `scrubbed`, the parent drives the strips from scroll progress (odometer); no timer tween here.
export const YearRoller = ({ digits, scrubbed }) => {
  const ref = useRef(null);
  useEffect(() => {
    if (scrubbed) return;
    const strips = ref.current.querySelectorAll(".roller-strip");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    digits.split("").forEach((d, i) => {
      gsap.to(strips[i], { yPercent: -Number(d) * 10, duration: still ? 0 : 0.9, ease: "soft", delay: still ? 0 : i * 0.09, overwrite: true });
    });
  }, [digits, scrubbed]);

  return (
    <div ref={ref} className="roller" data-testid="timeline-year-roller" aria-label={digits} role="img">
      {digits.split("").map((_, i) => (
        <span key={i} className="roller-col" aria-hidden="true">
          <span className="roller-strip">
            {STRIP.map((n) => <span key={n}>{n}</span>)}
          </span>
        </span>
      ))}
    </div>
  );
};
