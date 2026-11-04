import { useVizLoop, ease } from "@/components/viz/useVizLoop";

const LOOP = 9;
const POINTS = 12; // checkpoints on the ring

// ONDC TSP certification: a ring of checkpoints fills one by one, then a stamp-style mark lands. No logo.
const draw = (ctx, w, h, time, c) => {
  const t = time % LOOP;
  const cx = w / 2;
  const cy = h / 2;
  const R = Math.min(h * 0.38, w * 0.3);
  ctx.lineWidth = 1;
  ctx.strokeStyle = c.muted;
  ctx.globalAlpha = 0.3;
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();

  const out = 1 - ease.clamp((t - 8.1) / 0.8);
  for (let k = 0; k < POINTS; k++) {
    const a = -Math.PI / 2 + (k / POINTS) * Math.PI * 2;
    const x = cx + Math.cos(a) * R;
    const y = cy + Math.sin(a) * R;
    const f = ease.out(ease.clamp((t - 0.5 - k * 0.3) / 0.35)) * out;
    ctx.globalAlpha = 1;
    ctx.strokeStyle = c.tone;
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(x, y, 4.2, 0, Math.PI * 2); ctx.stroke();
    if (f > 0) {
      ctx.fillStyle = c.tone;
      ctx.shadowColor = c.tone;
      ctx.shadowBlur = 8 * f;
      ctx.globalAlpha = f;
      ctx.beginPath(); ctx.arc(x, y, 4.2 * f, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
    }
  }
  // completed arc drawn as the checkpoints fill
  const sweep = ease.clamp((t - 0.5) / (POINTS * 0.3)) * out;
  ctx.globalAlpha = 0.9 * out;
  ctx.strokeStyle = c.tone;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + sweep * Math.PI * 2); ctx.stroke();

  // the stamp slams in once the ring is full
  const s = ease.clamp((t - 4.5) / 0.35);
  if (s > 0) {
    const scale = 1.6 - 0.6 * ease.out(s);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.14);
    ctx.scale(scale, scale);
    ctx.globalAlpha = s * out;
    ctx.strokeStyle = c.tone;
    ctx.fillStyle = c.tone;
    ctx.lineWidth = 2;
    ctx.font = '500 12px "Geist Mono", ui-monospace, monospace';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const tw = ctx.measureText("ONDC TSP").width + 18;
    ctx.beginPath(); ctx.roundRect(-tw / 2, -13, tw, 26, 6); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(-tw / 2 + 3, -10, tw - 6, 20, 4); ctx.globalAlpha = s * out * 0.14; ctx.fill();
    ctx.globalAlpha = s * out;
    ctx.fillStyle = c.tone;
    ctx.fillText("ONDC TSP", 0, 1);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
};

export const DC4 = () => <canvas ref={useVizLoop(draw, { stillAt: 6 })} />;
