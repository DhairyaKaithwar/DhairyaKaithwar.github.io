import { useEffect, useRef } from "react";
import { ArrowUpRight } from "@phosphor-icons/react";
import { gsap, isFinePointer, prefersReduced } from "@/lib/motion";

// Slight magnetic pull toward the pointer (desktop, fine pointer, motion allowed).
const useMagnet = (ref, enabled) => {
  useEffect(() => {
    const el = ref.current;
    if (!enabled || !el || prefersReduced() || !isFinePointer()) return;
    const x = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3.out" });
    const y = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3.out" });
    const move = (e) => {
      const r = el.getBoundingClientRect();
      x((e.clientX - (r.left + r.width / 2)) * 0.22);
      y((e.clientY - (r.top + r.height / 2)) * 0.3);
    };
    const leave = () => { x(0); y(0); };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      gsap.set(el, { x: 0, y: 0 });
    };
  }, [ref, enabled]);
};

export const PillButton = ({ href, label, testId, title, external, magnetic, Icon = ArrowUpRight, onClick }) => {
  const ref = useRef(null);
  const missing = !href;
  useMagnet(ref, magnetic);
  return (
    <a
      ref={ref}
      href={missing ? "#" : href}
      data-testid={testId}
      title={missing ? `Placeholder: ${label} link missing` : title}
      className="pill"
      {...(external && !missing ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      onClick={missing ? (e) => e.preventDefault() : onClick}
    >
      <span className="pill-label">
        <span>{label}</span>
        <span aria-hidden="true">{label}</span>
      </span>
      <span className="pill-icon">
        <Icon size={16} weight="light" />
      </span>
    </a>
  );
};
