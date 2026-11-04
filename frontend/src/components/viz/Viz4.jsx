import { useVizLoop, ease } from "@/components/viz/useVizLoop";

const LOOP = 10;
const N = 9; // particles in the stream

const rnd = (n) => {
  const x = Math.sin(n * 91.7 + 17.3) * 43758.5453;
  return x - Math.floor(x);
};

// The LLM can't own business logic: a stream of particles flows toward a gate. A particle that arrives
// before it is complete is deflected into a loop above the gate; once it has gathered what it needs it
// comes back and passes through. Only complete particles pass.
const draw = (ctx, w, h, time, c) => {
  const t = time % LOOP;
  const y = h * 0.62;
  const x0 = 14;
  const gx = w * 0.62;
  const x1 = w - 18;
  const loopCx = gx - w * 0.14;
  const loopCy = h * 0.24;
  const loopR = Math.min(h * 0.16, 22);

  // stream rail
  ctx.strokeStyle = c.muted;
  ctx.globalAlpha = 0.28;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x0, y);
  ctx.lineTo(x1, y);
  ctx.stroke();

  // the "questions" loop (a ring above the stream)
  ctx.globalAlpha = 0.3;
  ctx.beginPath();
  ctx.arc(loopCx, loopCy, loopR, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // the "plan" gate: two posts with a soft glow
  const flash = Math.max(...[0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => {
    const pass = 0.3 + k * 0.6 + 2.4; // times a complete particle crosses
    const d = t - pass;
    return d > 0 && d < 0.5 && k % 3 !== 0 ? 1 - d / 0.5 : 0;
  }));
  ctx.strokeStyle = c.fail;
  ctx.shadowColor = c.fail;
  ctx.shadowBlur = 6 + flash * 14;
  ctx.globalAlpha = 0.6 + flash * 0.4;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(gx, y - h * 0.34);
  ctx.lineTo(gx, y - 9);
  ctx.moveTo(gx, y + 9);
  ctx.lineTo(gx, y + h * 0.3);
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.globalAlpha = 1;

  const dot = (px, py, r, a, color, glow = 8) => {
    ctx.shadowColor = color;
    ctx.shadowBlur = glow;
    ctx.fillStyle = color;
    ctx.globalAlpha = a;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
  };

  for (let k = 0; k < N; k++) {
    const start = 0.3 + k * 0.6;
    const early = k % 3 === 0; // every third particle arrives before it is complete
    const reach = start + 2.4; // time it reaches the gate
    const lift = ease.out(ease.clamp((t - start) / 0.6)); // fade in
    const lane = (rnd(k) - 0.5) * 8;
    if (t < start) continue;

    if (!early || t < reach) {
      // travelling along the stream
      const u = ease.clamp((t - start) / 2.4);
      const px = x0 + (gx - x0 - 4) * ease.inOut(u * 0.98 + 0.02 * u);
      if (!early && t >= reach) {
        // complete: passes the gate and carries on to the end
        const v = ease.clamp((t - reach) / 1.4);
        const qx = gx + (x1 - gx) * ease.out(v);
        dot(qx, y + lane * (1 - v), 3.4, (1 - ease.clamp((v - 0.8) / 0.2)) * lift, c.tone, 10);
      } else {
        dot(px, y + lane * u, 3.2, lift * 0.95, early ? c.muted : c.tone, early ? 4 : 9);
      }
    } else {
      // early: deflected into the questions loop, circles it, then returns completed and passes
      const dT = t - reach;
      if (dT < 0.6) {
        const v = ease.out(dT / 0.6);
        const px = gx - 4 + (loopCx + loopR - (gx - 4)) * v;
        const py = y + (loopCy - y) * v;
        dot(px, py, 3.2, 0.95, c.signal, 8);
      } else if (dT < 2.4) {
        const a = (dT - 0.6) * 3.2 + 0.0;
        dot(loopCx + Math.cos(a) * loopR, loopCy + Math.sin(a) * loopR, 3.2, 0.95, c.signal, 10);
      } else {
        // now complete: drops back onto the stream and passes
        const v = ease.clamp((dT - 2.4) / 1.6);
        const startX = loopCx + Math.cos((2.4 - 0.6) * 3.2) * loopR;
        const startY = loopCy + Math.sin((2.4 - 0.6) * 3.2) * loopR;
        const toGate = ease.inOut(ease.clamp(v / 0.4));
        const px = startX + (gx - startX) * toGate + (x1 - gx) * ease.out(ease.clamp((v - 0.4) / 0.6));
        const py = startY + (y - startY) * toGate;
        dot(px, py, 3.4, (1 - ease.clamp((v - 0.9) / 0.1)), c.tone, 10);
      }
    }
  }
};

export const Viz4 = () => {
  const ref = useVizLoop(draw, { stillAt: 5.2 });
  return <canvas ref={ref} />;
};
