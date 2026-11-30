"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { TEACHERS, type Teacher } from "@/data/teachers";
import { FORMAT_LABEL, dateLabel, eventsOfTeacher, smallCover } from "@/data/events";
import { IconClose } from "./Icons";

export default function TeachersGrid() {
  const [open, setOpen] = useState<Teacher | null>(null);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);
  return (
    <>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {TEACHERS.map((t, i) => (
          <motion.button key={t.id} onClick={() => setOpen(t)}
            initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}
            whileHover={{ y: -5 }} className="glass rounded-3xl overflow-hidden text-left group">
            <div className="relative aspect-[4/5] overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={t.photo} alt={t.name} width={480} height={600} loading="lazy" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
              <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-white/95 to-transparent" />
            </div>
            <div className="p-3 sm:p-4 -mt-8 relative">
              <p className="font-extrabold text-ink leading-snug text-[15px]">{t.name}</p>
              {t.role && <p className="mt-1 text-xs font-bold text-gold">{t.role}</p>}
              <p className="mt-2 text-xs font-semibold text-royal">Іс-шаралары: {eventsOfTeacher(t.id).length} ›</p>
            </div>
          </motion.button>
        ))}
      </div>
      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-50 grid items-end sm:items-center justify-center bg-ink/30 backdrop-blur-sm p-0 sm:p-6"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(null)} role="dialog" aria-modal aria-label={open.name}>
            <motion.div initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 60, opacity: 0 }} transition={{ type: "spring", damping: 28, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()} className="w-screen sm:w-[560px] max-h-[88dvh] overflow-y-auto bg-white rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 shadow-2xl">
              <div className="flex items-center gap-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={open.photo} alt="" width={80} height={100} className="w-20 h-24 rounded-2xl object-cover object-top" />
                <div className="flex-1">
                  <p className="text-lg font-extrabold text-ink">{open.name}</p>
                  {open.role && <p className="text-sm font-bold text-gold">{open.role}</p>}
                </div>
                <button onClick={() => setOpen(null)} className="grid place-items-center w-11 h-11 rounded-full bg-sky text-royal" aria-label="Жабу"><IconClose /></button>
              </div>
              <p className="mt-5 mb-3 text-sm font-bold uppercase tracking-wider text-ink-soft">Жауапты іс-шаралары</p>
              <ul className="grid gap-2">
                {eventsOfTeacher(open.id).map((e) => (
                  <li key={e.id}>
                    <Link href={`/events/${e.id}`} className="flex items-center gap-3 rounded-2xl border border-silver/70 p-2 pr-3 hover:bg-sky/60">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={smallCover(e)} alt="" width={96} height={54} className="w-24 h-[54px] rounded-xl object-cover" />
                      <span className="flex-1">
                        <span className="block font-bold text-ink text-[14px] leading-snug">{e.title}</span>
                        <span className="block text-xs text-ink-soft">{FORMAT_LABEL[e.format]} · {dateLabel(e.day)}</span>
                      </span>
                      <span className="text-gold text-xl">›</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
