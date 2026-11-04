import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, SplitText, Flip, EASE, prefersReduced } from "@/lib/motion";
import { PillButton } from "@/components/Soft";
import { Num } from "@/components/Num";
import { exhibits } from "@/content";


const fields = ["Problem", "Decision", "Outcome", "Lesson"];
const pad = (n) => String(n).padStart(2, "0");
const LEAD = 0.08;
const stepOf = (p) => (p < LEAD ? -1 : Math.min(exhibits.length - 1, Math.floor(((p - LEAD) / (1 - LEAD)) * exhibits.length)));

const Plaque = ({ ex, n }) => (
  <div className="plaque" data-testid={`museum-exhibit-${n}`}>
    <div className="plaque-card">
      <p className="plaque-no">Exhibit {pad(n)}</p>
      <h3 className="plaque-title">{ex.title}</h3>
      <dl className="plaque-grid">
        {fields.map((f) => (
          <div key={f} data-testid={`museum-exhibit-${n}-${f.toLowerCase()}`}>
            <dt className="plaque-label">{f}</dt>
            <dd className="mt-1"><Num text={ex[f]} /></dd>
          </div>
        ))}
      </dl>
      <div className="mt-6 plaque-cta">
        <PillButton href={`/museum-of-failures/${n}`} label="Read the full story" testId={`museum-exhibit-${n}-story-btn`} />
      </div>
    </div>
  </div>
);

const SWING = -104;

// The leaf swings on its hinge; the plaque's parts then arrive in reading order.
const Door = ({ ex, n, open, onOpen }) => {
  const root = useRef(null);
  const leaf = useRef(null);
  useEffect(() => {
    if (prefersReduced()) return;
    gsap.to(leaf.current, { rotateY: open ? SWING : 0, duration: open ? 1.1 : 0.8, ease: EASE, overwrite: "auto" });
    if (!open) return;
    const q = gsap.utils.selector(root.current);
    const split = SplitText.create(q(".plaque-title")[0], { type: "words", mask: "words" });
    const tl = gsap.timeline({ delay: 0.45, defaults: { ease: EASE } });
    tl.from(q(".plaque-no"), { opacity: 0, y: 10, duration: 0.5 })
      .from(split.words, { yPercent: 110, duration: 0.7, stagger: 0.05 }, 0.12)
      .from(q(".plaque-grid > div"), { opacity: 0, y: 14, duration: 0.6, stagger: 0.08 }, 0.35)
      .from(q(".plaque-card .plaque-cta"), { opacity: 0, y: 12, duration: 0.5 }, 0.8);
    return () => {
      tl.kill();
      split.revert();
      gsap.set(q(".plaque-no, .plaque-grid > div, .plaque-cta"), { clearProps: "opacity,transform" });
    };
  }, [open]);

  return (
    <div ref={root} className={`doorway ${open ? "is-open" : ""}`} data-testid={`museum-door-${n}`}>
      <div className="doorway-light" aria-hidden="true" />
      <Plaque ex={ex} n={n} />
      <button
        ref={leaf}
        type="button"
        className="door-leaf"
        onClick={onOpen}
        aria-label={`Open exhibit ${pad(n)}: ${ex.title}`}
        aria-expanded={open}
        tabIndex={open ? -1 : 0}
        data-testid={`museum-door-${n}-leaf`}
      >
        <span className="door-no">Exhibit {pad(n)}</span>
        <span className="door-title">{ex.title}</span>
        <span className="door-knob" aria-hidden="true" />
      </button>
    </div>
  );
};

const usePinnedDoors = (panel, bar, trigger, onStep, setMode) => {
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      setMode("pinned");
      trigger.current = ScrollTrigger.create({
        trigger: panel.current,
        pin: true,
        start: "top top",
        end: () => `+=${window.innerHeight * 3.2}`,
        onUpdate: (st) => {
          gsap.set(bar.current, { scaleX: st.progress });
          onStep(stepOf(st.progress));
        },
      });
      return () => setMode("stack");
    });
    return () => mm.revert();
  }, [panel, bar, trigger, onStep, setMode]);
};

const useStackedDoors = (panel, mode, setOpened) => {
  useEffect(() => {
    if (mode !== "stack" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const doors = panel.current.querySelectorAll(".doorway");
    const io = new IntersectionObserver((entries) => {
      entries.forEach(({ isIntersecting, target }) => {
        if (!isIntersecting) return;
        const i = [...doors].indexOf(target);
        setOpened((o) => o.map((v, k) => v || k === i));
        io.unobserve(target);
      });
    }, { threshold: 0.4 });
    doors.forEach((d) => io.observe(d));
    return () => io.disconnect();
  }, [panel, mode, setOpened]);
};

export const MuseumOfFailures = () => {
  const panel = useRef(null);
  const bar = useRef(null);
  const trigger = useRef(null);
  const doorsEl = useRef(null);
  const flipState = useRef(null);
  const activeRef = useRef(-1);
  const [active, setActive] = useState(-1);
  const [mode, setMode] = useState("stack");
  const [opened, setOpened] = useState(() => exhibits.map(() => false));
  // Capture the doorways' sizes just before the open door changes, then Flip them to the new layout.
  const [onStep] = useState(() => (idx) => {
    if (idx === activeRef.current) return;
    activeRef.current = idx;
    flipState.current = Flip.getState(doorsEl.current.querySelectorAll(".doorway"));
    setActive(idx);
  });
  usePinnedDoors(panel, bar, trigger, onStep, setMode);
  useLayoutEffect(() => {
    if (!flipState.current) return;
    Flip.from(flipState.current, {
      targets: doorsEl.current.querySelectorAll(".doorway"),
      duration: 0.9,
      ease: EASE,
      overwrite: true,
    });
    flipState.current = null;
  }, [active]);
  useStackedDoors(panel, mode, setOpened);

  const open = (i) => {
    const st = trigger.current;
    if (mode === "pinned" && st) {
      const p = LEAD + ((i + 0.5) / exhibits.length) * (1 - LEAD);
      const y = st.start + p * (st.end - st.start);
      return window.__lenis ? window.__lenis.scrollTo(y) : window.scrollTo(0, y);
    }
    setOpened((o) => o.map((v, k) => v || k === i));
  };

  const count = Math.max(1, active + 1);
  return (
    <div className="museum-wrap">
    <div className="museum-fade museum-fade-top" aria-hidden="true" />
    <div id="museum" ref={panel} data-testid="museum-section" className={`panel-green museum-panel ${mode === "pinned" ? "is-pinned" : ""}`}>
      <section className="section museum-inner">
        <div className="flex items-end justify-between gap-8">
          <h2 data-reveal className="section-title">Museum of Failures</h2>
          <div className="museum-progress" data-testid="museum-progress" aria-hidden="true">
            <span className="museum-count" data-testid="museum-progress-count">{pad(count)} / {pad(exhibits.length)}</span>
            <span className="museum-bar"><span ref={bar} className="museum-bar-fill" /></span>
          </div>
        </div>
        <div ref={doorsEl} className="doors" data-testid="museum-doors">
          {exhibits.map((ex, i) => (
            <Door key={ex.title} ex={ex} n={i + 1} open={mode === "pinned" ? i === active : opened[i]} onOpen={() => open(i)} />
          ))}
        </div>
      </section>
    </div>
    <div className="museum-fade museum-fade-bottom" aria-hidden="true" />
    </div>
  );
};
