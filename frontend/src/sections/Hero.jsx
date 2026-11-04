import { useLayoutEffect, useRef } from "react";
import { ArrowDown } from "@phosphor-icons/react";
import { PillButton } from "@/components/Soft";
import { Halftone } from "@/components/Halftone";
import { GrainField } from "@/components/GrainField";
import { RoleFlip } from "@/components/RoleFlip";
import { hero, roles } from "@/content";
import { gsap, SplitText, EASE, DUR, STAGGER, MQ } from "@/lib/motion";

// React never reconciles the name again, so SplitText can split it safely and revert it on cleanup.
const NAME = { __html: "Dhairya <em>Kaithwar</em>" };

const scrollTo = (id) => (e) => {
  const el = document.getElementById(id);
  if (!el) return;
  e.preventDefault();
  if (window.__lenis) window.__lenis.scrollTo(el, { duration: 1.6 });
  else el.scrollIntoView({ behavior: "smooth" });
};

// The name's letters rise after the intro, then lean gently toward the cursor (desktop, fine pointer).
const useHeroReveal = (ref, ready) => {
  useLayoutEffect(() => {
    if (!ready) return;
    const mm = gsap.matchMedia();
    mm.add(MQ.motion, () => {
      const q = gsap.utils.selector(ref.current);
      const split = SplitText.create(q(".hero-name")[0], { type: "chars" });
      const tl = gsap.timeline({ defaults: { ease: EASE } });
      tl.fromTo(split.chars, { yPercent: 70, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.9, stagger: 0.035 }, 0)
        .fromTo(q(".hero-eyebrow"), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.6 }, 0)
        .fromTo(q(".role-wrap"), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.6 }, 0.35)
        .fromTo(q(".hero-in"), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: DUR.reveal * 0.8, stagger: STAGGER.tight }, 0.45);
      return () => { tl.kill(); split.revert(); };
    });
    mm.add(`${MQ.finePointer} and ${MQ.motion}`, () => {
      const el = ref.current.querySelector(".hero-name");
      const chars = () => [...el.querySelectorAll("div, span")].filter((n) => n.children.length === 0 && n.textContent.trim());
      let cs = [];
      let tos = [];
      const build = () => {
        cs = chars();
        tos = cs.map((c) => ({
          rot: gsap.quickTo(c, "rotation", { duration: 0.6, ease: "power3.out" }),
          x: gsap.quickTo(c, "x", { duration: 0.6, ease: "power3.out" }),
        }));
      };
      const lean = (e) => {
        if (!cs.length) build();
        const hr = ref.current.getBoundingClientRect();
        if (hr.bottom < 0 || hr.top > window.innerHeight) return;
        cs.forEach((c, i) => {
          const r = c.getBoundingClientRect();
          const dx = e.clientX - (r.left + r.width / 2);
          const dy = e.clientY - (r.top + r.height / 2);
          const d = Math.hypot(dx, dy);
          const k = Math.max(0, 1 - d / 520); // letters near the cursor lean the most
          tos[i].rot(Math.max(-9, Math.min(9, (dx / 520) * 9)) * k);
          tos[i].x(Math.max(-12, Math.min(12, (dx / 520) * 12)) * k);
        });
      };
      const rest = () => tos.forEach((t) => { t.rot(0); t.x(0); });
      window.addEventListener("pointermove", lean, { passive: true });
      document.documentElement.addEventListener("pointerleave", rest);
      return () => {
        window.removeEventListener("pointermove", lean);
        document.documentElement.removeEventListener("pointerleave", rest);
        cs.forEach((c) => gsap.set(c, { rotation: 0, x: 0 }));
      };
    });
    return () => mm.revert();
  }, [ref, ready]);
};

// The faint "Portfolio." word (the intro's landing spot) and the copy drift away as the timeline arrives.
const useHeroScroll = (ref) => {
  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(MQ.motion, () => {
      const q = gsap.utils.selector(ref.current);
      const scrub = { trigger: ref.current, start: "top top", end: "bottom top", scrub: true };
      gsap.to(q(".hero-word"), { yPercent: -22, ease: "none", scrollTrigger: scrub });
      gsap.to(q(".hero-fade"), {
        opacity: 0, y: -40, ease: "none",
        scrollTrigger: { trigger: ref.current, start: "30% top", end: "bottom top", scrub: true },
      });
      gsap.fromTo(q(".scroll-cue"), { opacity: 1 }, {
        opacity: 0, ease: "none",
        scrollTrigger: { trigger: ref.current, start: "top top", end: "12% top", scrub: true },
      });
    });
    return () => mm.revert();
  }, [ref]);
};

export const Hero = ({ ready, portrait }) => {
  const ref = useRef(null);
  useHeroReveal(ref, ready);
  useHeroScroll(ref);

  return (
    <section ref={ref} data-testid="hero-section" className={`hero ${ready ? "is-ready" : ""}`}>
      <GrainField />
      <div className="hero-visual">
        <span data-hero-title data-testid="hero-title" className="hero-word" aria-hidden="true" style={{ visibility: ready ? "visible" : "hidden" }}>
          Portfolio<span className="title-dot" />
        </span>
        <Halftone play={portrait ?? ready} />
        <div className="hud" aria-hidden="true"><i /><i /><i /><i /></div>
      </div>
      <div className="hero-inner">
        <h1 className="hero-heading hero-fade" data-testid="hero-greeting">
          <span className="mono hero-eyebrow">Hi, I'm</span>
          <span className="hero-name" data-testid="hero-name" dangerouslySetInnerHTML={NAME} />
        </h1>
        <div className="hero-copy hero-fade">
          <div className="hero-role">
            <span className="sr-only">{roles.join(", ")}</span>
            <RoleFlip roles={roles} />
          </div>
          <p data-testid="hero-positioning" className="hero-in hero-lead">{hero.positioning}</p>
          <p data-testid="hero-subline" className="hero-in secondary mt-4">{hero.subline}</p>
          <div className="hero-in hero-cta">
            <PillButton href="#museum" label="See what broke" Icon={ArrowDown} onClick={scrollTo("museum")} testId="hero-cta-museum" magnetic />
            <a href="#contact" className="hero-text-link" onClick={scrollTo("contact")} data-testid="hero-link-contact">Contact</a>
          </div>
        </div>
      </div>
      <div className="scroll-cue" aria-hidden="true"><span /></div>
    </section>
  );
};
