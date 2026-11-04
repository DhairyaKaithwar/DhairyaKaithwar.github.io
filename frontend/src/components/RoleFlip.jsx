import { useEffect, useRef, useState } from "react";
import { gsap, decode, MQ } from "@/lib/motion";

const CYCLE = 2.5; // seconds per role: 1.65 hold + 0.35 flip out + 0.5 flip in
const SWAP_AT = 2.0; // the text changes at this point of a cycle

// The rotating role card. Whatever interrupts it (a theme switch, a hidden tab, reduced motion, a jump
// scroll), it always ends on a clean role name, never half-decoded text.
export const RoleFlip = ({ roles }) => {
  const ref = useRef(null);
  const [reduced, setReduced] = useState(() => window.matchMedia(MQ.reduced).matches);

  useEffect(() => {
    const mq = window.matchMedia(MQ.reduced);
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  useEffect(() => {
    const el = ref.current;
    const textNode = () => el.firstChild;
    const show = (i) => { if (textNode()) textNode().nodeValue = roles[i]; };
    if (reduced) {
      gsap.set(el, { rotateX: 0, opacity: 1 });
      show(0);
      return;
    }
    const decodes = [];
    const tl = gsap.timeline({ repeat: -1 });
    roles.forEach((_, k) => {
      const next = roles[(k + 1) % roles.length];
      tl.to(el, { rotateX: -90, opacity: 0.4, duration: 0.35, ease: "power2.in" }, "+=1.65")
        .call(() => { decodes.push(decode(el, next, { duration: 0.5 })); })
        .fromTo(el, { rotateX: 90, opacity: 0.4 }, { rotateX: 0, opacity: 1, duration: 0.5, ease: "back.out(1.6)", immediateRender: false });
    });
    // Back to a clean resting state: right text, card flat, timeline restarted at the start of that role.
    const settle = () => {
      decodes.forEach((d) => d.kill());
      decodes.length = 0;
      const t = tl.time() % (roles.length * CYCLE);
      const c = Math.floor(t / CYCLE);
      const idx = (t % CYCLE) >= SWAP_AT ? (c + 1) % roles.length : c;
      tl.seek(idx * CYCLE);
      gsap.set(el, { rotateX: 0, opacity: 1 });
      show(idx);
    };
    const onVisible = () => { if (document.visibilityState === "visible") settle(); };
    window.addEventListener("themechange", settle);
    document.addEventListener("visibilitychange", onVisible);
    let lastY = window.scrollY;
    const guard = gsap.ticker.add(() => {
      const y = window.scrollY;
      if (Math.abs(y - lastY) > 350) settle(); // a jump scroll
      lastY = y;
    });
    return () => {
      window.removeEventListener("themechange", settle);
      document.removeEventListener("visibilitychange", onVisible);
      gsap.ticker.remove(guard);
      tl.kill();
      decodes.forEach((d) => d.kill());
      gsap.set(el, { rotateX: 0, opacity: 1 });
      show(0);
    };
  }, [roles, reduced]);

  return (
    <span className="role-wrap" aria-hidden="true">
      <span ref={ref} className="role-card" data-testid="hero-role-card">{roles[0]}</span>
    </span>
  );
};
