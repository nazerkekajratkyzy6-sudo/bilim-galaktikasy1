"use client";
import { useEffect, useState } from "react";
import { WEEK } from "@/data/week";
import { weekPhase, type WeekPhase } from "@/lib/time";

function parts(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
}

export default function WeekStatus() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  if (!now) return <div className="h-[76px]" aria-hidden />;
  const phase: WeekPhase = weekPhase(now);

  if (phase === "before") {
    const p = parts(new Date(WEEK.opensAt).getTime() - now.getTime());
    const cells: [number, string][] = [[p.d, "күн"], [p.h, "сағат"], [p.m, "минут"], [p.s, "секунд"]];
    return (
      <div className="inline-flex flex-col gap-2">
        <p className="text-xs font-bold tracking-[0.18em] uppercase text-ink-soft">Ашылуына дейін · 30.11.2026, 07:30</p>
        <div className="flex gap-2" role="timer" aria-live="off">
          {cells.map(([v, l]) => (
            <div key={l} className="glass glass-gold rounded-2xl w-[68px] sm:w-[76px] py-2 text-center">
              <div className="text-2xl sm:text-3xl font-extrabold text-ink tabular-nums">{String(v).padStart(2, "0")}</div>
              <div className="text-[11px] font-semibold text-ink-soft">{l}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return (
    <div className={`inline-flex items-center gap-3 rounded-full px-5 py-3 font-bold glass ${phase === "during" ? "glass-gold" : ""}`}>
      <span className="relative flex w-3 h-3">
        {phase === "during" && <span className="absolute inset-0 rounded-full bg-gold-2" style={{ animation: "pulse-ring 1.6s ease-out infinite" }} />}
        <span className={`relative w-3 h-3 rounded-full ${phase === "during" ? "bg-gold" : "bg-silver"}`} />
      </span>
      {phase === "during" ? "Апталық өтуде" : "Апталық аяқталды"}
    </div>
  );
}
