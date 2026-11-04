import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger, MQ } from "@/lib/motion";
import { links } from "@/content";

const row = [
  { label: "Resume", href: links.resume, external: true },
  { label: "LinkedIn", href: links.linkedin, external: true },
  { label: "GitHub", href: links.github, external: true },
  { label: "Email", href: links.email },
];

// A giant wordmark across the full width: a hairline outline that fills with light as it scrolls in.
export const Footer = () => {
  const root = useRef(null);
  const word = useRef(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    const el = word.current;
    mm.add(MQ.motion, () => {
      gsap.set(el, { "--fill": 0 });
      const tween = gsap.to(el, {
        "--fill": 1,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top 92%", end: "top 28%", scrub: true },
      });
      return () => { tween.scrollTrigger?.kill(); tween.kill(); };
    });
    mm.add(MQ.reduced, () => { gsap.set(el, { "--fill": 1 }); });
    return () => mm.revert();
  }, []);

  return (
    <footer ref={root} className="site-footer" data-testid="site-footer">
      <div ref={word} className="footer-word" aria-hidden="true">
        <span className="fw-line fw-1">Dhairya</span>
        <span className="fw-line fw-2">Kaithwar</span>
      </div>
      <nav className="mono footer-row" aria-label="Elsewhere">
        {row.map((l) =>
          l.href ? (
            <a key={l.label} href={l.href} {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{l.label}</a>
          ) : (
            <span key={l.label}>{l.label}</span>
          )
        )}
        <span>© 2026 Dhairya Kaithwar</span>
      </nav>
    </footer>
  );
};
