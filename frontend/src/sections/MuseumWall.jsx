import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Plus, Minus } from "@phosphor-icons/react";
import { gsap, ScrollTrigger, Flip, EASE, prefersReduced } from "@/lib/motion";
import { exhibits } from "@/content";
import { PillButton } from "@/components/Soft";
import { SectionIndex } from "@/components/SectionIndex";
import { Crosshairs } from "@/components/BlueprintGrid";
import { Viz1 } from "@/components/viz/Viz1";
import { Viz2 } from "@/components/viz/Viz2";
import { Viz3 } from "@/components/viz/Viz3";
import { Viz4 } from "@/components/viz/Viz4";

const VIZ = { 1: Viz1, 2: Viz2, 3: Viz3, 4: Viz4 };

const TITLE = { __html: "Museum of <em>Failures</em>" };
const EXPLAINER = "A museum of my own engineering mistakes. Each exhibit is a failure from real work: what broke, what I decided, what changed, and what I learned. Open one to read the full story.";
const EXPLAINER_NOTE = "Told in my own words, without internal code.";
const N = exhibits.length;
const pad = (n) => String(n).padStart(2, "0");
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const smooth = (a, b, v) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

const PIN_MQ = "(min-width: 1024px) and (prefers-reduced-motion: no-preference)";
const TILT = [-6, 4, -4, 6];
const DRIFT = [1, -0.7, 1.2, -1];
const TONES = ["act", "cream", "fix", "fail"]; // 01 lavender, 02 cream, 03 mint, 04 coral

// Big figures use only numbers that already appear in the site's text.
const FIGURES = [
  { value: "3,000+", caption: "schemes" },
  { chip: "message_id" },
  { value: "~99.8%", caption: "fewer records processed per cycle" },
  { value: "18", caption: "typed tools" },
];

const FIELDS = [
  ["Problem", "fail"],
  ["Decision", "act"],
  ["Outcome", "fix"],
  ["Lesson", "signal"],
];

