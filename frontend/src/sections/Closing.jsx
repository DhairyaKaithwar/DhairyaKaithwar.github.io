import { useEffect, useRef } from "react";
import { ArrowUp } from "@phosphor-icons/react";
import { PillButton } from "@/components/Soft";
import { Odometer } from "@/components/Odometer";
import { SectionIndex } from "@/components/SectionIndex";
import { LightField } from "@/components/LightField";
import { Crosshairs } from "@/components/BlueprintGrid";
import { gsap, SplitText, EASE, DUR, MQ, prefersReduced } from "@/lib/motion";
import { SkillRows } from "@/components/SkillRows";
import { achievementTiles, links, contact } from "@/content";

export const Skills = SkillRows;

// A thin circular gauge that fills to the figure itself (99.37%). It adds no new number.
const isPercentile = (t) => /percentile/.test(t.rest);

const Gauge = ({ value }) => {
  const ring = useRef(null);
  useEffect(() => {
    const el = ring.current;
    const mm = gsap.matchMedia();
    mm.add(MQ.motion, () => {
      gsap.set(el, { drawSVG: "0% 0%" });
      const tween = gsap.to(el, {
        drawSVG: `0% ${value}%`, duration: 1.8, ease: EASE, delay: 0.4,
        scrollTrigger: { trigger: el, start: "top 88%", once: true },
      });
      return () => { tween.scrollTrigger?.kill(); tween.kill(); };
    });
    mm.add(MQ.reduced, () => { gsap.set(el, { drawSVG: `0% ${value}%` }); });
    return () => mm.revert();
  }, [value]);
  return (
    <svg className="gauge" viewBox="0 0 64 64" aria-hidden="true">
      <circle className="gauge-track" cx="32" cy="32" r="27" />
      <circle ref={ring} className="gauge-fill" cx="32" cy="32" r="27" transform="rotate(-90 32 32)" />
    </svg>
  );
};

export const Achievements = () => {
  const grid = useRef(null);

  // Tiles stagger in; on desktop with a mouse they tilt slightly toward the pointer.
  useEffect(() => {
    const mm = gsap.matchMedia();
    const tiles = [...grid.current.children];
    mm.add(MQ.motion, () => {
      gsap.from(tiles, {
        opacity: 0, y: 48, duration: DUR.slow, ease: EASE, stagger: 0.12,
        scrollTrigger: { trigger: grid.current, start: "top 82%", once: true },
      });
    });
    mm.add(`${MQ.finePointer} and ${MQ.motion}`, () => {
      const cleanups = tiles.map((tile) => {
        gsap.set(tile, { transformPerspective: 900 });
        const rx = gsap.quickTo(tile, "rotationX", { duration: 0.5, ease: "power3.out" });
        const ry = gsap.quickTo(tile, "rotationY", { duration: 0.5, ease: "power3.out" });
        const move = (e) => {
          const r = tile.getBoundingClientRect();
          ry(((e.clientX - r.left) / r.width - 0.5) * 8);
          rx(-((e.clientY - r.top) / r.height - 0.5) * 8);
        };
        const leave = () => { rx(0); ry(0); };
        tile.addEventListener("pointermove", move);
        tile.addEventListener("pointerleave", leave);
        return () => {
          tile.removeEventListener("pointermove", move);
          tile.removeEventListener("pointerleave", leave);
        };
      });
      return () => cleanups.forEach((c) => c());
    });
    return () => mm.revert();
  }, []);

  return (
    <section id="achievements" data-testid="achievements-section" className="section">
      <SectionIndex n="05" label="Achievements" />
      <h2 className="section-title mt-6">Achievements</h2>
      <div ref={grid} className="stat-grid" data-testid="achievements-list">
        {achievementTiles.map((t, i) => (
          <div key={t.caption} className={`stat-tile ${isPercentile(t) ? "has-gauge" : ""}`} data-testid={`achievement-tile-${i + 1}`}>
            {isPercentile(t) && <Gauge value={parseFloat(t.figure)} />}
            <p className="stat-figure">
              {t.lead && <span className="stat-small">{t.lead}</span>}
              {t.count ? <Odometer value={t.figure} delay={0.3 + i * 0.12} /> : <span>{t.figure}</span>}
              {t.rest && <span className="stat-rest">{t.rest.trim()}</span>}
            </p>
            <p className="stat-caption secondary">{t.caption}</p>
          </div>
        ))}
      </div>
    </section>
  );
};

const toTop = () => {
  if (window.__lenis) window.__lenis.scrollTo(0, { duration: 1.8, easing: (t) => 1 - Math.pow(1 - t, 4) });
  else window.scrollTo({ top: 0, behavior: prefersReduced() ? "auto" : "smooth" });
};

const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const [statementA, statementB] = contact.statement.split("reliable");
const STATEMENT = { __html: `${esc(statementA)}<em>reliable</em>${esc(statementB)}` };

export const Contact = () => {
  const root = useRef(null);

  // The closing statement rises word by word.
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(MQ.motion, () => {
      const h = root.current.querySelector(".contact-statement");
      const split = SplitText.create(h, { type: "words", mask: "words" });
      gsap.from(split.words, {
        yPercent: 115, duration: 1, ease: EASE, stagger: 0.09, onComplete: () => split.revert(),
        scrollTrigger: { trigger: h, start: "top 82%", once: true },
      });
      return () => split.revert();
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} id="contact" data-testid="contact-section" className="contact-wrap">
      <div className="panel contact-band">
        <LightField />
        <Crosshairs />
        <div className="contact-inner">
          <SectionIndex n="06" label="Contact" />
          <h2 className="contact-statement" data-testid="contact-statement" dangerouslySetInnerHTML={STATEMENT} />
          <div data-reveal className="mt-12 flex flex-wrap justify-center gap-3">
            <PillButton href={links.email} label="Email" testId="contact-email-btn" />
            <PillButton href={links.linkedin} label="LinkedIn" external testId="contact-linkedin-btn" />
          </div>
        </div>
      </div>
      <div data-reveal className="back-top-row">
        <button type="button" onClick={toTop} className="back-top" data-testid="contact-back-to-top">
          <span className="pill-label">
            <span>Back to top</span>
            <span aria-hidden="true">Back to top</span>
          </span>
          <ArrowUp size={16} weight="light" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
};
