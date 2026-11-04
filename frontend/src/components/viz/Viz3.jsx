import { useMemo } from "react";
import { useVizLoop, ease } from "@/components/viz/useVizLoop";

const CYCLE = 3; // seconds per sync cycle
const GAP = 9;   // px between dots

// Deterministic pseudo-random so frames are stable and the still frame is repeatable.
const rnd = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// Processing data that hadn't changed: a dense grid of dots is the catalog. Each sync cycle only a tiny
// fraction (about 0.2%) lights up and updates; the rest stay dark. A faint scan sweeps the whole grid to
// show everything is checked, but only the changed dots react.
const makeDraw = () => (ctx, w, h, time, c) => {
  const cols = Math.max(8, Math.floor((w - 16) / GAP));
  const rows = Math.max(4, Math.floor((h - 16) / GAP));
  const ox = (w - (cols - 1) * GAP) / 2;
  const oy = (h - (rows - 1) * GAP) / 2;
  const total = cols * rows;
  const cycle = Math.floor(time / CYCLE);
  const ph = (time % CYCLE) / CYCLE;
  // the changed dots for this cycle: about 0.2% of the grid, at least 2 so the idea is visible
  const changed = Math.max(2, Math.round(total * 0.002));
  const set = new Set();
  for (let k = 0; set.size < changed && k < changed * 6; k++) set.add(Math.floor(rnd(cycle * 31 + k * 7.3) * total));

  const sweepX = ox + (cols - 1) * GAP * ease.inOut(ease.clamp(ph / 0.55));
  ctx.fillStyle = c.muted;
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const x = ox + i * GAP;
      const y = oy + j * GAP;
      const near = ph < 0.6 ? Math.max(0, 1 - Math.abs(x - sweepX) / 22) : 0;
      ctx.globalAlpha = 0.3 + near * 0.25;
      ctx.beginPath();
      ctx.arc(x, y, 1.1 + near * 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // changed dots: light up when the sweep reaches them, pulse once, then settle back to a quiet mint
  set.forEach((n) => {
    const i = n % cols;
    const j = Math.floor(n / cols);
    const x = ox + i * GAP;
    const y = oy + j * GAP;
    const reach = (x - ox) / ((cols - 1) * GAP) * 0.55;
    const k = ease.clamp((ph - reach) / 0.32);
    if (k <= 0) return;
    const pulse = Math.sin(Math.min(1, k) * Math.PI);
    ctx.shadowColor = c.fix;
    ctx.shadowBlur = 14 * pulse;
    ctx.fillStyle = c.fix;
    ctx.globalAlpha = 0.45 + 0.55 * pulse;
    ctx.beginPath();
    ctx.arc(x, y, 2 + 2.6 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    // a faint ring while updating
    ctx.strokeStyle = c.fix;
    ctx.globalAlpha = 0.5 * pulse;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(x, y, 4 + 8 * k, 0, Math.PI * 2);
    ctx.stroke();
  });
  ctx.fillStyle = c.muted;
  ctx.globalAlpha = 1;
};

export const Viz3 = () => {
  const draw = useMemo(makeDraw, []);
  const ref = useVizLoop(draw, { stillAt: 1.1 });
  return <canvas ref={ref} />;
};
