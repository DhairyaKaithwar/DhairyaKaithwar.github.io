import { useCallback, useRef, useState } from "react";
import { useReveal, useCountUp } from "@/lib/smoothScroll";
import { useHeadingReveals } from "@/lib/headings";
import { useScrambleLabels } from "@/lib/scramble";
import { Hero } from "@/sections/Hero";
import { Intro } from "@/components/Intro";
import { Timeline } from "@/sections/Timeline";
import { MuseumOfFailures } from "@/sections/MuseumOfFailures";
import { Skills, Achievements, Contact } from "@/sections/Closing";

const INTRO_KEY = "introSeen";
const skipIntro = () => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return true;
  try { return sessionStorage.getItem(INTRO_KEY) === "1"; } catch (e) { return false; }
};

export default function Home() {
  const ref = useRef(null);
  const [ready, setReady] = useState(skipIntro);
  const [portrait, setPortrait] = useState(skipIntro);
  const onWipe = useCallback(() => setPortrait(true), []);
  const onIntroDone = useCallback(() => {
    try { sessionStorage.setItem(INTRO_KEY, "1"); } catch (e) { /* storage unavailable */ }
    setReady(true);
  }, []);
  useReveal(ref);
  useHeadingReveals(ref);
  useScrambleLabels(ref);
  useCountUp(ref);
  return (
    <main ref={ref} data-testid="home-page">
      {!ready && <Intro onDone={onIntroDone} onWipe={onWipe} />}
      <Hero ready={ready} portrait={portrait} />
      <Timeline />
      <MuseumOfFailures />
      <Skills />
      <Achievements />
      <Contact />
    </main>
  );
}
