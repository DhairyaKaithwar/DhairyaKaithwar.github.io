import { useEffect, useRef, useState } from "react";
import { Placeholder } from "@/components/Placeholder";
import { YearRoller } from "@/components/YearRoller";
import { timeline } from "@/content";
import { Num } from "@/components/Num";
import { SectionIndex } from "@/components/SectionIndex";
import { gsap, ScrollTrigger, EASE, MQ, scrambleIn, prefersReduced } from "@/lib/motion";

const N = timeline.length;
const DIGITS = timeline.map((t) => t.digits.split("").map(Number));
const pad = (n) => String(n).padStart(2, "0");
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const smooth = (a, b, v) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

// Scroll progress -> segment index, fraction inside it. Short holds at both ends.
const segmentAt = (p) => {
  const t = clamp01((p - 0.08) / 0.84) * (N - 1);
  const i = Math.min(N - 2, Math.floor(t));
  return { i, f: t - i };
};

// Everything is driven by scroll progress; only transform and opacity are animated.
const usePinnedTimeline = (refs, setActive, setPinned) => {
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(MQ.desktopMotion, () => {
      const { section, list, glow, track, fill, roller, right } = refs;
      const strips = roller.current.querySelectorAll(".roller-strip");
      const entries = [...list.current.querySelectorAll(":scope > .tl-entry")];
      const bodies = entries; // whole glass cards dim, not just their text
      const m = { tops: [], D: 0, avail: 0 };
      const nodes = [list.current, glow.current, fill.current];
      let shown = -1;

      const measure = () => {
        const sTop = section.current.getBoundingClientRect().top;
        const rTop = right.current.getBoundingClientRect().top;
        m.avail = Math.max(240, window.innerHeight - (rTop - sTop) - 40);
        m.tops = entries.map((e) => e.offsetTop);
        m.D = Math.max(0, list.current.offsetHeight - m.avail);
        section.current.style.setProperty("--tl-avail", `${m.avail}px`);
        // The line is an SVG path as tall as the pinned stage; DrawSVG draws it as you scroll.
        track.current.setAttribute("viewBox", `0 0 2 ${m.avail}`);
        track.current.setAttribute("height", m.avail);
        track.current.querySelectorAll("path").forEach((pa) => pa.setAttribute("d", `M1 0V${m.avail}`));
      };

      const update = (p) => {
        const { i, f } = segmentAt(p);
        const g = smooth(0.25, 0.8, f);
        const pos = i + g;
        strips.forEach((strip, k) => {
          const order = strips.length - 1 - k; // last digit spins first
          const gk = smooth(0.28 + order * 0.06, 0.73 + order * 0.06, f);
          const v = DIGITS[i][k] + (DIGITS[i + 1][k] - DIGITS[i][k]) * gk;
          gsap.set(strip, { yPercent: -v * 10 });
        });
        if (!list.current) return;
        const listY = -(pos / (N - 1)) * m.D;
        const top = m.tops[i] + (m.tops[i + 1] - m.tops[i]) * g;
        const dotY = top + listY;
        gsap.set(list.current, { y: listY });
        gsap.set(glow.current, { y: dotY });
        gsap.set(fill.current, { drawSVG: `0% ${clamp01((dotY + 34) / m.avail) * 100}%` });
        bodies.forEach((b, k) => gsap.set(b, { opacity: Math.max(0.35, 1 - Math.abs(pos - k) * 1.2) }));
        const idx = Math.round(pos);
        if (idx !== shown) {
          shown = idx;
          setActive(idx);
        }
      };

      setPinned(true);
      measure();
      const st = ScrollTrigger.create({
        trigger: section.current,
        pin: true,
        start: "top top",
        end: () => `+=${N * window.innerHeight * 0.8}`,
        onRefresh: (self) => { measure(); update(self.progress); },
        onUpdate: (self) => update(self.progress),
      });
      update(0);
      return () => {
        st.kill();
        gsap.set([...nodes, ...bodies, ...strips].filter(Boolean), { clearProps: "all" });
        setPinned(false);
      };
    });
    return () => mm.revert();
  }, [refs, setActive, setPinned]);
};

