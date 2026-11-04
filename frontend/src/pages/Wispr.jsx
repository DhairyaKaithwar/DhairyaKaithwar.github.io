import { useRef } from "react";
import { Link } from "react-router-dom";
import { useReveal } from "@/lib/smoothScroll";
import { useHeadingReveals } from "@/lib/headings";

const VIDEO_PREVIEW = "https://drive.google.com/file/d/1hv5yEAhoAvYU0OViLajzj0gfv2xsY-Wa/preview";
const VIDEO_LINK = "https://drive.google.com/file/d/1hv5yEAhoAvYU0OViLajzj0gfv2xsY-Wa/view?usp=drive_link";

const log = [
  {
    title: '"Year" became "ear"',
    said: '"One big year rolls as you scroll." (9:06pm)',
    wrong: 'Flow wrote "ear", the builder\'s plan included it, and I had to say "There is no EAR here. The big number rolls digit by digit. No graphics needed. It is just large text."',
    fixed: "I dictated a numbered list of seven corrections (9:33pm) before I approved the plan.",
  },
  {
    title: "The intro animation was misread",
    said: 'the dot and letter-tumble reference, then the correction "no single letter moves. All the letters of Dhairya scramble one at a time until they spell Portfolio."',
    wrong: "the plan moved a single letter instead.",
    fixed: "I restated the motion as one rule and told the builder to ask me to name the frame if the result was off (12:18am).",
  },
];

const flowNotes = [
  'Hinglish: I dictated mixed Hindi-English in Roman script, such as "to phir kaise karun?", and Flow kept it readable instead of garbling it.',
  'Names and technical words: it respelled "year" as "ear", "Lenis" as "Lennys" and "21st.dev" as "twentyfirst.dev". Nothing broke, but each one needed a correction.',
  "Long structured prompts: it turned my spoken lists into clean numbered and bulleted prompts, such as the seven corrections and the timeline brief, at about 40 words per minute.",
];

export default function Wispr() {
  const ref = useRef(null);
  useReveal(ref);
  useHeadingReveals(ref);
  return (
    <main ref={ref} data-testid="wispr-page" className="section min-h-[100dvh]">
      {/* 1. Heading and intro */}
      <header data-reveal className="text-measure">
        <h1 className="section-title">How I built this with my voice</h1>
        <p className="mt-6" data-testid="wispr-intro">
          I built this portfolio by speaking to Wispr Flow instead of typing. Every prompt, correction and bug report below is something I said out loud.
        </p>
      </header>

      {/* 2. Video */}
      <div data-reveal className="mt-16">
        <div data-testid="wispr-video" className="video-slot">
          <iframe
            src={VIDEO_PREVIEW}
            title="Three-minute video: how I built this portfolio with my voice"
            loading="lazy"
            allow="autoplay; fullscreen"
          />
        </div>
        <p className="mt-6">
          <a href={VIDEO_LINK} target="_blank" rel="noopener noreferrer" className="wispr-back" data-testid="wispr-video-link">Open the video in a new tab</a>
        </p>
      </div>

      {/* 3. Voice build log */}
      <section data-testid="voice-build-log" className="mt-24 text-measure">
        <h2 className="section-title">Voice build log</h2>
        <ol data-reveal className="wispr-log mt-8">
          {log.map((e, i) => (
            <li key={e.title} data-testid={`voice-build-log-item-${i + 1}`}>
              <p className="wispr-log-title">{e.title}</p>
              <p><span className="wispr-label">What I said</span> {e.said}</p>
              <p><span className="wispr-label">What went wrong</span> {e.wrong}</p>
              <p><span className="wispr-label">How I fixed it</span> {e.fixed}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* 4. Before and after */}
      <section data-testid="wispr-before-after" className="mt-24">
        <h2 className="section-title text-measure">Typed versus spoken</h2>
        <div data-reveal className="wispr-compare mt-8">
          <div className="wispr-card">
            <span className="wispr-label">The one line I would have typed</span>
            <p className="mt-3">"Add a dark mode switch with a pull cord."</p>
          </div>
          <div className="wispr-card">
            <span className="wispr-label">What I actually said (1:00am)</span>
            <p className="mt-3">
              "Add a light and dark mode switch, like reference to frames 1 and 2: a thin cord hanging from the top right with a small knob. Clicking or pulling it toggles the theme with a soft 400 ms crossfade. Use my light and dark colors from the design system. Default to our visitor system settings. Remember their choice and make the switch keyboard accessible with a clear label."
            </p>
          </div>
        </div>
      </section>

      {/* 5. Notes on Flow for Indian users */}
      <section data-testid="wispr-flow-notes" className="mt-24 text-measure">
        <h2 className="section-title">Notes on Flow for Indian users</h2>
        <ul data-reveal className="mt-8 flex flex-col gap-3 list-disc pl-5">
          {flowNotes.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      </section>

      <p data-reveal className="mt-24">
        <Link to="/" className="wispr-back">← Back to the home page</Link>
      </p>
    </main>
  );
}
