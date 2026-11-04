import { useVizLoop, ease } from "@/components/viz/useVizLoop";

const LOOP = 8;
const N = 16; // incoming provider feeds

const rnd = (n) => { const x = Math.sin(n * 53.7 + 9.1) * 43758.5453; return x - Math.floor(x); };

// ETL pipelines: many thin lines from the left converge into one clean column on the right.
const draw = (ctx, w, h, time, c) => {
  const t = time % LOOP;
  const x0 = 12;
  const xm = w * 0.58;
  const x1 = w - 14;
  const yc = h / 2;
  const colX = w * 0.74;

  ctx.lineWidth = 1;
  ctx.strokeStyle = c.muted;
  for (let i = 0; i < N; i++) {
    const y0 = 10 + ((h - 20) * i) / (N - 1);
    ctx.globalAlpha = 0.28;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.bezierCurveTo(x0 + (xm - x0) * 0.6, y0, xm - (xm - x0) * 0.4, yc, xm, yc);
    ctx.stroke();
    // a data dot riding each line
    const u = ((t * 0.32 + rnd(i)) % 1);
    const e = ease.inOut(u);
    const mt = 1 - e;
    const bx = mt ** 3 * x0 + 3 * mt * mt * e * (x0 + (xm - x0) * 0.6) + 3 * mt * e * e * (xm - (xm - x0) * 0.4) + e ** 3 * xm;
    const by = mt ** 3 * y0 + 3 * mt * mt * e * y0 + 3 * mt * e * e * yc + e ** 3 * yc;
    ctx.globalAlpha = 0.9 * Math.sin(u * Math.PI);
    ctx.fillStyle = c.tone;
    ctx.beginPath(); ctx.arc(bx, by, 1.8, 0, Math.PI * 2); ctx.fill();
  }
  // the clean column: one unified line with a soft glow, then a tidy stack of records
  ctx.globalAlpha = 0.9;
  ctx.strokeStyle = c.tone;
  ctx.shadowColor = c.tone;
  ctx.shadowBlur = 8;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(xm, yc); ctx.lineTo(colX, yc); ctx.stroke();
  ctx.shadowBlur = 0;
  const rows = 6;
  for (let k = 0; k < rows; k++) {
    const ry = yc - ((rows - 1) * 9) / 2 + k * 9;
    const fill = ease.clamp((((t * 0.9 + k * 0.5) % 4) - 0.2) / 0.8);
    ctx.globalAlpha = 0.25 + 0.7 * fill;
    ctx.fillStyle = c.tone;
    ctx.beginPath();
    ctx.roundRect(colX, ry - 3, x1 - colX, 6, 3);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
};

export const DC2 = () => <canvas ref={useVizLoop(draw, { stillAt: 2.2 })} />;
