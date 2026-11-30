"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { DAYS, type DayKey } from "@/data/week";
import { eventsOfDay } from "@/data/events";
import { currentWeekDay } from "@/lib/time";
import EventCard from "./EventCard";

export default function ScheduleTabs() {
  const [day, setDay] = useState<DayKey>(DAYS[0].key);
  const [today, setToday] = useState<DayKey | null>(null);
  useEffect(() => {
    const t = currentWeekDay();
    setToday(t);
    if (t) setDay(t);
  }, []);
  const list = eventsOfDay(day);

  return (
    <div>
      <div className="no-scrollbar -mx-4 px-4 overflow-x-auto">
        <div role="tablist" aria-label="Апта күндері" className="flex gap-2 min-w-max pb-2">
          {DAYS.map((d) => {
            const on = d.key === day;
            return (
              <button key={d.key} role="tab" aria-selected={on} onClick={() => setDay(d.key)}
                className={`relative min-w-[118px] rounded-2xl px-4 py-3 text-left transition-colors ${on ? "text-white" : "glass text-ink hover:border-royal/40"}`}>
                {on && <motion.span layoutId="day-pill" className="absolute inset-0 rounded-2xl"
                  style={{ background: "linear-gradient(135deg,#1f5fd6,#2b7bff 70%,#4f8fff)", boxShadow: "0 12px 24px -12px rgba(31,95,214,.8)" }}
                  transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                <span className="relative block text-[11px] font-bold uppercase tracking-wider opacity-80">{d.weekday}</span>
                <span className="relative block text-lg font-extrabold">{d.label}</span>
                {today === d.key && <span className="relative mt-1 inline-block text-[10px] font-bold rounded-full px-2 py-0.5 bg-gold-2 text-[#5a420a]">Бүгін</span>}
              </button>
            );
          })}
        </div>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={day} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.25 }}
          className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3" role="tabpanel">
          {list.map((e, i) => <EventCard key={e.id} e={e} index={i} />)}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
