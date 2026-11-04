import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger, MQ, prefersReduced } from "@/lib/motion";

const SRC = "/portrait.webp";
const FOCAL = { x: 0.52, y: 0.5 };
const smooth = (a, b, v) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

const layoutFor = (w, h, ih) =>
  w < 768
    ? { cell: 4, scale: (0.98 * h) / ih, sx: 0.5 * w, sy: 0.5 * h, r0: 0.34 * h, r1: 0.62 * h }
    : { cell: 7, scale: (0.84 * h) / ih, sx: 0.71 * w, sy: 0.36 * h, r0: 0.3 * h, r1: 0.62 * h };

const blueAt = (px, k) => smooth(0.045, 0.09, (px[k + 2] - px[k]) / 255);

// The photo's blue wall shadow is masked out. Its edge pixels are only faintly blue, so the
// mask is grown by two cells in every direction; otherwise the edge leaves a line of dots.
const growMask = (px, cols, rows, reach = 2) => {
  const base = new Float32Array(cols * rows);
  for (let n = 0; n < cols * rows; n++) base[n] = blueAt(px, n * 4);
  const grown = new Float32Array(cols * rows);
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      let m = 0;
      for (let dj = -reach; dj <= reach; dj++) {
        const y = j + dj;
        if (y < 0 || y >= rows) continue;
        for (let di = -reach; di <= reach; di++) {
          const x = i + di;
          if (x < 0 || x >= cols) continue;
          const v = base[y * cols + x];
          if (v > m) m = v;
        }
      }
      grown[j * cols + i] = m;
    }
  }
  return grown;
};

const toneFor = (px, k, dark, blue) => {
  const [r, g, b] = [px[k], px[k + 1], px[k + 2]];
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  if (!dark) return smooth(0.3, 0.92, 1 - lum) * (1 - blue);
  const sat = (Math.max(r, g, b) - Math.min(r, g, b)) / 255;
  const wall = smooth(0.64, 0.76, lum) * (1 - smooth(0.05, 0.1, sat));
  return smooth(0.1, 0.85, lum) * (1 - wall) * (1 - blue);
};

const buildDots = (img, w, h, dark) => {
  const L = layoutFor(w, h, img.height);
  const cols = Math.ceil(w / L.cell);
  const rows = Math.ceil(h / L.cell);
  const left = L.sx - FOCAL.x * img.width * L.scale;
  const top = L.sy - FOCAL.y * img.height * L.scale;
  const off = document.createElement("canvas");
  off.width = cols;
  off.height = rows;
  const octx = off.getContext("2d", { willReadFrequently: true });
  octx.drawImage(img, left / L.cell, top / L.cell, (img.width * L.scale) / L.cell, (img.height * L.scale) / L.cell);
  const px = octx.getImageData(0, 0, cols, rows).data;
  const blue = growMask(px, cols, rows);
  const dots = [];
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const k = (j * cols + i) * 4;
      if (px[k + 3] < 200) continue;
      const x = i * L.cell + L.cell / 2;
      const y = j * L.cell + L.cell / 2;
      const dist = Math.hypot(x - L.sx, y - L.sy);
      const weight = (1 - smooth(L.r0, L.r1, dist)) * (1 - smooth(0.9 * h, h, y));
      const tone = toneFor(px, k, dark, blue[j * cols + i]);
      const r = (L.cell / 2) * 1.08 * tone * weight;
      if (r < 0.35) continue;
      dots.push({
        x, y, r,
        // depth: dots with more tone sit nearer the viewer (drives parallax, brightness)
        z: tone * weight,
        d: (dist / L.r1) * 0.22 + Math.random() * 0.3,
        ox: Math.random() * w, oy: Math.random() * h,
        // scroll dispersal: each dot drifts up by its own amount
        rv: 0.4 + Math.random() * 0.9, rx: Math.random() - 0.5,
        dx: 0, dy: 0, t: 0,
      });
    }
  }
  return dots;
};

const LEVELS = [0.38, 0.6, 0.82, 1];
const TORCH_R = 150;
const PUSH_R = 90;
const PUSH = 24;

