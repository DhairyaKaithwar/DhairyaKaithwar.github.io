import { useRef } from "react";
import { NOISE } from "@/lib/gl";
import { useGLField } from "@/components/useGLField";

// A calm, low-contrast field from palette tints only. Dark: deep charcoal drifting toward the Museum green
// (#034F46) at no more than 25% strength. Light: cream (#FFFFEB) toward a faint lavender (#F0D7FF) tint.
// The drift is very slow and the amplitude small, so the brightest and darkest areas stay close in value.
const FRAG = `
precision mediump float;
uniform vec2 uRes; uniform float uT; uniform float uDark;
${NOISE}
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 p = uv * vec2(uRes.x / uRes.y, 1.0) * 1.0;
  float t = uT * 0.012;
  float f = fbm(p + vec2(t, -t * 0.7) + 1.7 * vec2(fbm(p * 0.9 + t), fbm(p * 0.9 - t + 5.0)));
  float m = smoothstep(0.22, 0.62, f);
  vec3 charcoal = vec3(0.075, 0.072, 0.065);
  vec3 green = vec3(0.012, 0.31, 0.275);
  vec3 cream = vec3(1.0, 1.0, 0.922);
  vec3 lav = vec3(0.941, 0.843, 1.0);
  vec3 dark = mix(charcoal, green, 0.25 * m);
  vec3 light = mix(cream, lav, 0.38 * m);
  gl_FragColor = vec4(mix(light, dark, uDark), 1.0);
}
`;

const isDark = () => (document.documentElement.classList.contains("dark") ? 1 : 0);

export const LightField = () => {
  const canvas = useRef(null);
  const wrap = useRef(null);
  useGLField(canvas, wrap, FRAG, { scale: 0.3, fps: 10, offset: 3, uniforms: () => ({ uDark: isDark() }) });
  return (
    <div ref={wrap} className="light-field" aria-hidden="true">
      <canvas ref={canvas} />
    </div>
  );
};
