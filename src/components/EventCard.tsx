"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { FORMAT_LABEL, dateLabel, smallCover, type WeekEvent } from "@/data/events";
import { teacherById } from "@/data/teachers";
import { BREAK_SLOTS, DAYS } from "@/data/week";
import { IconArrow, IconCalendar, IconChat, IconClock, IconPin, IconUsers } from "./Icons";

export const FORMAT_STYLE: Record<string, string> = {
  opening: "bg-gold-2/30 text-[#7a5a10] border-gold/40",
  "open-lesson": "bg-sky-2 text-royal border-royal/20",
  contest: "bg-[#efe7ff] text-[#5b3cc4] border-[#5b3cc4]/20",
  break: "bg-[#e3f7f1] text-[#11795e] border-[#11795e]/20",
  "master-class": "bg-[#fff1dd] text-[#a25b00] border-[#a25b00]/20",
};

export function BreakShifts({ e, compact }: { e: WeekEvent; compact?: boolean }) {
  if (!e.shifts) return null;
  return (
    <div className={`grid gap-2 ${compact ? "" : "sm:grid-cols-2"}`}>
      {e.shifts.map((s) => (
        <div key={s.label} className="rounded-xl bg-white/70 border border-silver/60 px-3 py-2">
          <p className="text-xs font-bold text-royal">{s.label} · <span className="text-ink">{teacherById(s.teacher).name}</span></p>
          <ul className="mt-1 text-[13px] text-ink-soft">
            {BREAK_SLOTS[s.slots].map((x) => (
              <li key={x.time}><span className="font-semibold text-ink">{x.time}</span> — {x.floor}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

export default function EventCard({ e, index = 0 }: { e: WeekEvent; index?: number }) {
  const router = useRouter();
  const day = DAYS.find((d) => d.key === e.day)!;
  const timeText = e.format === "break" ? "І ауысым 10:25 · ІІ ауысым 16:25" : e.time;
  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: Math.min(index, 6) * 0.06 }}
      whileHover={{ y: -4 }}
      onClick={() => router.push(`/events/${e.id}`)}
      className="glass rounded-3xl overflow-hidden cursor-pointer group flex flex-col">
      <div className="relative aspect-video overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={smallCover(e)} alt={e.title} loading="lazy" width={640} height={360}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
        <span className={`absolute left-3 top-3 text-[11px] font-bold px-2.5 py-1 rounded-full border backdrop-blur ${FORMAT_STYLE[e.format]}`}>
          {FORMAT_LABEL[e.format]}
        </span>
      </div>
      <div className="p-4 sm:p-5 flex flex-col gap-3 flex-1">
        <h3 className="text-[17px] leading-snug font-extrabold text-ink">{e.title}</h3>
        <ul className="grid gap-1.5 text-[14px] text-ink-soft">
          <li className="flex items-center gap-2"><IconCalendar className="w-4 h-4 text-gold shrink-0" />{dateLabel(e.day)}, {day.weekday}</li>
          <li className="flex items-center gap-2"><IconClock className="w-4 h-4 text-gold shrink-0" />{timeText}</li>
          <li className="flex items-center gap-2"><IconPin className="w-4 h-4 text-gold shrink-0" />{e.place}</li>
          {e.audience && <li className="flex items-center gap-2"><IconUsers className="w-4 h-4 text-gold shrink-0" />{e.audience}</li>}
        </ul>
        <div className="flex items-center gap-2">
          <div className="flex -space-x-2 shrink-0">
            {e.teachers.slice(0, e.teachers.length > 4 ? 3 : 4).map((t) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={t} src={teacherById(t).photo} alt="" width={32} height={32} loading="lazy"
                className="w-8 h-8 rounded-full object-cover object-top ring-2 ring-white" />
            ))}
            {e.teachers.length > 4 && (
              <span className="grid place-items-center w-8 h-8 rounded-full bg-sky-2 text-royal text-[11px] font-extrabold ring-2 ring-white">+{e.teachers.length - 3}</span>
            )}
          </div>
          <p className="text-[13px] font-semibold text-ink leading-tight min-w-0">
            {e.teachersNote ?? e.teachers.map((t) => teacherById(t).name).join(", ")}
          </p>
        </div>
        {e.format === "break" && <BreakShifts e={e} compact />}
        <div className="mt-auto grid grid-cols-2 gap-2 pt-1">
          <Link href={`/events/${e.id}`} onClick={(ev) => ev.stopPropagation()} className="btn btn-ghost !min-h-[44px] !px-2 !gap-1 text-[13px] whitespace-nowrap">
            Толығырақ <IconArrow className="w-4 h-4" />
          </Link>
          <Link href={`/feedback?event=${e.id}`} onClick={(ev) => ev.stopPropagation()} className="btn btn-gold !min-h-[44px] !px-2 !gap-1 text-[13px] whitespace-nowrap">
            <IconChat className="w-4 h-4" /> Пікір қалдыру
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
