import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, MQ } from "@/lib/motion";

// Sticky index of the story's own headings with a scroll-drawn progress line.
export const StoryIndex = ({ headings, articleRef }) => {
  const [active, setActive] = useState(0);
  const line = useRef(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(MQ.motion, () => {
      const trig = ScrollTrigger.create({
        trigger: articleRef.current,
        start: "top 30%",
        end: "bottom 70%",
        onUpdate: (self) => gsap.set(line.current, { drawSVG: `0% ${self.progress * 100}%` }),
      });
      gsap.set(line.current, { drawSVG: "0% 0%" });
      return () => trig.kill();
    });
    mm.add(MQ.reduced, () => { gsap.set(line.current, { drawSVG: "0% 100%" }); });
    // The heading closest above the middle of the viewport is the active one.
    const els = headings.map((h) => document.getElementById(h.id)).filter(Boolean);
    const triggers = els.map((el, i) =>
      ScrollTrigger.create({
        trigger: el,
        start: "top 50%",
        end: "bottom+=100000 50%",
        onToggle: (self) => self.isActive && setActive(i),
      })
    );
    return () => { mm.revert(); triggers.forEach((t) => t.kill()); };
  }, [headings, articleRef]);

  const go = (e, id) => {
    const el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    if (window.__lenis) window.__lenis.scrollTo(el, { offset: -90 });
    else el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <nav className="story-index" aria-label="In this story">
      <div className="story-index-body">
        <svg className="story-index-line" width="2" aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 2 100">
          <path className="base" d="M1 0V100" />
          <path ref={line} className="draw" d="M1 0V100" />
        </svg>
        <ol>
          {headings.map((h, i) => (
            <li key={h.id}>
              <a href={`#${h.id}`} onClick={(e) => go(e, h.id)} className={`tone-${h.tone || "none"} ${i === active ? "is-on" : ""}`} aria-current={i === active ? "location" : undefined}>
                {h.text}
              </a>
            </li>
          ))}
        </ol>
      </div>
    </nav>
  );
};
