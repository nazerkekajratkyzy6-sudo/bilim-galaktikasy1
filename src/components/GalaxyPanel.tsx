"use client";
import { useCallback, useEffect, useImperativeHandle, useRef, useState, forwardRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Galaxy, { useConstellationStats, type GalaxyData, type GalaxyHandle, type Star } from "./Galaxy";
import type { ConstellationKey } from "@/data/feedback";

export type GalaxyPanelHandle = {
  targetPoint: (s: Star) => { x: number; y: number } | null;
  celebrate: (s: Star, total: number) => void;
  element: () => HTMLElement | null;
};

function useCountUp(value: number) {
  const [v, setV] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    const start = performance.now(), a = from.current, b = value;
    let raf = 0;
    const step = (t: number) => {
      const k = Math.min(1, (t - start) / 700);
      setV(Math.round(a + (b - a) * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(step); else from.current = b;
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return v;
}

const GalaxyPanel = forwardRef<GalaxyPanelHandle, { compact?: boolean }>(function GalaxyPanel({ compact }, ref) {
  const [data, setData] = useState<GalaxyData | null>(null);
  const [state, setState] = useState<"loading" | "ok" | "nodb">("loading");
  const [selected, setSelected] = useState<ConstellationKey | null>(null);
  const g = useRef<GalaxyHandle>(null);

  const load = useCallback(async () => {
    try {
      const r = await fetch("/api/galaxy", { cache: "no-store" });
      const j = await r.json();
      if (j.ok) { setData({ total: j.total, stars: j.stars, benefits: j.benefits }); setState("ok"); }
      else { setData({ total: 0, stars: [], benefits: {} }); setState("nodb"); }
    } catch {
      setData({ total: 0, stars: [], benefits: {} }); setState("nodb");
    }
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(() => { if (document.visibilityState === "visible") load(); }, 30000);
    return () => clearInterval(t);
  }, [load]);

  useImperativeHandle(ref, () => ({
    targetPoint: (s) => g.current?.targetPoint(s) ?? null,
    element: () => g.current?.element() ?? null,
    celebrate: (s, total) => {
      g.current?.addStar(s, total);
      setData((d) => {
        const base = d ?? { total: 0, stars: [], benefits: {} };
        const benefits = { ...base.benefits };
        for (const b of s.b) benefits[b] = (benefits[b] ?? 0) + 1;
        return { total: Math.max(total, base.total + 1), stars: [...base.stars.filter((x) => x.id !== s.id), s], benefits };
      });
      setState("ok");
    },
  }));

  const stats = useConstellationStats(data);
  const total = useCountUp(data?.total ?? 0);
  const sel = stats.find((s) => s.key === selected);

  return (
    <div className="glass rounded-[28px] p-3 sm:p-4">
      <div className="flex items-center justify-between gap-3 px-2 pb-3">
        <div>
          <p className="text-xs font-bold tracking-[0.18em] uppercase text-gold">Нақты пікірлерден құралады</p>
          <p className="text-ink font-extrabold text-lg">Жұлдыздар: <span className="tabular-nums text-royal">{total}</span></p>
        </div>
        {state === "loading" && <span className="text-sm text-ink-soft">Жүктелуде…</span>}
      </div>
      <Galaxy ref={g} data={data} selected={selected} onSelect={setSelected} />
      <div className="mt-3 flex flex-wrap gap-2 justify-center" role="group" aria-label="Шоқжұлдыздар">
        {stats.map((s) => (
          <button key={s.key} onClick={() => setSelected(selected === s.key ? null : s.key)} aria-pressed={selected === s.key}
            className={`min-h-[40px] px-3 rounded-full text-sm font-semibold border transition-colors ${selected === s.key ? "bg-gold-2/40 border-gold text-[#6b4d0b]" : "bg-white/80 border-silver text-ink"}`}>
            {s.name} <span className="text-ink-soft font-bold">· {s.n}</span>
          </button>
        ))}
      </div>
      <AnimatePresence>
        {sel && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}
            className="mt-3 mx-auto max-w-md rounded-2xl bg-white/90 border border-gold/40 px-5 py-4 text-center" aria-live="polite">
            <p className="text-lg font-extrabold text-ink">{sel.name}</p>
            <p className="text-ink-soft mt-1">Белгілеген қатысушылар: <b className="text-ink">{sel.n}</b></p>
            <p className="text-ink-soft">Барлық пікірлердің үлесі: <b className="text-ink">{sel.pct}%</b></p>
          </motion.div>
        )}
      </AnimatePresence>
      {!compact && state === "ok" && (data?.total ?? 0) === 0 && (
        <p className="mt-3 text-center text-ink-soft">Әзірге пікір жоқ — галактиканың бірінші жұлдызын сіз жағыңыз!</p>
      )}
      {state === "nodb" && (
        <p className="mt-3 text-center text-ink-soft text-sm">Галактика пікірлер базасы қосылғаннан кейін жанады.</p>
      )}
    </div>
  );
});

export default GalaxyPanel;
