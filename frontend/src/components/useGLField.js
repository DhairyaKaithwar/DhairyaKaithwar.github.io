import { useEffect } from "react";
import { gsap, MQ } from "@/lib/motion";
import { createGL } from "@/lib/gl";

// Runs a fragment shader on `canvas` only while `wrap` is on screen. The WebGL context is created on
// entry and released on exit, so at most one field is alive at a time.
export const useGLField = (canvas, wrap, frag, { scale = 0.5, fps = 12, offset = 7, uniforms = () => ({}) } = {}) => {
  useEffect(() => {
    const el = canvas.current;
    const box = wrap.current;
    const mm = gsap.matchMedia();
    let teardown = () => {};
    mm.add({ still: MQ.reduced, live: MQ.motion }, (ctx) => {
      const still = ctx.conditions.still;
      let g = null;
      let last = 0;
      const render = (t) => g?.draw({ uT: t + offset, ...uniforms() });
      const fit = () => { g?.resize(scale, 1.5); render(gsap.ticker.time); };
      const tick = (time) => { if (time - last >= 1 / fps) { last = time; render(time); } };
      const ro = new ResizeObserver(fit);
      const start = () => {
        if (g) return;
        g = createGL(el, frag);
        if (!g) { box.classList.add("no-gl"); return; }
        box.classList.remove("no-gl");
        g.resize(scale, 1.5);
        render(still ? 4 : gsap.ticker.time);
        if (!still) gsap.ticker.add(tick);
        ro.observe(el);
      };
      const stop = () => {
        if (!g) return;
        gsap.ticker.remove(tick);
        ro.disconnect();
        g.dispose();
        g = null;
      };
      const io = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()), { rootMargin: "80px" });
      io.observe(box);
      const onTheme = () => render(still ? 4 : gsap.ticker.time);
      window.addEventListener("themechange", onTheme);
      teardown = () => { io.disconnect(); window.removeEventListener("themechange", onTheme); stop(); };
      return teardown;
    });
    return () => { mm.revert(); teardown(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
};
