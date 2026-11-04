import { useVizLoop, ease } from "@/components/viz/useVizLoop";

const LOOP = 9; // seconds

const rr = (ctx, x, y, w, h, r) => {
  ctx.beginPath();
  ctx.roundRect(x, y, Math.max(0, w), h, r);
};

// The cron that ran twice: two instance lanes on a timeline. Instance A's batch runs long; instance B starts
// the same batch while A is still running; a lock closes and B's bar is cut off and fades as skipped.
const draw = (ctx, w, h, time, c) => {
  const t = time % LOOP;
  const padX = 14;
  const laneH = Math.min(22, h * 0.22);
  const y1 = h * 0.3 - laneH / 2;
  const y2 = h * 0.7 - laneH / 2;
  const x0 = padX;
  const span = w - padX * 2;
  const X = (u) => x0 + span * u;

  // lane rails
  ctx.lineWidth = 1;
  ctx.strokeStyle = c.muted;
  ctx.globalAlpha = 0.25;
  for (const y of [y1, y2]) {
    ctx.beginPath();
    ctx.moveTo(x0, y + laneH + 5);
    ctx.lineTo(x0 + span, y + laneH + 5);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // interval ticks (the cron schedule)
  ctx.fillStyle = c.muted;
  ctx.globalAlpha = 0.5;
  for (const u of [0.04, 0.5, 0.96]) {
    ctx.fillRect(X(u) - 0.5, 4, 1, h - 8);
  }
  ctx.globalAlpha = 1;

  // A: starts at the first tick and runs well past the next one
  const aStart = 0.04;
  const aGrow = ease.clamp((t - 0.4) / 5.2);
  const aEnd = aStart + 0.84 * ease.inOut(aGrow);
  ctx.fillStyle = c.tone;
  ctx.globalAlpha = 0.95;
  rr(ctx, X(aStart), y1, X(aEnd) - X(aStart), laneH, 6);
  ctx.fill();

  // B: starts at the next tick (t ~ 2.6) while A is still running
  const bT = ease.clamp((t - 2.6) / 2.2);
  const bStart = 0.5;
  const lockT = ease.clamp((t - 3.5) / 0.6); // the lock closes
  const bEndFull = bStart + 0.3 * ease.out(bT);
  // when the lock closes, B's bar is cut short
  const bEnd = Math.min(bEndFull, bStart + 0.3 - 0.17 * ease.out(lockT));
  const fade = ease.clamp((t - 4.6) / 1.2); // then B is marked skipped and fades away
  const out = ease.clamp((t - 7.6) / 1.2);
  if (bT > 0) {
    const alpha = (1 - fade * 0.8) * (1 - out);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = lockT > 0.5 ? c.fail : c.tone;
    rr(ctx, X(bStart), y2, X(bEnd) - X(bStart), laneH, 6);
    ctx.fill();
    if (fade > 0) {
      // "skipped": a hatch over the cut bar
      ctx.save();
      rr(ctx, X(bStart), y2, X(bEnd) - X(bStart), laneH, 6);
      ctx.clip();
      ctx.strokeStyle = c.text;
      ctx.globalAlpha = 0.35 * fade * (1 - out);
      for (let x = X(bStart) - laneH; x < X(bEnd) + laneH; x += 7) {
        ctx.beginPath();
        ctx.moveTo(x, y2 + laneH);
        ctx.lineTo(x + laneH, y2);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // the lock: a bracket closes over lane B's start, signalled in orange
  if (lockT > 0) {
    const gap = (1 - ease.out(lockT)) * 10;
    const lx = X(bStart);
    const a = (1 - out) * ease.clamp(lockT * 2);
    ctx.globalAlpha = a;
    ctx.strokeStyle = c.signal;
    ctx.lineWidth = 2;
    ctx.shadowColor = c.signal;
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.moveTo(lx - 4 - gap, y2 - 5); ctx.lineTo(lx - 4 - gap, y2 + laneH + 5);
    ctx.moveTo(lx + 4 + gap, y2 - 5); ctx.lineTo(lx + 4 + gap, y2 + laneH + 5);
    ctx.stroke();
    ctx.shadowBlur = 0;
  }
  ctx.globalAlpha = 1;
  ctx.lineWidth = 1;
};

export const Viz1 = () => {
  const ref = useVizLoop(draw, { stillAt: 4.4 });
  return <canvas ref={ref} />;
};
