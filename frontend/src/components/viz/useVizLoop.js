import { useEffect, useRef } from "react";
import { gsap, prefersReduced } from "@/lib/motion";

// Shared host for the exhibit visualisations. Owns a canvas (DPR <= 1.5), and runs `draw` only while
// the canvas is on screen. Under reduced motion it draws one still frame at `stillAt` seconds.
// draw(ctx, w, h, t, colors): t is looping time in seconds; colors are read from CSS tokens.
export const useVizLoop = (draw, { stillAt = 4.2 } = {}) => {
  const ref = useRef(null);
  const fn = useRef(draw);
  fn.current = draw;

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    let w = 0;
    let h = 0;
    let visible = false;
    const readColors = () => {
      const cs = getComputedStyle(canvas.parentElement);
      const v = (n, d) => cs.getPropertyValue(n).trim() || d;
      return { tone: v("--tone", "#F0D7FF"), text: v("--text", "#FFFFEB"), muted: v("--muted", "#A8A89A"), fail: v("--fail", "#FE6042"), fix: v("--fix", "#2CCB8C"), signal: v("--signal", "#FFA946") };
    };
    let colors = readColors();
    const fit = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      if (!w || !h) return;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      frame(prefersReduced() ? stillAt : gsap.ticker.time);
    };
    const frame = (t) => {
      if (!w || !h) return;
      ctx.clearRect(0, 0, w, h);
      fn.current(ctx, w, h, t, colors);
    };
    const tick = (time) => frame(time);
    const ro = new ResizeObserver(fit);
    ro.observe(canvas);
    const onTheme = () => { colors = readColors(); frame(prefersReduced() ? stillAt : gsap.ticker.time); };
    window.addEventListener("themechange", onTheme);
    let io;
    if (!prefersReduced()) {
      io = new IntersectionObserver(([e]) => {
        if (e.isIntersecting && !visible) { visible = true; colors = readColors(); gsap.ticker.add(tick); }
        else if (!e.isIntersecting && visible) { visible = false; gsap.ticker.remove(tick); }
      });
      io.observe(canvas);
    }
    fit();
    return () => {
      gsap.ticker.remove(tick);
      io?.disconnect();
      ro.disconnect();
      window.removeEventListener("themechange", onTheme);
    };
  }, [stillAt]);

  return ref;
};

export const ease = {
  out: (x) => 1 - Math.pow(1 - x, 3),
  inOut: (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2),
  clamp: (x) => Math.min(1, Math.max(0, x)),
};
