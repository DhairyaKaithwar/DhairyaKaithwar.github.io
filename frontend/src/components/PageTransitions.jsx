import { useEffect, useLayoutEffect, useRef } from "react";
import { useLocation, useNavigate, useNavigationType } from "react-router-dom";
import { ScrollTrigger } from "@/lib/motion";

// In-app links navigate without a full reload, and scroll is restored when going back.
export const PageTransitions = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const type = useNavigationType();
  const positions = useRef(new Map());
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
      if (url.pathname === here.current.pathname) {
        // Already on this page: a plain link to it (the name in the header) scrolls to the top instead of reloading.
        if (url.hash || url.search !== here.current.search) return;
        e.preventDefault();
        if (window.__lenis) window.__lenis.scrollTo(0, { duration: 1.4 });
        else window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      e.preventDefault();
      positions.current.set(here.current.key, window.scrollY);
      navigate(url.pathname + url.search + url.hash);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [navigate]);

  // A new page is in place: restore the saved scroll (back/forward) or start at the top.
  useLayoutEffect(() => {
    if (shownKey.current === location.key) return; // first load, reload, or StrictMode re-run
    shownKey.current = location.key;
    const y = type === "POP" ? positions.current.get(location.key) ?? 0 : 0;
    const settle = () => {
      ScrollTrigger.refresh();
      const hash = location.hash && document.querySelector(location.hash);
      const target = hash ? hash.getBoundingClientRect().top + window.scrollY - 24 : y;
      if (window.__lenis) {
        window.__lenis.resize(); // the new page has a different height
        window.__lenis.scrollTo(target, { immediate: true, force: true });
      } else window.scrollTo(0, target);
    };
    window.scrollTo(0, 0);
    const r = requestAnimationFrame(() => requestAnimationFrame(settle));
    return () => cancelAnimationFrame(r);
  }, [location, type]);

  return null;
};
