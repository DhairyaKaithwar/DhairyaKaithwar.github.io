import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger, MQ } from "@/lib/motion";

const ROW = 120;

// A faint 12-column blueprint grid behind the whole page. It drifts with scroll and the cursor
// "torch" brightens it locally. Only transforms move; the torch is a mask on a single fixed layer.
export const BlueprintGrid = () => {
  const base = useRef(null);
  const hot = useRef(null);
  const mask = useRef(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(MQ.motion, () => {
      const layers = [base.current, hot.current];
      const set = (y) => gsap.set(layers, { y });
      const st = ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: (self) => set(-((self.scroll() * 0.12) % ROW)),
      });
      return () => { st.kill(); set(0); };
    });
    mm.add(`${MQ.finePointer} and ${MQ.motion}`, () => {
      const el = mask.current;
      let raf = 0;
      let px = -999;
      let py = -999;
      const paint = () => {
        raf = 0;
        el.style.setProperty("--tx", `${px}px`);
        el.style.setProperty("--ty", `${py}px`);
      };
      const move = (e) => {
        px = e.clientX;
        py = e.clientY;
        if (!raf) raf = requestAnimationFrame(paint);
      };
      window.addEventListener("pointermove", move, { passive: true });
      return () => {
        window.removeEventListener("pointermove", move);
        cancelAnimationFrame(raf);
      };
    });
    return () => mm.revert();
  }, []);

  return (
    <div className="bp-grid" aria-hidden="true">
      <div ref={base} className="bp-lines" />
      <div ref={mask} className="bp-torch">
        <div ref={hot} className="bp-lines bp-hot" />
      </div>
    </div>
  );
};

// Small "+" marks for panel corners.
export const Crosshairs = () => (
  <>
    <i className="xh xh-tl" aria-hidden="true" />
    <i className="xh xh-tr" aria-hidden="true" />
    <i className="xh xh-bl" aria-hidden="true" />
    <i className="xh xh-br" aria-hidden="true" />
  </>
);
