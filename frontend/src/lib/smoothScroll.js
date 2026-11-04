import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger, fastScroll } from "@/lib/motion";

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const useSmoothScroll = () => {
  useEffect(() => {
    if (reducedMotion()) return;
    const lenis = new Lenis({ lerp: 0.1, smoothWheel: true, anchors: { offset: -24 } });
    window.__lenis = lenis;
    if (document.documentElement.style.overflow === "hidden") lenis.stop();
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);
};

// Numbers count up once, the first time they are in view. The count only ever writes the span's own text
// node (React keeps owning the DOM), and the exact final text is always left behind: on completion, on
// cleanup, on ScrollTrigger refresh, when the page is being scrolled fast, and for numbers already scrolled past.
export const useCountUp = (ref) => {
  useEffect(() => {
    if (reducedMotion() || !ref.current) return;
    const els = [...ref.current.querySelectorAll("[data-count]")];
    const tweens = new Map();
    const settle = (el) => {
      tweens.get(el)?.kill();
      tweens.delete(el);
      if (el.firstChild) el.firstChild.nodeValue = el.dataset.count;
    };
    const io = new IntersectionObserver((entries) => {
      entries.forEach(({ isIntersecting, target }) => {
        if (!isIntersecting) return;
        io.unobserve(target);
        if (fastScroll() || target.getBoundingClientRect().bottom < 0) return settle(target);
        const final = target.dataset.count;
        const value = parseFloat(final.replace(/,/g, ""));
        const decimals = (final.split(".")[1] || "").replace(/\D/g, "").length;
        const suffix = final.replace(/[\d.,]/g, "");
        const o = { v: 0 };
        target.style.minWidth = `${target.offsetWidth}px`;
        const node = target.firstChild;
        tweens.set(target, gsap.to(o, {
          v: value,
          duration: 0.9,
          ease: "power2.out",
          onUpdate: () => {
            node.nodeValue = o.v.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix;
          },
          onComplete: () => settle(target),
          onInterrupt: () => settle(target),
        }));
      });
    }, { threshold: 0.6 });
    els.forEach((el) => io.observe(el));
    // A fast scroll in progress, or a refresh: nothing may be left mid-count.
    const onRefresh = () => tweens.forEach((_, el) => fastScroll() && settle(el));
    const velocityGuard = gsap.ticker.add(() => { if (tweens.size && fastScroll()) tweens.forEach((_, el) => settle(el)); });
    ScrollTrigger.addEventListener("refresh", onRefresh);
    return () => {
      io.disconnect();
      ScrollTrigger.removeEventListener("refresh", onRefresh);
      gsap.ticker.remove(velocityGuard);
      els.forEach(settle);
    };
  }, [ref]);
};

// Elements marked data-reveal fade up as they enter. Fallbacks guarantee nothing stays hidden if the
// trigger is skipped by a jump scroll: anything above or inside the viewport shows after each refresh,
// an IntersectionObserver shows anything that is seen, and a 1.2s timer catches whatever is still hidden in view.
export const useReveal = (ref) => {
  useEffect(() => {
    if (reducedMotion()) return;
    const items = [];
    const shown = new WeakSet();
    const show = (el, animate = true) => {
      if (shown.has(el)) return;
      shown.add(el);
      gsap.to(el, { opacity: 1, y: 0, duration: animate ? 0.32 : 0, ease: "power2.out", overwrite: "auto" });
    };
    const ctx = gsap.context(() => {
      items.push(...gsap.utils.toArray("[data-reveal]"));
      gsap.set(items, { opacity: 0, y: 16 });
      ScrollTrigger.batch(items, {
        start: "top 92%",
        once: true,
        onEnter: (batch) => { batch.forEach((el) => shown.add(el)); gsap.to(batch, { opacity: 1, y: 0, duration: 0.32, ease: "power2.out", stagger: 0.06 }); },
      });
    }, ref);
    const vh = () => window.innerHeight;
    const sweep = () => items.forEach((el) => {
      if (shown.has(el) || !el.isConnected) return;
      const r = el.getBoundingClientRect();
      if (r.top < vh() * 0.98) show(el, r.bottom > 0);
    });
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && show(e.target)), { rootMargin: "0px 0px -4% 0px" });
    items.forEach((el) => io.observe(el));
    ScrollTrigger.addEventListener("refresh", sweep);
    const timer = setInterval(sweep, 1200);
    return () => {
      clearInterval(timer);
      ScrollTrigger.removeEventListener("refresh", sweep);
      io.disconnect();
      ctx.revert();
    };
  }, [ref]);
};
