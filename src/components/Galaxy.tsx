"use client";
import { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import { BENEFITS, CONSTELLATIONS, type ConstellationKey } from "@/data/feedback";

export type Star = { id: string; b: string[] };
export type GalaxyData = { total: number; stars: Star[]; benefits: Record<string, number> };
export type GalaxyHandle = {
  /** viewport coordinates where this star will appear */
  targetPoint: (s: Star) => { x: number; y: number } | null;
  /** add the star (after it was saved in the DB) with a light ring */
  addStar: (s: Star, total: number) => void;
  element: () => HTMLElement | null;
};

const B2C: Record<string, ConstellationKey> = Object.fromEntries(
  BENEFITS.filter((b) => b.constellation).map((b) => [b.key, b.constellation as ConstellationKey]),
);

function hash(str: string, seed = 0) {
  let h = 2166136261 ^ seed;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15;
  return (h >>> 0) / 4294967295;
}

// decorative node patterns of each constellation (unit offsets)
const PATTERNS: [number, number][][] = [
  [[-0.9, -0.3], [-0.3, -0.8], [0.4, -0.5], [0.9, 0.1], [0.2, 0.6]],
  [[-0.8, 0.5], [-0.4, -0.4], [0.3, -0.7], [0.8, -0.1], [0.4, 0.6]],
  [[-0.7, -0.7], [0, -0.2], [0.7, -0.6], [0.5, 0.6], [-0.5, 0.6]],
  [[-0.9, 0], [-0.3, -0.6], [0.3, -0.6], [0.9, 0], [0, 0.7]],
  [[-0.6, -0.6], [0.6, -0.6], [0.6, 0.6], [-0.6, 0.6], [0, 0]],
];

type Geo = { w: number; h: number; cx: number; cy: number; R: number; cons: { key: ConstellationKey; x: number; y: number; r: number }[] };

function geometry(w: number, h: number): Geo {
  const cx = w / 2, cy = h / 2;
  const R = Math.min(w, h) / 2;
  const ring = R * 0.66;
  const cons = CONSTELLATIONS.map((c, k) => {
    const a = -Math.PI / 2 + (k * 2 * Math.PI) / 5;
    return { key: c.key, x: cx + Math.cos(a) * ring * (w > h ? 1.12 : 1), y: cy + Math.sin(a) * ring * 0.92, r: R * 0.2 };
  });
  return { w, h, cx, cy, R, cons };
}

function starPos(s: Star, g: Geo) {
  const c = s.b.map((b) => B2C[b]).filter(Boolean) as ConstellationKey[];
  const a = hash(s.id, 1) * Math.PI * 2;
  const r = hash(s.id, 2);
  if (c.length) {
    const home = g.cons.find((x) => x.key === c[0])!;
    const d = g.R * (0.04 + 0.15 * Math.sqrt(r));
    return { x: home.x + Math.cos(a) * d, y: home.y + Math.sin(a) * d * 0.85, links: c.slice(1) };
  }
  const d = g.R * (0.27 + 0.13 * r);
  return { x: g.cx + Math.cos(a) * d * (g.w > g.h ? 1.25 : 1), y: g.cy + Math.sin(a) * d, links: [] as ConstellationKey[] };
}

function sprite(color: string, size: number) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const x = c.getContext("2d")!;
  const g = x.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.18, color);
  g.addColorStop(0.45, color.replace(/[\d.]+\)$/, "0.25)"));
  g.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = g; x.fillRect(0, 0, size, size);
  return c;
}

type Props = {
  data: GalaxyData | null;
  selected: ConstellationKey | null;
  onSelect: (k: ConstellationKey | null) => void;
  height?: number;
};

