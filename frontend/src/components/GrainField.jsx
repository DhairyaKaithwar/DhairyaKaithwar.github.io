import { useEffect, useRef } from "react";
import { gsap, MQ } from "@/lib/motion";
import { createGL, NOISE } from "@/lib/gl";

// Slow grain-gradient field: deep warm black with faint orange and lavender drifts. Written by hand.
const FRAG = `
precision mediump float;
uniform vec2 uRes; uniform float uT; uniform float uDark;
${NOISE}
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 p = uv * vec2(uRes.x / uRes.y, 1.0) * 1.5;
  float t = uT * 0.035;
  vec2 q = vec2(fbm(p + t), fbm(p + vec2(5.2, 1.3) - t));
  float f = fbm(p + 2.2 * q + t * 0.5);
  float right = smoothstep(0.25, 1.0, uv.x) * (1.0 - abs(uv.y - 0.5) * 1.3);
  vec3 orange = vec3(1.0, 0.66, 0.27);
  vec3 lav = vec3(0.94, 0.84, 1.0);
  vec3 dark = vec3(0.055, 0.055, 0.05);
  dark += orange * smoothstep(0.45, 0.95, f) * 0.13 * (0.35 + right);
  dark += lav * smoothstep(0.4, 0.9, q.x) * 0.06 * (0.4 + uv.x);
  vec3 light = vec3(1.0, 1.0, 0.92);
  light = mix(light, orange, smoothstep(0.45, 0.95, f) * 0.16 * (0.35 + right));
  light = mix(light, lav, smoothstep(0.4, 0.9, q.x) * 0.22 * (0.4 + uv.x));
  vec3 col = mix(light, dark, uDark);
  float vig = smoothstep(1.25, 0.35, length((uv - 0.5) * vec2(1.1, 1.0)));
  col = mix(mix(light, dark, uDark) * 0.92, col, vig);
  gl_FragColor = vec4(col, 1.0);
}
`;

const isDark = () => (document.documentElement.classList.contains("dark") ? 1 : 0);

export const GrainField = () => {
  const canvas = useRef(null);

  useEffect(() => {
    const el = canvas.current;
    const wrap = el.parentElement;
    const mm = gsap.matchMedia();
    let cleanup = () => {};
    mm.add({ still: MQ.reduced, live: MQ.motion }, (ctx) => {
      const still = ctx.conditions.still;
      const g = createGL(el, FRAG);
      if (!g) {
        wrap.classList.add("no-gl");
        return;
      }
      wrap.classList.remove("no-gl");
      const render = (t) => g.draw({ uT: t, uDark: isDark() });
      const fit = () => { g.resize(0.5, 1.5); render(gsap.ticker.time + 7); };
      fit();
      const ro = new ResizeObserver(fit);
      ro.observe(el);
      const onTheme = () => render(gsap.ticker.time + 7);
      window.addEventListener("themechange", onTheme);

      let visible = true;
      let last = 0;
      const tick = (time) => {
        if (!visible || time - last < 0.08) return;
        last = time;
        render(time + 7);
      };
      let io;
      if (!still) {
        io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
        io.observe(wrap);
        gsap.ticker.add(tick);
      }
      cleanup = () => {
        gsap.ticker.remove(tick);
        io?.disconnect();
        ro.disconnect();
        window.removeEventListener("themechange", onTheme);
        g.dispose();
      };
      return cleanup;
    });
    return () => { mm.revert(); cleanup(); };
  }, []);

  return (
    <div className="hero-field" aria-hidden="true">
      <canvas ref={canvas} />
    </div>
  );
};
