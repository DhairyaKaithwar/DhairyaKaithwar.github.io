import { useEffect, useRef } from "react";
import { gsap, MQ } from "@/lib/motion";

const TARGETS = "a, button, [role='button'], .door-leaf, .chip-btn, .stat-tile";

// A small follower dot (desktop, fine pointer, motion allowed). It grows over links and doors.
export const Cursor = () => {
  const dot = useRef(null);
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(`${MQ.finePointer} and ${MQ.motion}`, () => {
      const el = dot.current;
      document.documentElement.classList.add("has-cursor-dot");
      gsap.set(el, { xPercent: -50, yPercent: -50, opacity: 0, scale: 1 });
      const x = gsap.quickTo(el, "x", { duration: 0.35, ease: "power3.out" });
      const y = gsap.quickTo(el, "y", { duration: 0.35, ease: "power3.out" });
      let shown = false;
      const move = (e) => {
        x(e.clientX);
        y(e.clientY);
        if (!shown) {
          shown = true;
          gsap.set(el, { x: e.clientX, y: e.clientY });
          gsap.to(el, { opacity: 1, duration: 0.3 });
        }
      };
      const over = (e) => {
        const t = e.target.closest?.(TARGETS);
        const door = t && t.classList.contains("door-leaf");
        gsap.to(el, { scale: t ? (door ? 4.2 : 2.6) : 1, duration: 0.3, ease: "power3.out", overwrite: "auto" });
      };
      const leave = () => { shown = false; gsap.to(el, { opacity: 0, duration: 0.2 }); };
      window.addEventListener("pointermove", move, { passive: true });
      window.addEventListener("pointerover", over, { passive: true });
      document.documentElement.addEventListener("pointerleave", leave);
      return () => {
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerover", over);
        document.documentElement.removeEventListener("pointerleave", leave);
        document.documentElement.classList.remove("has-cursor-dot");
        gsap.set(el, { clearProps: "all" });
      };
    });
    return () => mm.revert();
  }, []);
  return <div ref={dot} className="cursor-dot" aria-hidden="true" />;
};
