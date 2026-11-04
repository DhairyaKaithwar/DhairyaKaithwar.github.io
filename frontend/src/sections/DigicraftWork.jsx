import { useEffect, useRef } from "react";
import { gsap, EASE, DUR, STAGGER, MQ } from "@/lib/motion";
import { digicraft, digicraftAlso } from "@/content";
import { SectionIndex } from "@/components/SectionIndex";
import { Crosshairs } from "@/components/BlueprintGrid";
import { DC1 } from "@/components/viz/DC1";
import { DC2 } from "@/components/viz/DC2";
import { Viz3 as DC3 } from "@/components/viz/Viz3";
import { DC4 } from "@/components/viz/DC4";
import { DC5 } from "@/components/viz/DC5";

const TITLE = { __html: "Work at <em>Digicraft</em>" };
const TONES = ["act", "cream", "fix", "signal", "fail"]; // 01 lavender, 02 cream, 03 mint, 04 orange, 05 coral
const VIZ = [DC1, DC2, DC3, DC4, DC5];
const pad = (n) => String(n).padStart(2, "0");

export const DigicraftWork = () => {
  const root = useRef(null);
  const grid = useRef(null);

  // Cards stagger in; on desktop with a mouse they tilt slightly toward the pointer.
  useEffect(() => {
    const mm = gsap.matchMedia();
    const cards = [...grid.current.children];
    mm.add(MQ.motion, () => {
      gsap.from(cards, {
        opacity: 0, y: 44, duration: DUR.slow, ease: EASE, stagger: STAGGER.loose,
        scrollTrigger: { trigger: grid.current, start: "top 85%", once: true },
      });
    });
    mm.add(`${MQ.finePointer} and ${MQ.motion}`, () => {
      const off = cards.map((card) => {
        gsap.set(card, { transformPerspective: 900 });
        const rx = gsap.quickTo(card, "rotationX", { duration: 0.5, ease: "power3.out" });
        const ry = gsap.quickTo(card, "rotationY", { duration: 0.5, ease: "power3.out" });
        const move = (e) => {
          const r = card.getBoundingClientRect();
          ry(((e.clientX - r.left) / r.width - 0.5) * 6);
          rx(-((e.clientY - r.top) / r.height - 0.5) * 6);
          card.style.setProperty("--mx", `${e.clientX - r.left}px`);
          card.style.setProperty("--my", `${e.clientY - r.top}px`);
        };
        const leave = () => { rx(0); ry(0); };
        card.addEventListener("pointermove", move);
        card.addEventListener("pointerleave", leave);
        return () => { card.removeEventListener("pointermove", move); card.removeEventListener("pointerleave", leave); };
      });
      return () => off.forEach((f) => f());
    });
    return () => mm.revert();
  }, []);

  return (
    <section id="work" ref={root} data-testid="digicraft-section" className="dc-wrap">
      <div className="panel dc-panel">
        <Crosshairs />
        <div className="dc-top">
          <SectionIndex n="02" label="Work" testId="digicraft-label" />
          <h2 className="section-title dc-title" dangerouslySetInnerHTML={TITLE} />
        </div>
        <div ref={grid} className="dc-grid" data-testid="digicraft-grid">
          {digicraft.map((d, i) => {
            const Viz = VIZ[i];
            return (
              <article key={d.title} className={`exhibit-card dc-card dc-${i + 1} tone-${TONES[i]}`} data-testid={`digicraft-card-${i + 1}`}>
                <div className="exhibit-spot" aria-hidden="true" />
                <header className="exhibit-head">
                  <span className="mono exhibit-no">{pad(i + 1)}</span>
                </header>
                <h3 className="exhibit-title">{d.title}</h3>
                <div className="viz dc-viz" aria-hidden="true"><Viz /></div>
                <p className="dc-line">{d.line}</p>
                <ul className="dc-chips">
                  {d.chips.map((c) => <li key={c} className="chip">{c}</li>)}
                  {d.link && (
                    <li><a className="chip chip-link" href={d.link.href} data-testid={`digicraft-link-${i + 1}`}>{d.link.label}</a></li>
                  )}
                </ul>
              </article>
            );
          })}
        </div>
        <div className="dc-also">
          <span className="mono dc-also-label">Also</span>
          <ul className="dc-chips">
            {digicraftAlso.map((a) => <li key={a} className="chip">{a}</li>)}
          </ul>
        </div>
      </div>
    </section>
  );
};
