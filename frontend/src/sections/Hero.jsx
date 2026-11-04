import { useLayoutEffect, useRef } from "react";
import { PillButton } from "@/components/Soft";
import { Halftone } from "@/components/Halftone";
import { GrainField } from "@/components/GrainField";
import { RoleFlip } from "@/components/RoleFlip";
import { hero, links, roles } from "@/content";
import { gsap, SplitText, EASE, DUR, STAGGER, MQ } from "@/lib/motion";

// React never reconciles this text again, so SplitText can split and revert it safely.
const GREETING = { __html: "Hi, I'm <em>Dhairya</em>. I am a" };

const buttons = [
  { label: "Resume", id: "resume", href: links.resume, external: true },
  { label: "LinkedIn", id: "linkedin", href: links.linkedin, external: true },
  { label: "GitHub", id: "github", href: links.github, external: true },
  { label: "Email", id: "email", href: links.email },
];

// Greeting words rise first, then the role card, lead, subline and buttons follow.
// The greeting is readable within ~1s of the intro ending.
const useHeroReveal = (ref, ready) => {
  useLayoutEffect(() => {
    if (!ready) return;
    const mm = gsap.matchMedia();
    mm.add(MQ.motion, () => {
      const q = gsap.utils.selector(ref.current);
      const split = SplitText.create(q(".hero-greet-text")[0], { type: "words", mask: "words" });
      const tl = gsap.timeline({ defaults: { ease: EASE }, onComplete: () => split.revert() });
      tl.fromTo(split.words, { yPercent: 110 }, { yPercent: 0, duration: 0.7, stagger: 0.05 }, 0)
        .fromTo(q(".role-wrap"), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.6 }, 0.3)
        .fromTo(q(".hero-in"), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: DUR.reveal * 0.8, stagger: STAGGER.tight }, 0.4);
      return () => { split.revert(); };
    });
    return () => mm.revert();
  }, [ref, ready]);
};

// Portrait and the faint "Portfolio." word drift at different speeds; the copy fades as the timeline arrives.
const useHeroScroll = (ref) => {
  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(MQ.motion, () => {
      const q = gsap.utils.selector(ref.current);
      const scrub = { trigger: ref.current, start: "top top", end: "bottom top", scrub: true };
      gsap.to(q(".hero-word"), { yPercent: -22, ease: "none", scrollTrigger: scrub });
      gsap.to(q(".hero-inner"), {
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
      <span className="mono hero-index" aria-hidden="true">00</span>
      <div className="hero-visual">
        <span data-hero-title data-testid="hero-title" className="hero-word" aria-hidden="true" style={{ visibility: ready ? "visible" : "hidden" }}>
          Portfolio<span className="title-dot" />
        </span>
        <Halftone play={portrait ?? ready} />
        <div className="hud" aria-hidden="true"><i /><i /><i /><i /></div>
      </div>
      <div className="hero-inner">
        <div className="hero-copy">
          <h1 className="hero-greeting" data-testid="hero-greeting">
            <span className="hero-greet-text" dangerouslySetInnerHTML={GREETING} />
            <span className="sr-only"> {roles.join(", ")}</span>
            <RoleFlip roles={roles} />
          </h1>
          <p data-testid="hero-positioning" className="hero-in hero-lead">{hero.positioning}</p>
          <p data-testid="hero-subline" className="hero-in secondary mt-4">{hero.subline}</p>
          <div className="hero-in mt-10 flex flex-wrap gap-3">
            {buttons.map((b) => (
              <PillButton key={b.id} href={b.href} label={b.label} external={b.external} testId={`hero-${b.id}-btn`} magnetic />
            ))}
          </div>
        </div>
      </div>
      <div className="scroll-cue" aria-hidden="true"><span /></div>
    </section>
  );
};
