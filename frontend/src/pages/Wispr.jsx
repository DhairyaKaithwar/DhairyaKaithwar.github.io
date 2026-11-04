import { useRef } from "react";
import { Link } from "react-router-dom";
import { Placeholder } from "@/components/Placeholder";
import { useReveal } from "@/lib/smoothScroll";
import { useHeadingReveals } from "@/lib/headings";

// Every block stays a placeholder until Dhairya writes it in his own words.
const logItems = [1, 2, 3, 4];
const flowNotes = [1, 2, 3];

export default function Wispr() {
  const ref = useRef(null);
  useReveal(ref);
  useHeadingReveals(ref);
  return (
    <main ref={ref} data-testid="wispr-page" className="section min-h-[100dvh]">
      {/* 1. Heading and intro */}
      <header data-reveal className="text-measure">
        <h1 className="section-title">How I built this with my voice</h1>
        <p className="mt-6">
          <Placeholder>one-line intro</Placeholder>
        </p>
      </header>

      {/* 2. Video */}
      <div data-reveal data-testid="wispr-video" className="video-slot mt-16">
        <Placeholder>three-minute video embed</Placeholder>
      </div>

      {/* 3. Voice build log */}
      <section data-testid="voice-build-log" className="mt-24 text-measure">
        <h2 className="section-title">Voice build log</h2>
        <ol data-reveal className="wispr-log mt-8">
          {logItems.map((n) => (
            <li key={n} data-testid={`voice-build-log-item-${n}`}>
              <p><span className="wispr-label">What I said</span> <Placeholder>entry {n}</Placeholder></p>
              <p><span className="wispr-label">What went wrong</span> <Placeholder>entry {n}</Placeholder></p>
              <p><span className="wispr-label">How I fixed it</span> <Placeholder>entry {n}</Placeholder></p>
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
            <p className="mt-3"><Placeholder>typed prompt</Placeholder></p>
          </div>
          <div className="wispr-card">
            <span className="wispr-label">What I actually said</span>
            <p className="mt-3"><Placeholder>full spoken prompt</Placeholder></p>
          </div>
        </div>
      </section>

      {/* 5. Notes on Flow for Indian users */}
      <section data-testid="wispr-flow-notes" className="mt-24 text-measure">
        <h2 className="section-title">Notes on Flow for Indian users</h2>
        <ul data-reveal className="mt-8 flex flex-col gap-3 list-disc pl-5">
          {flowNotes.map((n) => (
            <li key={n}><Placeholder>observation {n}</Placeholder></li>
          ))}
        </ul>
      </section>

      {/* 6. Setup item */}
      <p data-reveal data-testid="wispr-setup-item" className="mt-24 text-measure">
        <span className="wispr-label">My $3,000 setup item</span>{" "}
        <Placeholder>setup item</Placeholder>
      </p>

      <p data-reveal className="mt-24">
        <Link to="/" className="wispr-back">← Back to the home page</Link>
      </p>
    </main>
  );
}
