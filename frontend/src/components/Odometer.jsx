import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger, EASE, prefersReduced } from "@/lib/motion";

const CYCLE = "01234567890123456789".split(""); // two turns, so each digit spins past a full cycle

// Digits roll like an odometer when the number scrolls into view. Non-digits stay put.
export const Odometer = ({ value, delay = 0 }) => {
  const root = useRef(null);
  const reduced = prefersReduced();

  useEffect(() => {
    if (reduced) return;
    const el = root.current;
    const strips = el.querySelectorAll(".odo-strip");
    const st = ScrollTrigger.create({
      trigger: el,
      start: "top 88%",
      once: true,
      onEnter: () => {
        strips.forEach((s, k) => {
          const d = Number(s.dataset.digit);
          gsap.to(s, { yPercent: -((10 + d) / 20) * 100, duration: 1.5 + k * 0.14, delay, ease: EASE });
        });
      },
    });
    return () => {
      st.kill();
      gsap.killTweensOf(strips);
      gsap.set(strips, { clearProps: "transform" });
    };
  }, [value, delay, reduced]);

  if (reduced) return <span>{value}</span>;
  return (
    <span ref={root} className="odo" role="img" aria-label={value}>
      {value.split("").map((ch, i) =>
        /\d/.test(ch) ? (
          <span key={i} className="odo-col" aria-hidden="true">
            <span className="odo-strip" data-digit={ch}>
              {CYCLE.map((c, k) => <span key={k}>{c}</span>)}
            </span>
          </span>
        ) : (
          <span key={i} className="odo-static" aria-hidden="true">{ch}</span>
        )
      )}
    </span>
  );
};
