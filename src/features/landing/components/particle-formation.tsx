import { useRef, useEffect } from "react";

const COUNT = 400;
const SCATTER = 2;
const ASSEMBLE = 2.5;
const HOLD = 3.5;
const DISSOLVE = 2;
const CYCLE = SCATTER + ASSEMBLE + HOLD + DISSOLVE;

// UXWing meditation silhouette — free, no attribution
// ViewBox: 0 0 99.22 122.88
const SVG_W = 99.22;
const SVG_H = 122.88;
const BODY_PATH = new Path2D(
  "M47,3.73L49.65,0l2.44,3.44c1.23,1.74,1.26,1.35,1.26,3.46v7.09" +
    "c8.25,7.84,15.91,15.39,20.1,24.04c4.85,10,2.98,13.41-0.13,22.88" +
    "c-5.24,15.95-13.44,24.12-9.56,41.37l29.45,5.41c8.04,1.39,8.61,14.49-2.05,15.18" +
    "H9.34c-3.02,0-5.78,0.15-7.88-2.67c-2.9-3.91-1.35-10.86,3.57-12.26" +
    "l30.76-5.17c2.12-16.44,0.47-13.14-5.02-28.38c-1.86-5.16-3.75-9.79-5.18-14.78" +
    "c-1.74-6.07-3.54-12.46-1.39-18.77c1.2-3.52,5.1-7.51,7.52-10.44" +
    "c4.62-5.6,9.29-11.12,14.08-16.46V7.96C45.8,5.4,45.52,5.8,47,3.73L47,3.73z" +
    "M52.25,40.96c0.1-0.1,0.19-0.21,0.25-0.33c1.86-3.55-4.97-4.24-5.78-2.04" +
    "c-0.26,0.69-0.36,1.84,0.27,2.37h0c-0.86,0-1.23,0.23-1.99,0.66" +
    "c-8.36,4.68-6.99,18.67,0.5,23.24V68h-0.17c-2.93,0-4.5,0.15-6.9-1.97" +
    "c-2.33-2.06-4.21-7.44-4.97-10.42c-1.9-7.46-1.05-11.12,2.52-18" +
    "C39.2,31.41,44,25.67,49.69,20.34c8.46,8.29,15.81,16.89,16.75,26.26" +
    "c0.06,2.42,0,4.8-0.44,7.07c-1.96,10.25-3.62,13.74-12.07,14.26v-2.93h0.06" +
    "c1.69-1.14,3.05-2.78,4.09-4.92c2.99-6.15,3.01-14.44-3.17-18.06" +
    "C53.86,41.39,53.37,41,52.25,40.96L52.25,40.96z",
);

// Dantian positions in SVG coordinate space: [x, y, radius, baseAlpha, pulseHz]
const DANTIANS: readonly [number, number, number, number, number][] = [
  [49.6, 20, 5, 0.22, 1.2], // Upper — third eye
  [49.6, 55, 5, 0.28, 1.0], // Middle — heart
  [49.6, 90, 5, 0.34, 0.8], // Lower — navel (brightest)
];

// Theme-aware canvas color — updated by MutationObserver
let canvasRGB = "255, 255, 255";

function readCanvasRGB(): string {
  const style = getComputedStyle(document.documentElement);
  const r = style.getPropertyValue("--canvas-r").trim() || "255";
  const g = style.getPropertyValue("--canvas-g").trim() || "255";
  const b = style.getPropertyValue("--canvas-b").trim() || "255";
  return `${r}, ${g}, ${b}`;
}

interface Particle {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  tx: number;
  ty: number;
  hx: number;
  hy: number;
  nhx: number;
  nhy: number;
  sz: number;
  freq: number;
  ph: number;
  delay: number;
  role: number;
  flowT: number;
  glow: number;
}

