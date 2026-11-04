import { useVizLoop, ease } from "@/components/viz/useVizLoop";

const LOOP = 8;

// The same transaction, twice: two pulses carrying the same message_id travel toward a boundary.
// The first passes through and lands; the second reaches the idempotency boundary and dissolves.
const draw = (ctx, w, h, time, c) => {
  const t = time % LOOP;
  const y = h / 2;
  const x0 = 16;
  const x1 = w - 16;
  const bx = x0 + (x1 - x0) * 0.56; // the boundary
  const span = bx - x0;

  // track
  ctx.strokeStyle = c.muted;
  ctx.globalAlpha = 0.3;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x0, y);
  ctx.lineTo(x1, y);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // the idempotency boundary: a vertical line with soft glow, brighter when something hits it
  const hit = ease.clamp((t - 4.2) / 0.25) * (1 - ease.clamp((t - 4.5) / 1.1));
  ctx.strokeStyle = c.signal;
  ctx.shadowColor = c.signal;
  ctx.shadowBlur = 6 + hit * 18;
  ctx.globalAlpha = 0.55 + hit * 0.45;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(bx, h * 0.14);
  ctx.lineTo(bx, h * 0.86);
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.globalAlpha = 1;

  // landing point beyond the boundary (the business effect happens once)
  const landed = ease.clamp((t - 3.0) / 0.5);
  ctx.strokeStyle = c.fix;
  ctx.lineWidth = 1.5;
  ctx.globalAlpha = 0.35 + 0.65 * landed;
  ctx.beginPath();
  ctx.arc(x1 - 24, y, 9, 0, Math.PI * 2);
  ctx.stroke();
  if (landed > 0) {
    ctx.fillStyle = c.fix;
    ctx.globalAlpha = landed * (0.9 - 0.2 * Math.sin(time * 2));
    ctx.beginPath();
    ctx.arc(x1 - 24, y, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  const pulse = (px, py, r, a, glow) => {
    ctx.shadowColor = c.tone;
    ctx.shadowBlur = glow;
    ctx.fillStyle = c.tone;
    ctx.globalAlpha = a;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
  };
  // faint trail behind a pulse
  const trail = (px, py, a) => {
    for (let k = 1; k <= 5; k++) {
      ctx.fillStyle = c.tone;
      ctx.globalAlpha = a * (0.22 - k * 0.04);
      ctx.beginPath();
      ctx.arc(px - k * 6, py, 4.6 - k * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  };

  // pulse 1: starts at t=0.4, passes the boundary at ~2.3, lands at ~3.3
  const u1 = ease.clamp((t - 0.4) / 2.9);
  if (u1 > 0 && u1 < 1) {
    const px = x0 + (x1 - 24 - x0) * ease.inOut(u1) ;
    trail(px, y, 1);
    pulse(px, y, 5.5, 1, 12);
  } else if (u1 >= 1) {
    // absorbed into the landing point
    const fadeOut = 1 - ease.clamp((t - 3.3) / 0.4);
    if (fadeOut > 0) pulse(x1 - 24, y, 5.5 * fadeOut, fadeOut, 10);
  }

  // pulse 2: same message_id, starts a beat behind at t=1.5, reaches the boundary at ~4.2 and dissolves
  const u2 = ease.clamp((t - 1.5) / 2.7);
  const dis = ease.clamp((t - 4.2) / 1.1);
  if (u2 > 0 && dis < 1) {
    const px = x0 + span * ease.inOut(u2);
    if (dis === 0) trail(px, y, 1);
    // on contact the pulse breaks into particles that drift back and fade
    if (dis === 0) {
      pulse(px, y, 5.5, 1, 12);
    } else {
      for (let k = 0; k < 9; k++) {
        const ang = (k / 9) * Math.PI * 2 + 0.6;
        const d = ease.out(dis) * (14 + (k % 3) * 8);
        const sx = bx - 6 + Math.cos(ang) * d - dis * 10;
        const sy = y + Math.sin(ang) * d;
        pulse(sx, sy, 2.6 * (1 - dis) + 0.4, (1 - dis) * 0.9, 6);
      }
    }
  }
};

export const Viz2 = () => {
  const ref = useVizLoop(draw, { stillAt: 3.9 });
  return <canvas ref={ref} />;
};