const Entry = ({ t, i, active }) => (
  <li data-reveal data-testid={`timeline-entry-${i + 1}`} className={`tl-entry ${active ? "is-active" : ""}`}>
    <span className="tl-dot" aria-hidden="true" />
    <div className="tl-body">
      <p className="tl-year-mobile" data-testid={`timeline-year-${i + 1}`}>{t.year}</p>
      <p className="tl-range">{t.range}</p>
      <h3 className="tl-title">{t.entry}</h3>
      {t.meta && <p className="mt-2 secondary">{t.meta}</p>}
      {t.details.length > 0 && (
        <ul className="tl-details mt-4 flex flex-col gap-2 list-disc pl-5">
          {t.details.map((d) => <li key={d}><Num text={d} /></li>)}
        </ul>
      )}
      {t.placeholder && <p className="mt-4"><Placeholder>{t.placeholder}</Placeholder></p>}
    </div>
  </li>
);

export const Timeline = () => {
  const section = useRef(null);
  const list = useRef(null);
  const glow = useRef(null);
  const track = useRef(null);
  const fill = useRef(null);
  const right = useRef(null);
  const roller = useRef(null);
  const [active, setActive] = useState(0);
  const [pinned, setPinned] = useState(false);
  const [refs] = useState(() => ({ section, list, glow, track, fill, right, roller }));
  usePinnedTimeline(refs, setActive, setPinned);

  // The date range under the year decodes whenever the active entry changes (text is set imperatively).
  const rangeEl = useRef(null);
  const firstRange = useRef(true);
  useEffect(() => {
    const el = rangeEl.current;
    el.textContent = timeline[active].range;
    const skip = firstRange.current || !pinned || prefersReduced();
    firstRange.current = false;
    if (skip) return;
    const tween = scrambleIn(el, { onComplete: () => { el.textContent = timeline[active].range; } });
    return () => { tween.kill(); el.textContent = timeline[active].range; };
  }, [active, pinned]);

  // The active entry's bullet points stagger in as it takes the stage.
  useEffect(() => {
    if (!pinned) return;
    const items = list.current.querySelectorAll(`:scope > .tl-entry:nth-child(${active + 1}) .tl-details li`);
    const tween = gsap.fromTo(items, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: EASE, stagger: 0.08, overwrite: true });
    return () => { tween.kill(); gsap.set(items, { clearProps: "all" }); };
  }, [active, pinned]);

  const cur = timeline[active];
  return (
    <section id="timeline" ref={section} data-testid="timeline-section" className={`timeline ${pinned ? "is-pinned" : ""}`}>
      <div className="timeline-inner">
        <div className="timeline-left">
          <SectionIndex n="01" label="My story" testId="timeline-label" />
          <h2 className="section-title timeline-heading mt-6">Let's go back in <em>time</em></h2>
          <div className="timeline-year-box">
            <div ref={roller}>
              <YearRoller digits={cur.digits} scrubbed={pinned} />
            </div>
            <div className="tl-meta-row">
              <p ref={rangeEl} className="tl-current-range muted" data-testid="timeline-current-range" />
              <p className="tl-counter" data-testid="timeline-counter">{pad(active + 1)} / {pad(N)}</p>
            </div>
          </div>
        </div>
        <div className="timeline-right" ref={right}>
          <svg ref={track} className="tl-svg" width="2" aria-hidden="true" preserveAspectRatio="none">
            <path className="tl-svg-base" d="M1 0V100" />
            <path ref={fill} className="tl-svg-draw" d="M1 0V100" />
          </svg>
          <span ref={glow} className="tl-glow" aria-hidden="true" data-testid="timeline-glow-dot" />
          <ol ref={list} className="tl-list" data-testid="timeline-list">
            {timeline.map((t, i) => <Entry key={t.entry} t={t} i={i} active={i === active} />)}
          </ol>
        </div>
      </div>
    </section>
  );
};