// ── Smooth canvas figure ───────────────────────────────
function drawFigure(
  ctx: CanvasRenderingContext2D,
  left: number,
  top: number,
  scale: number,
  time: number,
  alpha: number,
) {
  if (alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(left, top);
  ctx.scale(scale, scale);

  const inv = 1 / scale; // keep stroke widths constant in canvas-px

  // ── Silhouette fill + stroke ──
  const bg = ctx.createRadialGradient(
    SVG_W / 2,
    SVG_H * 0.42,
    0,
    SVG_W / 2,
    SVG_H * 0.42,
    SVG_H * 0.45,
  );
  bg.addColorStop(0, `rgba(${canvasRGB},0.08)`);
  bg.addColorStop(1, `rgba(${canvasRGB},0.015)`);
  ctx.fillStyle = bg;
  ctx.fill(BODY_PATH, "evenodd");
  ctx.strokeStyle = `rgba(${canvasRGB},0.14)`;
  ctx.lineWidth = inv;
  ctx.stroke(BODY_PATH);

  // ── Meridian channels (animated flowing dashes) ──
  ctx.setLineDash([2 * inv, 5 * inv]);
  ctx.lineDashOffset = -time * 14;

  // Central (Zhong Mai)
  ctx.beginPath();
  ctx.moveTo(49.6, 20);
  ctx.bezierCurveTo(49.6, 43, 49.8, 63, 49.6, 98);
  ctx.strokeStyle = `rgba(${canvasRGB},0.14)`;
  ctx.lineWidth = 1.5 * inv;
  ctx.stroke();

  // Front + back channels
  ctx.strokeStyle = `rgba(${canvasRGB},0.06)`;
  ctx.lineWidth = 0.8 * inv;
  ctx.beginPath();
  ctx.moveTo(51, 24);
  ctx.bezierCurveTo(53, 48, 52, 66, 51, 80);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(48, 24);
  ctx.bezierCurveTo(46, 48, 47, 66, 48, 80);
  ctx.stroke();

  // Arm meridians
  ctx.strokeStyle = `rgba(${canvasRGB},0.05)`;
  ctx.beginPath();
  ctx.moveTo(60, 28);
  ctx.bezierCurveTo(68, 42, 72, 58, 70, 82);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(39, 28);
  ctx.bezierCurveTo(31, 42, 27, 58, 29, 82);
  ctx.stroke();

  // Leg meridians
  ctx.beginPath();
  ctx.moveTo(46, 72);
  ctx.bezierCurveTo(38, 82, 25, 95, 18, 108);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(53, 72);
  ctx.bezierCurveTo(61, 82, 74, 95, 81, 108);
  ctx.stroke();

  // Belt vessel (Dai Mai)
  ctx.beginPath();
  ctx.moveTo(35, 55);
  ctx.bezierCurveTo(42, 53, 57, 53, 64, 55);
  ctx.strokeStyle = `rgba(${canvasRGB},0.04)`;
  ctx.stroke();

  ctx.setLineDash([]);

  // ── Dantians (rings + radial glow) ──
  for (const [dx, dy, dr, base, freq] of DANTIANS) {
    const pulse = 0.5 + 0.5 * Math.sin(time * freq * Math.PI * 2);
    const intensity = base + 0.14 * pulse;

    // Concentric rings
    ctx.strokeStyle = `rgba(${canvasRGB},${(0.04 + 0.02 * pulse).toFixed(3)})`;
    ctx.lineWidth = 0.5 * inv;
    for (let r = 1; r <= 3; r++) {
      ctx.beginPath();
      ctx.arc(dx, dy, dr * r * 0.6, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Glow
    const g = ctx.createRadialGradient(dx, dy, 0, dx, dy, dr * 3);
    g.addColorStop(0, `rgba(${canvasRGB},${intensity.toFixed(3)})`);
    g.addColorStop(0.35, `rgba(${canvasRGB},${(intensity * 0.3).toFixed(3)})`);
    g.addColorStop(1, `rgba(${canvasRGB},0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(dx, dy, dr * 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // ── Minor energy points ──
  ctx.fillStyle = `rgba(${canvasRGB},0.10)`;
  for (const [px, py] of [
    [49.6, 6],
    [65, 30],
    [34, 30],
    [70, 82],
    [29, 82],
    [80, 105],
    [19, 105],
  ]) {
    ctx.beginPath();
    ctx.arc(px, py, 1.5 * inv, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cross-connections at dantian levels
  ctx.strokeStyle = `rgba(${canvasRGB},0.03)`;
  ctx.lineWidth = 0.5 * inv;
  for (const [, dy] of DANTIANS) {
    const hw = dy < 30 ? 5 : dy < 55 ? 10 : 8;
    ctx.beginPath();
    ctx.moveTo(49.6 - hw, dy);
    ctx.lineTo(49.6 + hw, dy);
    ctx.stroke();
  }

  ctx.restore();
}

// ── Particle targets ───────────────────────────────────
function buildTargets(
  ctx: CanvasRenderingContext2D,
  left: number,
  top: number,
  scale: number,
) {
  const out: Pick<Particle, "tx" | "ty" | "sz" | "role" | "flowT" | "glow">[] =
    [];
  const toCanvas = (sx: number, sy: number): [number, number] => [
    left + sx * scale,
    top + sy * scale,
  ];

  // Body fill — isPointInPath against the real SVG silhouette
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  let filled = 0,
    att = 0;
  while (filled < 380 && att < 12000) {
    const sx = 8 + Math.random() * (SVG_W - 16);
    const sy = 12 + Math.random() * (SVG_H - 16);
    if (ctx.isPointInPath(BODY_PATH, sx, sy)) {
      const [bx, by] = toCanvas(sx, sy);
      out.push({
        tx: bx,
        ty: by,
        sz: 0.6 + Math.random() * 0.5,
        role: 0,
        flowT: 0,
        glow: 0,
      });
      filled++;
    }
    att++;
  }
  ctx.restore();

  // Central meridian particles (energy wave)
  for (let i = 0; i < 55; i++) {
    const t = i / 54;
    const sy = 98 - t * 78; // base→crown
    const [bx, by] = toCanvas(49.6 + Math.sin(t * Math.PI) * 0.3, sy);
    out.push({
      tx: bx,
      ty: by,
      sz: 1 + Math.random() * 0.3,
      role: 1,
      flowT: t,
      glow: 0,
    });
  }

  // Arm + leg meridian particles
  for (let i = 0; i < 10; i++) {
    const t = i / 9;
    for (const sign of [1, -1]) {
      const [ax, ay] = toCanvas(49.6 + sign * (11 + t * 20), 28 + t * 54);
      out.push({
        tx: ax,
        ty: ay,
        sz: 0.8,
        role: 1,
        flowT: 0.2 + t * 0.3,
        glow: 0,
      });
    }
  }

  // Dantian clusters
  for (let di = 0; di < 3; di++) {
    const [dx, dy, dr] = DANTIANS[di];
    const n = [35, 45, 55][di];
    const level = di + 1;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = Math.random() * dr * 1.8;
      const [bx, by] = toCanvas(dx + r * Math.cos(a), dy + r * Math.sin(a));
      out.push({
        tx: bx,
        ty: by,
        sz: 1.4 + Math.random() * 0.8,
        role: 2,
        flowT: 0,
        glow: level,
      });
    }
  }

  // Crown aura
  for (let i = 0; i < 20; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 4 + Math.random() * 8;
    const [bx, by] = toCanvas(
      49.6 + r * Math.cos(a),
      8 + r * Math.sin(a) * 0.4,
    );
    out.push({ tx: bx, ty: by, sz: 0.5, role: 3, flowT: 0, glow: 0 });
  }

  return out.slice(0, COUNT);
}

// ── Helpers ────────────────────────────────────────────
function randPos(w: number, h: number): [number, number] {
  const m = 40;
  return [m + Math.random() * (w - m * 2), m + Math.random() * (h - m * 2)];
}

function ease(t: number): number {
  const v = Math.max(0, Math.min(1, t));
  return v < 0.5 ? 4 * v * v * v : 1 - (-2 * v + 2) ** 3 / 2;
}

function initParticles(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  left: number,
  top: number,
  scale: number,
): Particle[] {
  const targets = buildTargets(ctx, left, top, scale);
  while (targets.length < COUNT) {
    const [bx, by] = randPos(w, h);
    targets.push({ tx: bx, ty: by, sz: 0.6, role: 3, flowT: 0, glow: 0 });
  }
  return targets.slice(0, COUNT).map((t) => {
    const [hx, hy] = randPos(w, h);
    const [nhx, nhy] = randPos(w, h);
    return {
      ...t,
      x: hx,
      y: hy,
      prevX: hx,
      prevY: hy,
      hx,
      hy,
      nhx,
      nhy,
      freq: 0.3 + Math.random() * 0.4,
      ph: Math.random() * Math.PI * 2,
      delay: Math.random() * 0.25,
    };
  });
}

// ── Render ─────────────────────────────────────────────
const DF = [0, 1.2, 1.0, 0.8];
const DA = [0, 0.7, 0.8, 0.9];

function render(
  ctx: CanvasRenderingContext2D,
  ps: Particle[],
  w: number,
  h: number,
  time: number,
  left: number,
  top: number,
  scale: number,
) {
  ctx.clearRect(0, 0, w, h);

  const ct = time % CYCLE;
  let phase: number, prog: number;
  if (ct < SCATTER) {
    phase = 0;
    prog = ct / SCATTER;
  } else if (ct < SCATTER + ASSEMBLE) {
    phase = 1;
    prog = (ct - SCATTER) / ASSEMBLE;
  } else if (ct < SCATTER + ASSEMBLE + HOLD) {
    phase = 2;
    prog = (ct - SCATTER - ASSEMBLE) / HOLD;
  } else {
    phase = 3;
    prog = (ct - SCATTER - ASSEMBLE - HOLD) / DISSOLVE;
  }

  let figA = 0;
  if (phase === 1 && prog > 0.55) figA = (prog - 0.55) / 0.45;
  else if (phase === 2) figA = 0.9 + 0.1 * Math.sin(time * 0.8);
  else if (phase === 3) figA = Math.max(0, 1 - prog * 2.5);

  drawFigure(ctx, left, top, scale, time, figA);

  const wave = (time * 0.35) % 1;

  for (const p of ps) {
    p.prevX = p.x;
    p.prevY = p.y;
    const stag = Math.max(0, Math.min(1, (prog - p.delay) / (1 - p.delay)));
    const e = ease(stag);
    const dx = Math.sin(time * p.freq + p.ph) * 6;
    const dy = Math.cos(time * p.freq * 1.3 + p.ph + 1) * 6;

    if (phase === 0) {
      p.x = p.hx + dx;
      p.y = p.hy + dy;
    } else if (phase === 1) {
      const fx = p.hx + dx * (1 - e),
        fy = p.hy + dy * (1 - e);
      p.x = fx + (p.tx - fx) * e;
      p.y = fy + (p.ty - fy) * e;
    } else if (phase === 2) {
      p.x = p.tx + Math.sin(time * 2 + p.ph) * 0.4;
      p.y = p.ty + Math.cos(time * 2.3 + p.ph + 1) * 0.4;
    } else {
      p.x = p.tx + (p.nhx - p.tx) * e;
      p.y = p.ty + (p.nhy - p.ty) * e;
    }

    let a: number,
      sz = p.sz;
    if (phase === 0) {
      a = 0.15 + 0.08 * Math.sin(time + p.ph);
    } else if (phase === 1) {
      a = 0.15 + 0.7 * e;
    } else if (phase === 2) {
      if (p.role === 0) a = 0.25 + 0.08 * Math.sin(time * 1.5 + p.ph);
      else if (p.role === 1) {
        const d = Math.abs(p.flowT - wave);
        a = 0.12 + 0.75 * Math.max(0, 1 - Math.min(d, 1 - d) * 5);
      } else if (p.role === 2) {
        const pulse = 0.5 + 0.5 * Math.sin(time * DF[p.glow] * Math.PI * 2);
        a = DA[p.glow] + 0.1 * pulse;
        sz = p.sz * (1 + 0.1 * pulse);
      } else {
        a = 0.05 + 0.04 * Math.sin(time * 0.8 + p.ph);
      }
    } else {
      a = 0.8 - 0.6 * e;
    }

    if (phase === 1 || phase === 3) {
      ctx.beginPath();
      ctx.moveTo(p.prevX, p.prevY);
      ctx.lineTo(p.x, p.y);
      ctx.strokeStyle = `rgba(${canvasRGB},${(a * 0.1).toFixed(4)})`;
      ctx.lineWidth = 0.5;
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(p.x, p.y, sz, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${canvasRGB},${a.toFixed(3)})`;
    ctx.fill();

    // Glow for dantian/meridian particles — use slightly larger main dot
    // instead of expensive 4x-radius secondary arc
    if (phase === 2 && p.role === 2) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, sz * 1.8, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${canvasRGB},${(a * 0.15).toFixed(4)})`;
      ctx.fill();
    }
  }
}

// ── Component ──────────────────────────────────────────
export function ParticleFormation() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const st = useRef({
    time: 0,
    frame: 0,
    dpr: 1,
    w: 0,
    h: 0,
    lastTs: 0,
    cycle: -1,
    particles: null as Particle[] | null,
    svgLeft: 0,
    svgTop: 0,
    svgScale: 0,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReduced) return;

    canvasRGB = readCanvasRGB();
    const observer = new MutationObserver(() => {
      canvasRGB = readCanvasRGB();
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    const s = st.current;
    s.dpr = window.devicePixelRatio || 1;
    let isVisible = true;
    const FRAME_INTERVAL = 1000 / 30;
    let lastRenderTs = 0;

    function handleVisibility() {
      isVisible = !document.hidden;
    }
    document.addEventListener("visibilitychange", handleVisibility);

    function resize() {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      s.w = rect.width;
      s.h = rect.height;
      canvas.width = Math.floor(s.w * s.dpr);
      canvas.height = Math.floor(s.h * s.dpr);

      // Fit SVG into canvas with padding
      const pad = 0.88;
      const fitH = s.h * pad;
      const fitW = (SVG_W / SVG_H) * fitH;
      s.svgScale = fitH / SVG_H;
      s.svgLeft = (s.w - fitW) / 2;
      s.svgTop = (s.h - fitH) / 2;

      s.particles = initParticles(
        ctx!,
        s.w,
        s.h,
        s.svgLeft,
        s.svgTop,
        s.svgScale,
      );
      s.cycle = -1;
    }

    resize();
    window.addEventListener("resize", resize);

    function loop(ts: number) {
      s.frame = requestAnimationFrame(loop);

      if (!isVisible) return;
      if (ts - lastRenderTs < FRAME_INTERVAL) return;
      lastRenderTs = ts;

      const delta =
        s.lastTs === 0 ? 0.016 : Math.min((ts - s.lastTs) / 1000, 0.1);
      s.lastTs = ts;
      s.time += delta;
      if (!s.particles) return;
      const cur = Math.floor(s.time / CYCLE);
      if (cur !== s.cycle) {
        s.cycle = cur;
        for (const p of s.particles) {
          p.hx = p.nhx;
          p.hy = p.nhy;
          const [nx, ny] = randPos(s.w, s.h);
          p.nhx = nx;
          p.nhy = ny;
        }
      }
      ctx!.save();
      ctx!.scale(s.dpr, s.dpr);
      render(
        ctx!,
        s.particles,
        s.w,
        s.h,
        s.time,
        s.svgLeft,
        s.svgTop,
        s.svgScale,
      );
      ctx!.restore();
    }

    s.frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(s.frame);
      observer.disconnect();
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="h-[320px] w-full" />;
}