// A depth-shaded point cloud of the portrait. Dot size comes from tone, brightness and parallax
// from depth. On desktop a cursor torch lights nearby dots (orange) and nudges them; on scroll the
// dots disperse upward and fade. Redraws only when something is moving.
export const Halftone = ({ play }) => {
  const ref = useRef(null);
  const s = useRef({ p: 0, s: 0, dots: [], img: null, played: false, w: 0, h: 0, par: { x: 0, y: 0, tx: 0, ty: 0 } });

  useEffect(() => {
    const st = s.current;
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    st.draw = () => {
      const { width: w, height: h } = canvas;
      ctx.clearRect(0, 0, w, h);
      if (!st.played || st.s >= 0.995) return;
      const css = getComputedStyle(canvas);
      const base = css.color;
      const signal = css.getPropertyValue("--signal").trim() || "#FFA946";
      const paths = LEVELS.map(() => new Path2D());
      const torch = new Path2D();
      const { par } = st;
      const fade = 1 - st.s;
      for (const dt of st.dots) {
        const t = Math.min(1, Math.max(0, (st.p - dt.d) / 0.48));
        const e = 1 - Math.pow(1 - t, 4);
        let x = dt.ox + (dt.x - dt.ox) * e + dt.dx + par.x * dt.z * 12;
        let y = dt.oy + (dt.y - dt.oy) * e + dt.dy + par.y * dt.z * 9;
        if (st.s > 0) {
          y -= st.s * dt.rv * 260;
          x += st.s * dt.rx * 60;
        }
        const lit = dt.t > 0.08;
        const rr = (0.55 + (dt.r - 0.55) * e) * (1 + dt.t * 0.55) * (1 - st.s * 0.5);
        if (rr < 0.3) continue;
        const lvl = Math.min(3, Math.floor((0.25 + dt.z * 0.9 + dt.t) * fade * 4));
        const path = lit && dt.t > 0.3 ? torch : paths[Math.max(0, lvl)];
        path.moveTo(x + rr, y);
        path.arc(x, y, rr, 0, Math.PI * 2);
      }
      ctx.fillStyle = base;
      paths.forEach((p, i) => { ctx.globalAlpha = LEVELS[i]; ctx.fill(p); });
      ctx.globalAlpha = 0.95 * fade;
      ctx.fillStyle = signal;
      ctx.fill(torch);
      ctx.globalAlpha = 1;
    };
    const build = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.5 : 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h) return;
      st.w = w;
      st.h = h;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      st.dots = buildDots(st.img, w, h, document.documentElement.classList.contains("dark"));
      st.draw();
    };
    const img = new Image();
    img.src = SRC;
    img.onload = () => {
      st.img = img;
      build();
      st.start?.();
    };
    const onResize = () => st.img && canvas.clientWidth !== st.w && build();
    const onTheme = () => st.img && build();
    window.addEventListener("resize", onResize);
    window.addEventListener("themechange", onTheme);
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("themechange", onTheme);
    };
  }, []);

  // Cursor torch + gentle 3D parallax (desktop, fine pointer). The loop runs only while something moves.
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(`${MQ.finePointer} and ${MQ.motion}`, () => {
      const st = s.current;
      const canvas = ref.current;
      const ptr = { x: -9999, y: -9999, idle: 0 };
      let running = false;
      const tick = () => {
        const rect = canvas.getBoundingClientRect();
        const px = ptr.x - rect.left;
        const py = ptr.y - rect.top;
        const { par } = st;
        par.x += (par.tx - par.x) * 0.08;
        par.y += (par.ty - par.y) * 0.08;
        let moving = Math.abs(par.tx - par.x) + Math.abs(par.ty - par.y) > 0.002;
        for (const dt of st.dots) {
          const ddx = dt.x - px;
          const ddy = dt.y - py;
          const d2 = ddx * ddx + ddy * ddy;
          let tx = 0;
          let ty = 0;
          let lit = 0;
          if (d2 < TORCH_R * TORCH_R) {
            const d = Math.sqrt(d2) || 0.01;
            lit = (1 - d / TORCH_R) ** 2;
            if (d < PUSH_R) {
              const f = (1 - d / PUSH_R) ** 2 * PUSH;
              tx = (ddx / d) * f;
              ty = (ddy / d) * f;
            }
          }
          dt.t += (lit - dt.t) * 0.16;
          dt.dx += (tx - dt.dx) * 0.14;
          dt.dy += (ty - dt.dy) * 0.14;
          if (Math.abs(dt.dx) < 0.02 && tx === 0) dt.dx = 0;
          if (Math.abs(dt.dy) < 0.02 && ty === 0) dt.dy = 0;
          if (dt.t < 0.004 && lit === 0) dt.t = 0;
          if (dt.t || dt.dx || dt.dy) moving = true;
        }
        st.draw();
        ptr.idle += 1;
        if (!moving && ptr.idle > 2) {
          running = false;
          gsap.ticker.remove(tick);
        }
      };
      const onMove = (e) => {
        if (!st.played || st.p < 1) return;
        const rect = canvas.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > window.innerHeight) return;
        ptr.x = e.clientX;
        ptr.y = e.clientY;
        ptr.idle = 0;
        st.par.tx = ((e.clientX - rect.left) / rect.width - 0.7) * 2;
        st.par.ty = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
        if (!running) {
          running = true;
          gsap.ticker.add(tick);
        }
      };
      window.addEventListener("pointermove", onMove, { passive: true });
      return () => {
        window.removeEventListener("pointermove", onMove);
        if (running) gsap.ticker.remove(tick);
        st.par.x = st.par.y = st.par.tx = st.par.ty = 0;
      };
    });
    return () => mm.revert();
  }, []);

  // Scroll: the dots disperse upward and fade as the timeline arrives.
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(MQ.motion, () => {
      const st = s.current;
      const hero = ref.current.closest(".hero") || ref.current.parentElement;
      const trig = ScrollTrigger.create({
        trigger: hero,
        start: "12% top",
        end: "bottom 10%",
        scrub: true,
        onUpdate: (self) => { st.s = self.progress; st.draw?.(); },
      });
      return () => { trig.kill(); st.s = 0; st.draw?.(); };
    });
    return () => mm.revert();
  }, []);

  useEffect(() => {
    if (!play) return;
    const st = s.current;
    st.start = () => {
      if (st.played) return;
      st.played = true;
      if (prefersReduced()) {
        st.p = 1;
        return st.draw();
      }
      gsap.fromTo(st, { p: 0 }, { p: 1, duration: 1.4, ease: "none", onUpdate: st.draw });
    };
    if (st.img) st.start();
  }, [play]);

  return <canvas ref={ref} data-testid="hero-halftone" aria-label="Halftone portrait of Dhairya" role="img" className="halftone" />;
};
