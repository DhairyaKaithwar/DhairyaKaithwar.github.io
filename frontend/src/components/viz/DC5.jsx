import { useVizLoop, ease } from "@/components/viz/useVizLoop";

const LOOP = 8;
const NODES = 4; // typed tools

// Agentic work: a few tool nodes send particles toward a gate. One particle per loop is blocked at the
// gate and bounced back; the rest pass through.
const draw = (ctx, w, h, time, c) => {
  const t = time % LOOP;
  const nx = 22;
  const gx = w * 0.62;
  const x1 = w - 16;
  const ys = Array.from({ length: NODES }, (_, i) => h * 0.2 + (h * 0.6 * i) / (NODES - 1));

  // gate
  ctx.strokeStyle = c.fail;
  ctx.shadowColor = c.fail;
  ctx.shadowBlur = 6;
  ctx.lineWidth = 2;
  ctx.globalAlpha = 0.75;
  ctx.beginPath(); ctx.moveTo(gx, h * 0.08); ctx.lineTo(gx, h * 0.92); ctx.stroke();
  ctx.shadowBlur = 0;

  ys.forEach((y, i) => {
    // node
    ctx.globalAlpha = 1;
    ctx.strokeStyle = c.tone;
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(nx, y, 6, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = c.tone;
    ctx.globalAlpha = 0.6;
    ctx.beginPath(); ctx.arc(nx, y, 2.4, 0, Math.PI * 2); ctx.fill();
    // faint rail
    ctx.strokeStyle = c.muted;
    ctx.globalAlpha = 0.2;
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(nx + 7, y); ctx.lineTo(x1, y); ctx.stroke();
    // particles: each node fires every 2s, offset per node
    for (let r = 0; r < 2; r++) {
      const start = ((t - i * 0.5 - r * 4) % LOOP + LOOP) % LOOP;
      const u = start / 2.6; // travel progress to the far end
      if (u < 0 || u > 1) continue;
      const blocked = i === 2 && r === 0; // this one is stopped by the gate
      let px = nx + 8 + (x1 - nx - 8) * ease.inOut(u);
      let alpha = 1;
      let col = c.tone;
      if (blocked && px > gx - 4) {
        const b = ease.clamp((px - (gx - 4)) / 30);
        px = gx - 4 - 18 * ease.out(b);
        col = c.fail;
        alpha = 1 - ease.clamp((u - 0.62) / 0.2);
      }
      alpha *= 1 - ease.clamp((u - 0.9) / 0.1);
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.shadowColor = col;
      ctx.shadowBlur = 8;
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(px, y, 3, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
    }
  });
  ctx.globalAlpha = 1;
};

export const DC5 = () => <canvas ref={useVizLoop(draw, { stillAt: 3.1 })} />;
