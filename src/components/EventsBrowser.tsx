"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { EVENTS, FORMAT_LABEL, type EventFormat } from "@/data/events";
import EventCard from "./EventCard";

const FILTERS: { k: EventFormat | "all"; l: string }[] = [
  { k: "all", l: "Барлығы" },
  { k: "open-lesson", l: "Ашық сабақтар" },
  { k: "contest", l: "Сайыстар" },
  { k: "break", l: "Қызықты үзілістер" },
  { k: "master-class", l: FORMAT_LABEL["master-class"] },
  { k: "opening", l: FORMAT_LABEL.opening },
];

export default function EventsBrowser() {
  const [f, setF] = useState<EventFormat | "all">("all");
  const list = EVENTS.filter((e) => f === "all" || e.format === f);
  return (
    <div>
      <div className="no-scrollbar -mx-4 px-4 overflow-x-auto">
        <div className="flex gap-2 min-w-max pb-2">
          {FILTERS.map((x) => (
            <button key={x.k} onClick={() => setF(x.k)} aria-pressed={f === x.k}
              className={`relative min-h-[44px] px-4 rounded-full text-sm font-bold ${f === x.k ? "text-white" : "glass text-ink"}`}>
              {f === x.k && <motion.span layoutId="filter-pill" className="absolute inset-0 rounded-full" style={{ background: "linear-gradient(135deg,#1f5fd6,#2b7bff)" }} />}
              <span className="relative">{x.l}</span>
            </button>
          ))}
        </div>
      </div>
      <motion.div layout className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((e, i) => <EventCard key={e.id} e={e} index={i} />)}
      </motion.div>
    </div>
  );
}
