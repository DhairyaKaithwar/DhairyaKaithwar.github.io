import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger, EASE, prefersReduced, fastScroll } from "@/lib/motion";

const CYCLE = "01234567890123456789".split(""); // two turns, so each digit spins past a full cycle

// Digits roll like an odometer when the number scrolls into view. Non-digits stay put.
export const Odometer = ({ value, delay = 0 }) => {
  const root = useRef(null);
  const reduced = prefersReduced();

  useEffect(() => {
    if (reduced) return;
    const el = root.current;
    const strips = el.querySelectorAll(".odo-strip");
    const final = (s) => -((10 + Number(s.dataset.digit)) / 20) * 100;
    // Leave every digit on its real value: on completion, on cleanup, and on a fast scroll.
    const settle = () => { gsap.killTweensOf(strips); gsap.set(strips, { yPercent: (i, t) => final(t) }); };
    const st = ScrollTrigger.create({
      trigger: el,
      start: "top 88%",
      once: true,
      onEnter: () => {
        if (fastScroll()) return settle();
        strips.forEach((s, k) => {
          gsap.to(s, { yPercent: final(s), duration: 1.2 + k * 0.12, delay, ease: EASE, onInterrupt: settle });
        });
      },
    });
    const guard = gsap.ticker.add(() => { if (fastScroll() && gsap.isTweening(strips)) settle(); });
    return () => {
      st.kill();
      gsap.ticker.remove(guard);
      settle();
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