const Galaxy = forwardRef<GalaxyHandle, Props>(function Galaxy({ data, selected, onSelect }, ref) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const geo = useRef<Geo | null>(null);
  const stars = useRef<Star[]>([]);
  const fresh = useRef<{ id: string; t: number }[]>([]);
  const sel = useRef<ConstellationKey | null>(null);
  const counts = useRef<Record<string, number>>({});
  const totalRef = useRef(0);
  const [lite, setLite] = useState(false);
  const visible = useRef(true);
  const dirty = useRef(true);

  sel.current = selected;
  useEffect(() => {
    if (!data) return;
    const known = new Set(stars.current.map((s) => s.id));
    const merged = [...stars.current];
    for (const s of data.stars) if (!known.has(s.id)) merged.push(s);
    stars.current = merged;
    counts.current = data.benefits;
    totalRef.current = Math.max(totalRef.current, data.total);
    dirty.current = true;
  }, [data]);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const weak = (navigator.hardwareConcurrency || 4) <= 4 || ((navigator as unknown as { deviceMemory?: number }).deviceMemory ?? 8) <= 3;
    setLite(reduce || weak);
  }, []);

  const resize = useCallback(() => {
    const el = wrap.current, cv = canvas.current;
    if (!el || !cv) return;
    const w = el.clientWidth;
    const h = Math.round(Math.max(400, Math.min(640, w * (w < 640 ? 1.12 : 0.62))));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    cv.style.height = h + "px";
    cv.getContext("2d")!.setTransform(dpr, 0, 0, dpr, 0, 0);
    geo.current = geometry(w, h);
    dirty.current = true;
  }, []);

  useEffect(() => {
    resize();
    const ro = new ResizeObserver(resize);
    if (wrap.current) ro.observe(wrap.current);
    const io = new IntersectionObserver(([e]) => { visible.current = e.isIntersecting; });
    if (wrap.current) io.observe(wrap.current);
    return () => { ro.disconnect(); io.disconnect(); };
  }, [resize]);

  useEffect(() => {
    const cv = canvas.current!;
    const ctx = cv.getContext("2d")!;
    const gold = sprite("rgba(214,165,52,0.95)", 48), blue = sprite("rgba(43,123,255,0.95)", 48), white = sprite("rgba(160,200,255,0.9)", 48);
    let raf = 0, last = 0;
    const consName = Object.fromEntries(CONSTELLATIONS.map((c) => [c.key, c.name]));
    const consBenefit = Object.fromEntries(CONSTELLATIONS.map((c) => [c.key, c.benefit]));

    const draw = (tms: number) => {
      raf = requestAnimationFrame(draw);
      const animate = !lite || fresh.current.length > 0;
      const minDt = lite ? 66 : 16;
      if (!visible.current && !dirty.current) return;
      if (!animate && !dirty.current) return;
      if (tms - last < minDt && !dirty.current) return;
      last = tms; dirty.current = false;
      const g = geo.current; if (!g) return;
      const t = lite ? 0 : tms / 1000;
      const { w, h, cx, cy, R } = g;
      ctx.clearRect(0, 0, w, h);
      // light space
      let bg = ctx.createRadialGradient(cx, cy, R * 0.1, cx, cy, Math.max(w, h) * 0.75);
      bg.addColorStop(0, "#ffffff"); bg.addColorStop(0.55, "#eef6ff"); bg.addColorStop(1, "#dcebff");
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
      bg = ctx.createRadialGradient(w * 0.82, h * 0.18, 0, w * 0.82, h * 0.18, R * 0.9);
      bg.addColorStop(0, "rgba(255,226,160,0.35)"); bg.addColorStop(1, "rgba(255,226,160,0)");
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
      // orbits
      ctx.save(); ctx.translate(cx, cy);
      [[0.3, "rgba(31,95,214,0.22)", [3, 6]], [0.66, "rgba(201,154,46,0.35)", [1, 0]], [0.9, "rgba(31,95,214,0.16)", [2, 8]]].forEach(([k, c, d], i) => {
        ctx.beginPath(); ctx.setLineDash(d as number[]); ctx.lineDashOffset = -t * (8 + i * 4);
        ctx.ellipse(0, 0, R * (k as number) * (w > h ? 1.12 : 1), R * (k as number) * 0.92, 0, 0, Math.PI * 2);
        ctx.strokeStyle = c as string; ctx.lineWidth = 1; ctx.stroke();
      });
      ctx.setLineDash([]);
      // rotating triangle + hexagon geometry
      for (const [n, rr, col, sp] of [[3, 0.5, "rgba(31,95,214,0.12)", 0.05], [6, 0.82, "rgba(201,154,46,0.14)", -0.03]] as const) {
        ctx.beginPath();
        for (let i = 0; i <= n; i++) {
          const a = t * sp + (i * 2 * Math.PI) / n - Math.PI / 2;
          const x = Math.cos(a) * R * rr * (w > h ? 1.12 : 1), y = Math.sin(a) * R * rr * 0.92;
          i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.strokeStyle = col; ctx.stroke();
      }
      ctx.restore();

      // constellations
      g.cons.forEach((c, k) => {
        const on = sel.current === c.key;
        const pts = PATTERNS[k].map(([px, py]) => [c.x + px * c.r * 0.55, c.y + py * c.r * 0.5]);
        ctx.beginPath();
        pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        ctx.strokeStyle = on ? "rgba(201,154,46,0.9)" : "rgba(120,150,200,0.45)"; ctx.lineWidth = on ? 1.6 : 1; ctx.stroke();
        if (on) {
          ctx.beginPath(); ctx.arc(c.x, c.y, c.r * 0.95, 0, Math.PI * 2);
          ctx.strokeStyle = "rgba(201,154,46,0.35)"; ctx.lineWidth = 2; ctx.stroke();
        }
        pts.forEach(([x, y], i) => {
          const s = 10 + 3 * Math.sin(t * 1.5 + i + k);
          ctx.drawImage(on ? gold : white, x - s / 2, y - s / 2, s, s);
        });
        const n = counts.current[consBenefit[c.key]] ?? 0;
        ctx.font = `700 ${Math.max(12, Math.round(R * 0.055))}px var(--font-montserrat), system-ui, sans-serif`;
        ctx.textAlign = "center"; ctx.textBaseline = "top";
        ctx.fillStyle = on ? "#8a6411" : "#0b2a5b";
        ctx.fillText(consName[c.key], c.x, c.y + c.r * 0.5 + 6);
        ctx.font = `600 ${Math.max(11, Math.round(R * 0.042))}px var(--font-montserrat), system-ui, sans-serif`;
        ctx.fillStyle = "#3d5a86";
        ctx.fillText(`${n} ★`, c.x, c.y + c.r * 0.5 + 9 + Math.max(12, R * 0.055));
      });

      // stars + links
      const list = stars.current;
      const links = list.length <= 500;
      for (const s of list) {
        const p = starPos(s, g);
        if (links && p.links.length) {
          for (const lk of p.links) {
            const c = g.cons.find((x) => x.key === lk)!;
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(c.x, c.y);
            ctx.strokeStyle = "rgba(201,154,46,0.13)"; ctx.lineWidth = 0.8; ctx.stroke();
          }
        }
      }
      for (const s of list) {
        const p = starPos(s, g);
        const isGold = hash(s.id, 3) > 0.5;
        const base = 9 + hash(s.id, 4) * 8;
        const tw = lite ? 1 : 0.75 + 0.25 * Math.sin(t * (1 + hash(s.id, 5) * 2) + hash(s.id, 6) * 6);
        const sz = base * tw;
        ctx.drawImage(isGold ? gold : blue, p.x - sz / 2, p.y - sz / 2, sz, sz);
      }
      // fresh star rings
      const now = performance.now();
      fresh.current = fresh.current.filter((f) => now - f.t < 2200);
      for (const f of fresh.current) {
        const s = list.find((x) => x.id === f.id); if (!s) continue;
        const p = starPos(s, g); const k = (now - f.t) / 2200;
        for (let i = 0; i < 2; i++) {
          const kk = Math.max(0, k - i * 0.18);
          ctx.beginPath(); ctx.arc(p.x, p.y, 6 + kk * 60, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(201,154,46,${(1 - kk) * 0.8})`; ctx.lineWidth = 2; ctx.stroke();
        }
        const sz = 34 * (1 - k) + 14;
        ctx.drawImage(gold, p.x - sz / 2, p.y - sz / 2, sz, sz);
        dirty.current = true;
      }

      // core
      const cr = R * 0.19;
      const core = ctx.createRadialGradient(cx - cr * 0.3, cy - cr * 0.35, cr * 0.1, cx, cy, cr);
      core.addColorStop(0, "#ffffff"); core.addColorStop(0.55, "#d8ecff"); core.addColorStop(1, "#8fbdff");
      ctx.beginPath(); ctx.arc(cx, cy, cr * 1.5, 0, Math.PI * 2);
      const halo = ctx.createRadialGradient(cx, cy, cr * 0.8, cx, cy, cr * 1.5);
      halo.addColorStop(0, "rgba(43,123,255,0.25)"); halo.addColorStop(1, "rgba(43,123,255,0)");
      ctx.fillStyle = halo; ctx.fill();
      ctx.beginPath(); ctx.arc(cx, cy, cr, 0, Math.PI * 2); ctx.fillStyle = core; ctx.fill();
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(t * 0.4);
      for (let i = 0; i < 3; i++) {
        ctx.beginPath(); ctx.arc(0, 0, cr * 1.12, i * 2.1, i * 2.1 + 1.2);
        ctx.strokeStyle = "rgba(201,154,46,0.85)"; ctx.lineWidth = 2.2; ctx.stroke();
      }
      ctx.restore();
      const fs = Math.max(10, Math.round(cr * 0.24));
      ctx.fillStyle = "#0b2a5b"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.font = `800 ${fs}px var(--font-montserrat), system-ui, sans-serif`;
      ctx.fillText("БІЛІМ", cx, cy - fs * 0.62);
      ctx.font = `800 ${Math.round(fs * 0.8)}px var(--font-montserrat), system-ui, sans-serif`;
      ctx.fillText("ГАЛАКТИКАСЫ", cx, cy + fs * 0.55);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [lite]);

  useEffect(() => { dirty.current = true; }, [selected]);

  useImperativeHandle(ref, () => ({
    targetPoint: (s) => {
      const g = geo.current, cv = canvas.current;
      if (!g || !cv) return null;
      const p = starPos(s, g); const r = cv.getBoundingClientRect();
      return { x: r.left + p.x, y: r.top + p.y };
    },
    addStar: (s, total) => {
      if (!stars.current.some((x) => x.id === s.id)) stars.current = [...stars.current, s];
      for (const b of s.b) counts.current[b] = (counts.current[b] ?? 0) + 1;
      totalRef.current = total;
      fresh.current.push({ id: s.id, t: performance.now() });
      dirty.current = true;
    },
    element: () => wrap.current,
  }));

  const onClick = (ev: React.MouseEvent<HTMLCanvasElement>) => {
    const g = geo.current; if (!g) return;
    const r = ev.currentTarget.getBoundingClientRect();
    const x = ev.clientX - r.left, y = ev.clientY - r.top;
    const hit = g.cons.find((c) => Math.hypot(c.x - x, c.y - y) < c.r * 1.05);
    onSelect(hit ? (hit.key === selected ? null : hit.key) : null);
  };

  return (
    <div ref={wrap} className="relative w-full">
      <canvas ref={canvas} onClick={onClick} className="block w-full rounded-3xl cursor-pointer"
        role="img" aria-label={`Білім галактикасы: ${data?.total ?? 0} жұлдыз`} />
    </div>
  );
});

export default Galaxy;

export function useConstellationStats(data: GalaxyData | null, extra = 0) {
  return useMemo(() => {
    const total = (data?.total ?? 0) + extra;
    return CONSTELLATIONS.map((c) => {
      const n = data?.benefits[c.benefit] ?? 0;
      return { ...c, n, pct: total ? Math.round((n / total) * 100) : 0 };
    });
  }, [data, extra]);
}