// One exhibit: a Double-Bezel glass card. The toggle expands it (Flip) into an incident panel.
const Card = ({ ex, n, open, setOpen, inertOn }) => {
  const root = useRef(null);
  const incident = useRef(null);
  const flip = useRef(null);
  const tone = TONES[n - 1];
  const fig = FIGURES[n - 1];

  const toggle = () => {
    if (!prefersReduced()) {
      flip.current = Flip.getState(incident.current, { props: "opacity,borderRadius" });
    }
    setOpen(!open);
  };

  useLayoutEffect(() => {
    if (!flip.current) return;
    const el = incident.current;
    const state = flip.current;
    flip.current = null;
    Flip.from(state, { duration: 0.75, ease: EASE, overwrite: true });
    if (open) {
      gsap.from(el.querySelectorAll(".incident-field"), { opacity: 0, y: 14, duration: 0.6, ease: EASE, stagger: 0.08, delay: 0.3 });
    }
  }, [open]);

  // Cursor spotlight (fine pointer): the pointer position lights the card surface.
  const onMove = (e) => {
    const r = root.current.getBoundingClientRect();
    root.current.style.setProperty("--mx", `${e.clientX - r.left}px`);
    root.current.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  return (
    <article
      ref={root}
      className={`exhibit-card tone-${tone} ${open ? "is-open" : ""}`}
      data-testid={`museum-exhibit-${n}`}
      inert={inertOn}
      onPointerMove={onMove}
    >
      <div className="exhibit-spot" aria-hidden="true" />
      <header className="exhibit-head">
        <span className="mono exhibit-no">Exhibit {pad(n)}</span>
        <button
          type="button"
          className="exhibit-toggle"
          aria-expanded={open}
          aria-label={open ? "Close the four fields" : "Show the four fields"}
          onClick={toggle}
          data-testid={`museum-exhibit-${n}-toggle`}
        >
          {open ? <Minus size={16} weight="light" /> : <Plus size={16} weight="light" />}
        </button>
      </header>
      <h3 className="exhibit-title">{ex.title}</h3>
      <div className="exhibit-figure">
        {fig.chip ? (
          <span className="mono exhibit-chip"><i aria-hidden="true" />{fig.chip}</span>
        ) : (
          <>
            <span className="exhibit-num">{fig.value}</span>
            <span className="mono exhibit-cap">{fig.caption}</span>
          </>
        )}
      </div>
      <div className="viz" data-viz={n} aria-hidden="true">{VIZ[n] ? (() => { const V = VIZ[n]; return <V />; })() : null}</div>
      <blockquote className="exhibit-quote">{ex.Lesson}</blockquote>
      <div className="exhibit-cta">
        <PillButton href={`/museum-of-failures/${n}`} label="Read the full story" testId={`museum-exhibit-${n}-story-btn`} />
      </div>

      <div ref={incident} className={`incident ${open ? "is-open" : ""}`} aria-hidden={!open} inert={!open}>
        <dl className="incident-grid">
          {FIELDS.map(([f, t]) => (
            <div key={f} className={`incident-field field-${t}`} data-testid={`museum-exhibit-${n}-${f.toLowerCase()}`}>
              <dt className="mono"><i aria-hidden="true" />{f}</dt>
              <dd>{ex[f]}</dd>
            </div>
          ))}
        </dl>
      </div>
    </article>
  );
};

export const MuseumWall = () => {
  const section = useRef(null);
  const stage = useRef(null);
  const bar = useRef(null);
  const trigger = useRef(null);
  const [mode, setMode] = useState(() => (window.matchMedia(PIN_MQ).matches ? "pinned" : "stack"));
  const [active, setActive] = useState(0);
  const [open, setOpenState] = useState(() => exhibits.map(() => false));
  const setOpen = (i) => (v) => setOpenState((o) => o.map((x, k) => (k === i ? v : false)));

  // Desktop: pinned and scrubbed. The active card straightens and comes forward; the rest fan out.
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(PIN_MQ, () => {
      setMode("pinned");
      const els = [...stage.current.querySelectorAll(".exhibit-card")];
      let w = stage.current.clientWidth;
      let shown = -1;
      const update = (p) => {
        const t = clamp01((p - 0.06) / 0.88) * (N - 1);
        const base = Math.floor(Math.min(t, N - 1.0001));
        const pos = base + smooth(0.2, 0.8, t - base);
        const spread = Math.min(340, Math.max(230, w * 0.24));
        els.forEach((el, i) => {
          const d = i - pos;
          const ad = Math.abs(d);
          // Neighbours are dimmed and softly blurred so their text stays unreadable on purpose.
          const far = Math.min(ad, 1);
          gsap.set(el, {
            xPercent: -50,
            yPercent: -50,
            x: d * spread,
            y: 24 * far + DRIFT[i] * (pos - 1.5) * 12,
            rotation: TILT[i] * far,
            scale: 1 - 0.07 * Math.min(ad, 1.5),
            opacity: Math.max(0.3, 1 - 0.55 * far - 0.1 * Math.max(0, ad - 1)),
            filter: far > 0.02 ? `blur(${(2 * far).toFixed(2)}px)` : "none",
            zIndex: Math.round(100 - ad * 10),
          });
        });
        gsap.set(bar.current, { scaleX: clamp01(p) });
        const idx = Math.min(N - 1, Math.round(pos));
        if (idx !== shown) {
          shown = idx;
          setActive(idx);
        }
      };
      const st = ScrollTrigger.create({
        trigger: section.current,
        pin: true,
        start: "top top",
        end: () => `+=${N * window.innerHeight * 0.9}`,
        onRefresh: (self) => { w = stage.current.clientWidth; update(self.progress); },
        onUpdate: (self) => update(self.progress),
      });
      trigger.current = st;
      update(0);
      return () => {
        st.kill();
        trigger.current = null;
        gsap.set(els, { clearProps: "all" });
        setMode("stack");
      };
    });
    // Stacked: slight tilt that straightens as each card scrolls into view.
    mm.add("(max-width: 1023px) and (prefers-reduced-motion: no-preference), (prefers-reduced-motion: no-preference) and (max-width: 1023px)", () => {
      const els = [...stage.current.querySelectorAll(".exhibit-card")];
      els.forEach((el, i) => {
        gsap.fromTo(el, { rotation: TILT[i] * 0.45, y: 36, opacity: 0.5 }, {
          rotation: 0, y: 0, opacity: 1, ease: "none",
          scrollTrigger: { trigger: el, start: "top 96%", end: "top 58%", scrub: true },
        });
      });
      return () => gsap.set(els, { clearProps: "all" });
    });
    return () => mm.revert();
  }, []);

  // Keyboard / click jump: scroll to the progress where card i is in front.
  const jump = (i) => {
    const st = trigger.current;
    if (!st) return;
    const p = 0.06 + 0.88 * (i / (N - 1));
    const y = st.start + p * (st.end - st.start);
    if (window.__lenis) window.__lenis.scrollTo(y);
    else window.scrollTo(0, y);
  };

  // A card that is no longer in front closes its incident panel.
  useEffect(() => {
    setOpenState((o) => o.map((v, k) => v && k === active));
  }, [active]);

  const pinned = mode === "pinned";
  return (
    <section id="museum" ref={section} data-testid="museum-section" className={`museum-wall ${pinned ? "is-pinned" : ""}`}>
      <div className="panel museum-panel">
        <Crosshairs />
        <div className="museum-top">
          <SectionIndex n="03" label="Museum of Failures" />
          <h2 className="section-title museum-title" dangerouslySetInnerHTML={TITLE} />
          <div className="museum-explainer" data-testid="museum-explainer">
            <p className="mono museum-note">{EXPLAINER}</p>
            <p className="museum-note-small">{EXPLAINER_NOTE}</p>
          </div>
        </div>
        <div ref={stage} className="exhibit-stage" data-testid="museum-doors">
          {exhibits.map((ex, i) => (
            <Card key={ex.title} ex={ex} n={i + 1} open={open[i]} setOpen={setOpen(i)} inertOn={pinned && i !== active} />
          ))}
        </div>
        <div className="museum-progress" data-testid="museum-progress">
          <div className="museum-jump" role="group" aria-label="Exhibits">
            {exhibits.map((ex, i) => (
              <button key={ex.title} type="button" className={`mono exhibit-jump ${i === active ? "is-on" : ""}`} onClick={() => jump(i)} aria-label={`Go to exhibit ${pad(i + 1)}: ${ex.title}`} aria-current={i === active}>
                {pad(i + 1)}
              </button>
            ))}
          </div>
          <span className="mono museum-count" data-testid="museum-progress-count">{pad(active + 1)} / {pad(N)}</span>
          <span className="museum-bar"><span ref={bar} className="museum-bar-fill" /></span>
        </div>
      </div>
    </section>
  );
};
