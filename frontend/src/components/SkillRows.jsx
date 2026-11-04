import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, MQ, prefersReduced } from "@/lib/motion";
import { skills } from "@/content";
import { SectionIndex } from "@/components/SectionIndex";

// Skills that the Museum stories name explicitly. Verified against stories.js; do not extend without asking.
const USED_IN = {
  Redis: [1],
  MongoDB: [1, 3],
  Python: [4],
  FastAPI: [4],
  Gemini: [4],
  guardrails: [4],
};

const pad = (n) => String(n).padStart(2, "0");

const useReducedMotion = () => {
  const [reduced, setReduced] = useState(prefersReduced);
  useEffect(() => {
    const mq = window.matchMedia(MQ.reduced);
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduced;
};

const Chip = ({ label, copy, open, onToggle, staticTags }) => {
  const used = USED_IN[label];
  if (!used) return <li className="chip">{label}</li>;
  const idx = copy ? -1 : 0;
  return (
    <li className={`chip chip-linked ${open ? "is-open" : ""}`} data-testid={`skill-chip-${label}`}>
      <button type="button" className="chip-btn" aria-expanded={open} onClick={onToggle} tabIndex={idx}>
        {label}
      </button>
      <span className={`chip-tag ${staticTags ? "chip-tag-static" : ""}`}>
        <span>
          Used in{" "}
          {used.map((n, k) => (
            <span key={n}>
              {k > 0 && " · "}
              <a href={`/museum-of-failures/${n}`} tabIndex={idx} data-testid={`skill-${label}-exhibit-${n}`}>Exhibit {pad(n)}</a>
            </span>
          ))}
        </span>
      </span>
    </li>
  );
};

const Row = ({ group, items, index, reduced, register }) => {
  const rowEl = useRef(null);
  const track = useRef(null);
  const firstSet = useRef(null);
  const [copies, setCopies] = useState(2);
  const [openLabel, setOpenLabel] = useState(null);
  const ctl = useRef({ hovering: false, focused: false, hover: { v: 1 } });
  const dir = index % 2 === 0 ? 1 : -1;
  const labels = items.split(", ");

  // How many copies fill the row (plus one spare), so the loop never shows a gap.
  useLayoutEffect(() => {
    if (reduced) return;
    const fit = () => {
      const w = firstSet.current.offsetWidth;
      if (!w) return;
      setCopies(Math.max(2, Math.ceil(rowEl.current.clientWidth / w) + 1));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(rowEl.current);
    return () => ro.disconnect();
  }, [reduced]);

  const settle = useCallback((opened) => {
    const c = ctl.current;
    const stopped = c.hovering || c.focused || opened;
    gsap.to(c.hover, { v: stopped ? 0.0001 : 1, duration: 0.6, ease: "power2.out", overwrite: true });
  }, []);

  useEffect(() => { settle(openLabel !== null); }, [openLabel, settle]);

  // Close an opened tag when tapping elsewhere.
  useEffect(() => {
    if (openLabel === null) return;
    const away = (e) => { if (!rowEl.current.contains(e.target)) setOpenLabel(null); };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [openLabel]);

  // The loop: one set's width is the distance, so it repeats seamlessly. Alternating rows run opposite ways.
  useEffect(() => {
    if (reduced) return;
    const setW = firstSet.current.offsetWidth;
    if (!setW) return;
    const speed = window.innerWidth < 768 ? 26 : 42;
    const el = track.current;
    const tween = gsap.fromTo(
      el,
      { x: dir > 0 ? -setW : 0 },
      { x: dir > 0 ? 0 : -setW, duration: setW / speed, ease: "none", repeat: -1 },
    );
    const c = ctl.current;
    c.tween = tween;
    c.track = el;
    // Keyboard focus brings a chip that is under the edge fade back into view.
    c.reveal = (node) => {
      const r = node.getBoundingClientRect();
      const row = rowEl.current.getBoundingClientRect();
      const edge = 80;
      let d = 0;
      if (r.left < row.left + edge) d = row.left + edge - r.left;
      else if (r.right > row.right - edge) d = row.right - edge - r.right;
      if (!d) return;
      const dur = tween.duration();
      const t = (tween.time() + (dir > 0 ? d : -d) / speed) % dur;
      tween.time(t < 0 ? t + dur : t);
    };
    const unregister = register(c);
    return () => {
      unregister();
      tween.kill();
      gsap.set(el, { clearProps: "transform" });
    };
  }, [copies, dir, reduced, register]);

  const key = group.split(" ")[0].toLowerCase();
  const onEnter = () => { ctl.current.hovering = true; settle(openLabel !== null); };
  const onLeave = () => { ctl.current.hovering = false; settle(openLabel !== null); };
  const onFocus = (e) => { ctl.current.focused = true; ctl.current.reveal?.(e.target); settle(openLabel !== null); };
  const onBlur = () => { ctl.current.focused = false; settle(openLabel !== null); };

  const renderSet = (copy, ref) => (
    <ul
      key={copy}
      ref={ref}
      className="marquee-set"
      aria-hidden={copy > 0 ? "true" : undefined}
      aria-label={copy === 0 ? `${group} skills` : undefined}
    >
      {labels.map((l) => (
        <Chip
          key={l}
          label={l}
          copy={copy > 0}
          open={openLabel === `${copy}:${l}`}
          onToggle={() => setOpenLabel((o) => (o === `${copy}:${l}` ? null : `${copy}:${l}`))}
        />
      ))}
    </ul>
  );

  return (
    <div data-reveal className="skill-group" data-testid={`skills-${key}`}>
      <p className="skill-label">{group}</p>
      {reduced ? (
        <ul className="skill-chips" aria-label={`${group} skills`}>
          {labels.map((l) => <Chip key={l} label={l} staticTags />)}
        </ul>
      ) : (
        <div
          ref={rowEl}
          className="marquee"
          onPointerEnter={onEnter}
          onPointerLeave={onLeave}
          onFocus={onFocus}
          onBlur={onBlur}
        >
          <div ref={track} className="marquee-track">
            {Array.from({ length: copies }, (_, copy) => renderSet(copy, copy === 0 ? firstSet : undefined))}
          </div>
        </div>
      )}
    </div>
  );
};

export const SkillRows = () => {
  const section = useRef(null);
  const rows = useRef(new Set());
  const reduced = useReducedMotion();
  const register = useCallback((c) => {
    rows.current.add(c);
    return () => rows.current.delete(c);
  }, []);

  // Scroll velocity speeds the rows up and skews them slightly; both ease back to calm.
  useEffect(() => {
    if (reduced) return;
    const s = { boost: 0, skew: 0 };
    let st;
    const tick = () => {
      const v = st.getVelocity();
      s.boost += (Math.min(1, Math.abs(v) / 1600) * 5 - s.boost) * 0.08;
      s.skew += (Math.max(-7, Math.min(7, -v / 260)) - s.skew) * 0.1;
      rows.current.forEach((c) => {
        c.tween.timeScale((1 + s.boost) * c.hover.v);
        gsap.set(c.track, { skewX: s.skew });
      });
    };
    st = ScrollTrigger.create({
      trigger: section.current,
      start: "top bottom",
      end: "bottom top",
      onToggle: (self) => {
        if (self.isActive) {
          gsap.ticker.add(tick);
        } else {
          gsap.ticker.remove(tick);
          rows.current.forEach((c) => gsap.set(c.track, { skewX: 0 }));
        }
      },
    });
    return () => {
      gsap.ticker.remove(tick);
      st.kill();
    };
  }, [reduced]);

  return (
    <section id="skills" ref={section} data-testid="skills-section" className="section">
      <SectionIndex n="04" label="Skills" />
      <h2 className="section-title mt-6">Skills</h2>
      <div className="mt-16 flex flex-col gap-12">
        {skills.map((s, i) => (
          <Row key={s.group} group={s.group} items={s.items} index={i} reduced={reduced} register={register} />
        ))}
      </div>
    </section>
  );
};
