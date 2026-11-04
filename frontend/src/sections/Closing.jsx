import { useEffect, useRef } from "react";
import { ArrowUp, FileText, LinkedinLogo, GithubLogo, EnvelopeSimple } from "@phosphor-icons/react";
import { PillButton } from "@/components/Soft";
import { SectionIndex } from "@/components/SectionIndex";
import { LightField } from "@/components/LightField";
import { Crosshairs } from "@/components/BlueprintGrid";
import { gsap, SplitText, EASE, MQ, prefersReduced } from "@/lib/motion";
import { SkillRows } from "@/components/SkillRows";
import { links, contact } from "@/content";

export const Skills = SkillRows;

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
      gsap.fromTo(split.words, { yPercent: 115 }, {
        yPercent: 0, duration: 1, ease: EASE, stagger: 0.09, onComplete: () => split.revert(),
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
          <SectionIndex n="05" label="Contact" />
          <h2 className="contact-statement" data-testid="contact-statement" dangerouslySetInnerHTML={STATEMENT} />
          <div data-reveal className="contact-links">
            <PillButton href={links.resume} label="Resume" Icon={FileText} external testId="contact-resume-btn" />
            <PillButton href={links.linkedin} label="LinkedIn" Icon={LinkedinLogo} external testId="contact-linkedin-btn" />
            <PillButton href={links.github} label="GitHub" Icon={GithubLogo} external testId="contact-github-btn" />
            <PillButton href={links.email} label="Email" Icon={EnvelopeSimple} testId="contact-email-btn" />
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
