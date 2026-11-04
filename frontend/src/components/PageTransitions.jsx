import { useEffect, useLayoutEffect, useRef } from "react";
import { useLocation, useNavigate, useNavigationType } from "react-router-dom";
import { gsap, ScrollTrigger, prefersReduced } from "@/lib/motion";

// A green curtain wipes up between pages. Scroll is restored when going back.
export const PageTransitions = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const type = useNavigationType();
  const curtain = useRef(null);
  const positions = useRef(new Map());
  const pending = useRef(false);
  const shownKey = useRef(location.key); // the page already on screen (first load or reload)
  const here = useRef(location);
  here.current = location;

  useEffect(() => {
    window.history.scrollRestoration = "manual";
  }, []);

  // Intercept in-app links that change page; hash-only links and external links keep default behaviour.
  useEffect(() => {
    const onClick = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest?.("a[href]");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === here.current.pathname) return;
      e.preventDefault();
      positions.current.set(here.current.key, window.scrollY);
      const to = url.pathname + url.search + url.hash;
      if (prefersReduced()) {
        navigate(to);
        return;
      }
      window.__lenis?.stop();
      gsap.fromTo(
        curtain.current,
        { yPercent: 112, display: "block" },
        { yPercent: 0, duration: 0.75, ease: "power3.inOut", onComplete: () => { pending.current = true; navigate(to); } },
      );
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [navigate]);

  // A new page is in place: restore or reset scroll, then lift the curtain.
  useLayoutEffect(() => {
    // Same page as before (first load, reload, or React StrictMode re-running this effect): no curtain.
    if (shownKey.current === location.key) return;
    shownKey.current = location.key;
    const el = curtain.current;
    const cover = !pending.current && !prefersReduced();
    if (cover) gsap.set(el, { yPercent: 0, display: "block" }); // back/forward: cover first, then reveal
    const y = type === "POP" ? positions.current.get(location.key) ?? 0 : 0;
    const settle = () => {
      ScrollTrigger.refresh();
      const hash = location.hash && document.querySelector(location.hash);
      const target = hash ? hash.getBoundingClientRect().top + window.scrollY - 24 : y;
      if (window.__lenis) {
        window.__lenis.resize(); // the new page has a different height
        window.__lenis.scrollTo(target, { immediate: true, force: true });
      }
      else window.scrollTo(0, target);
    };
    window.scrollTo(0, 0);
    const r1 = requestAnimationFrame(() => requestAnimationFrame(settle));
    const reveal = () => {
      pending.current = false;
      window.__lenis?.start();
      if (prefersReduced()) {
        gsap.set(el, { display: "none" });
        return;
      }
      gsap.to(el, {
        yPercent: -100, duration: 0.75, ease: "power3.inOut", delay: 0.1,
        onComplete: () => gsap.set(el, { display: "none", yPercent: 112 }),
      });
    };
    const t = setTimeout(reveal, 120);
    return () => {
      cancelAnimationFrame(r1);
      clearTimeout(t);
    };
  }, [location, type]);

  return <div ref={curtain} className="page-curtain" aria-hidden="true" />;
};
