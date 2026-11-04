import { useVizLoop, ease } from "@/components/viz/useVizLoop";

const LOOP = 9;
const PARTS = ["order", "catalog", "scheduler", "admin"]; // the four services named in the line

const rr = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, Math.max(0, w), Math.max(0, h), r); };

// Monolith to microservices: one big block splits into four labelled blocks, which hold, then merge back.
const draw = (ctx, w, h, time, c) => {
  const t = time % LOOP;
  const pad = 14;
  const bw = w - pad * 2;
  const bh = Math.min(h * 0.5, 64);
  const y = (h - bh) / 2;
  const split = ease.inOut(ease.clamp((t - 1.3) / 1.6)) * (1 - ease.inOut(ease.clamp((t - 6.6) / 1.4)));
  const gap = 10 * split;
  const each = (bw - gap * 3) / 4;
  // the whole, fading out as it splits
  ctx.fillStyle = c.tone;
  ctx.globalAlpha = 0.9 * (1 - split);
  if (split < 1) { rr(ctx, pad, y, bw, bh, 10); ctx.fill(); }
  // the four parts
  ctx.font = '500 9.5px "Geist Mono", ui-monospace, monospace';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  PARTS.forEach((name, i) => {
    const x = pad + i * (each + gap);
    const lift = Math.sin(Math.min(1, split) * Math.PI) * 0;
    ctx.globalAlpha = split * 0.95;
    ctx.fillStyle = c.tone;
    rr(ctx, x, y + lift, each, bh, 8);
    ctx.fill();
    ctx.globalAlpha = split;
    ctx.fillStyle = "#1A1A1A";
    ctx.fillText(name, x + each / 2, y + bh / 2);
  });
  ctx.globalAlpha = 1;
  // a thin baseline so the blocks read as services on a platform
  ctx.strokeStyle = c.muted;
  ctx.globalAlpha = 0.3;
  ctx.beginPath(); ctx.moveTo(pad, y + bh + 12); ctx.lineTo(w - pad, y + bh + 12); ctx.stroke();
  ctx.globalAlpha = 1;
};

export const DC1 = () => <canvas ref={useVizLoop(draw, { stillAt: 4.6 })} />;
