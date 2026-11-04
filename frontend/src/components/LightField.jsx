import { useRef } from "react";
import { NOISE } from "@/lib/gl";
import { useGLField } from "@/components/useGLField";

// Slow warm caustics: liquid light in the signal and lavender tones, drifting across a dark base.
const FRAG = `
precision mediump float;
uniform vec2 uRes; uniform float uT; uniform float uDark;
${NOISE}
float caustic(vec2 p, float t){
  vec2 q = p + vec2(fbm(p * 1.3 + t * 0.6), fbm(p * 1.3 - t * 0.5 + 4.0));
  float a = abs(fbm(q * 2.2 + t * 0.4) - 0.5);
  float b = abs(fbm(q * 2.2 - t * 0.3 + 9.0) - 0.5);
  return pow(1.0 - clamp(min(a, b) * 5.5, 0.0, 1.0), 3.0);
}
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 p = uv * vec2(uRes.x / uRes.y, 1.0) * 1.6;
  float t = uT * 0.05;
  float c1 = caustic(p, t);
  float c2 = caustic(p * 0.8 + 3.0, t * 0.8);
  vec3 orange = vec3(1.0, 0.66, 0.27);
  vec3 lav = vec3(0.94, 0.84, 1.0);
  vec3 base = mix(vec3(0.96, 0.95, 0.84), vec3(0.075, 0.07, 0.06), uDark);
  vec3 col = base;
  col += orange * c1 * mix(0.34, 0.3, uDark);
  col += lav * c2 * mix(0.3, 0.2, uDark);
  float glow = smoothstep(0.9, 0.0, length((uv - vec2(0.5, 0.55)) * vec2(1.0, 1.4)));
  col += orange * glow * mix(0.06, 0.1, uDark);
  float vig = smoothstep(1.2, 0.3, length(uv - 0.5));
  col = mix(base * 0.9, col, vig);
  gl_FragColor = vec4(col, 1.0);
}
`;

const isDark = () => (document.documentElement.classList.contains("dark") ? 1 : 0);

export const LightField = () => {
  const canvas = useRef(null);
  const wrap = useRef(null);
  useGLField(canvas, wrap, FRAG, { scale: 0.4, fps: 14, offset: 3, uniforms: () => ({ uDark: isDark() }) });
  return (
    <div ref={wrap} className="light-field" aria-hidden="true">
      <canvas ref={canvas} />
    </div>
  );
};
