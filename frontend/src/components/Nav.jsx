import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";

const links = [
  { label: "Story", id: "timeline", test: "story" },
  { label: "Work", id: "work", test: "work" },
  { label: "Museum", id: "museum", test: "museum" },
  { label: "Skills", id: "skills", test: "skills" },
  { label: "Contact", id: "contact", test: "contact" },
];

// Slim full-width bar: wordmark left, section links right (the pull cord hangs in the reserved right gutter).
// It slides away on scroll down and returns on scroll up. Below 768px the links live in a full-screen menu.
export const Nav = () => {
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const bar = useRef(null);
  const { pathname } = useLocation();
  const home = pathname === "/";

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const d = y - last;
      if (Math.abs(d) < 6) return;
      setHidden(d > 0 && y > 120 && !bar.current?.contains(document.activeElement));
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => { setOpen(false); setHidden(false); }, [pathname]);
  useEffect(() => {
    document.documentElement.classList.toggle("menu-open", open);
    if (open) window.__lenis?.stop(); else window.__lenis?.start();
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // On the home page, sections scroll smoothly with Lenis; elsewhere the link goes home to that section.
  const go = (id) => (e) => {
    setOpen(false);
    if (!home) return;
    const el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    if (window.__lenis) window.__lenis.scrollTo(el, { duration: 1.6 });
    else el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      <header ref={bar} data-testid="nav-island" className={`site-header ${hidden && !open ? "is-hidden" : ""}`}>
        <a href="/" data-testid="nav-home-link" className="nav-name" onClick={() => setOpen(false)}>Dhairya Kaithwar</a>
        <nav className="nav-links" aria-label="Primary">
          {links.map((l) => (
            <a key={l.id} href={`/#${l.id}`} data-testid={`nav-link-${l.test}`} onClick={go(l.id)}>{l.label}</a>
          ))}
        </nav>
        <button
          data-testid="nav-menu-toggle"
          aria-label={open ? "Close menu" : "Menu"}
          aria-expanded={open}
          aria-controls="nav-overlay"
          onClick={() => setOpen(!open)}
          className={`burger ${open ? "is-open" : ""}`}
        >
          <span />
          <span />
        </button>
      </header>
      <div id="nav-overlay" data-testid="nav-overlay" className={`nav-overlay ${open ? "is-open" : ""}`} aria-hidden={!open} inert={!open}>
        <ul>
          {links.map((l, i) => (
            <li key={l.id} style={{ transitionDelay: open ? `${100 + i * 50}ms` : "0ms" }}>
              <a href={`/#${l.id}`} data-testid={`nav-overlay-link-${l.test}`} onClick={go(l.id)}>{l.label}</a>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
};
