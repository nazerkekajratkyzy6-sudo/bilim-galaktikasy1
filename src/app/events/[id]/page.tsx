import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EVENTS, FORMAT_LABEL, dateLabel, eventById } from "@/data/events";
import { teacherById } from "@/data/teachers";
import { DAYS } from "@/data/week";
import ShareButton from "@/components/ShareButton";
import { BreakShifts, FORMAT_STYLE } from "@/components/EventCard";
import EventGallery from "@/components/EventGallery";
import { IconCalendar, IconChat, IconClock, IconPin, IconUsers } from "@/components/Icons";

export function generateStaticParams() {
  return EVENTS.map((e) => ({ id: e.id }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const e = eventById(id);
  if (!e) return {};
  return { title: e.title, openGraph: { title: e.title, images: [{ url: e.cover, width: 1280, height: 720 }] } };
}

export default async function EventPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const e = eventById(id);
  if (!e) notFound();
  const day = DAYS.find((d) => d.key === e.day)!;
  const idx = EVENTS.findIndex((x) => x.id === e.id);
  const prev = EVENTS[idx - 1], next = EVENTS[idx + 1];
  const rows = [
    { icon: <IconCalendar className="w-5 h-5" />, label: "Күні", value: `${dateLabel(e.day)}, ${day.weekday}` },
    { icon: <IconClock className="w-5 h-5" />, label: "Уақыты", value: e.format === "break" ? "І ауысым: 10:25 · ІІ ауысым: 16:25" : e.time },
    { icon: <IconPin className="w-5 h-5" />, label: e.place.includes("кабинет") ? "Кабинет" : "Өтетін орны", value: e.place },
    ...(e.audience ? [{ icon: <IconUsers className="w-5 h-5" />, label: /сыныбы$/.test(e.audience) ? "Сынып" : "Қатысушылар", value: e.audience }] : []),
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 pt-6">
      <Link href="/schedule" className="text-sm font-bold text-royal">‹ Апталық жоспары</Link>
      <div className="mt-4 rounded-[28px] p-1.5 sm:p-2" style={{ background: "linear-gradient(135deg,#e9c46a,#ffffff 30%,#9cc4ff 70%,#c99a2e)" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={e.cover} alt={e.title} width={1280} height={720} className="w-full h-auto rounded-[22px] block" />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <div>
          <span className={`inline-block text-xs font-bold px-3 py-1 rounded-full border ${FORMAT_STYLE[e.format]}`}>{FORMAT_LABEL[e.format]}</span>
          <h1 className="mt-3 text-2xl sm:text-4xl font-extrabold text-ink leading-tight">{e.title}</h1>
          <ul className="mt-5 grid sm:grid-cols-2 gap-3">
            {rows.map((r) => (
              <li key={r.label} className="glass rounded-2xl p-4 flex gap-3 items-start">
                <span className="grid place-items-center w-10 h-10 rounded-xl bg-gold-2/30 text-gold shrink-0">{r.icon}</span>
                <span><span className="block text-xs font-bold uppercase tracking-wide text-ink-soft">{r.label}</span><span className="block font-bold text-ink">{r.value}</span></span>
              </li>
            ))}
          </ul>
          {e.shifts && <div className="mt-4"><p className="mb-2 font-bold text-ink">Қызықты үзілістер кестесі (дәліз)</p><BreakShifts e={e} /></div>}
          <div className="mt-6 grid sm:flex gap-3">
            <Link href={`/feedback?event=${e.id}`} className="btn btn-gold"><IconChat className="w-5 h-5" /> Пікір қалдыру</Link>
            <ShareButton title={e.title} />
          </div>
        </div>
        <aside className="glass rounded-3xl p-5 h-fit">
          <p className="text-sm font-bold uppercase tracking-wider text-ink-soft">{e.teachers.length > 1 ? "Жауапты мұғалімдер" : "Мұғалім"}</p>
          {e.teachersNote && <p className="mt-2 font-semibold text-ink">{e.teachersNote}</p>}
          <ul className="mt-3 grid gap-2">
            {e.teachers.map((t) => {
              const T = teacherById(t);
              return (
                <li key={t} className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={T.photo} alt="" width={48} height={48} className="w-12 h-12 rounded-full object-cover object-top ring-2 ring-white shadow" />
                  <span><span className="block font-bold text-ink leading-tight">{T.name}</span>{T.role && <span className="text-xs font-bold text-gold">{T.role}</span>}</span>
                </li>
              );
            })}
          </ul>
        </aside>
      </div>
      <EventGallery photos={e.gallery} />
      <nav className="mt-10 grid grid-cols-2 gap-3" aria-label="Іс-шаралар">
        {prev ? <Link href={`/events/${prev.id}`} className="glass rounded-2xl p-4 text-sm"><span className="text-ink-soft">‹ Алдыңғы</span><span className="block font-bold text-ink">{prev.title}</span></Link> : <span />}
        {next ? <Link href={`/events/${next.id}`} className="glass rounded-2xl p-4 text-sm text-right"><span className="text-ink-soft">Келесі ›</span><span className="block font-bold text-ink">{next.title}</span></Link> : <span />}
      </nav>
    </div>
  );
}
