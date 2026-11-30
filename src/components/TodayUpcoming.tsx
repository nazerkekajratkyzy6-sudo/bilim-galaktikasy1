"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { EVENTS, eventStart, eventsOfDay, type WeekEvent } from "@/data/events";
import { currentWeekDay } from "@/lib/time";
import EventCard from "./EventCard";
import { SectionTitle } from "./Reveal";

export default function TodayUpcoming() {
  const [state, setState] = useState<{ today: WeekEvent[]; upcoming: WeekEvent[] } | null>(null);
  useEffect(() => {
    const now = new Date();
    const d = currentWeekDay(now);
    const today = d ? eventsOfDay(d) : [];
    const upcoming = EVENTS.filter((e) => eventStart(e) > now && e.day !== d)
      .sort((a, b) => eventStart(a).getTime() - eventStart(b).getTime())
      .slice(0, 3);
    setState({ today, upcoming });
  }, []);
  if (!state) return <div className="h-40" aria-hidden />;

  return (
    <div className="grid gap-12">
      <section>
        <SectionTitle kicker="Бүгін" title="Бүгінгі іс-шаралар" />
        {state.today.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{state.today.map((e, i) => <EventCard key={e.id} e={e} index={i} />)}</div>
        ) : (
          <div className="glass rounded-3xl p-6 text-ink-soft">
            Бүгін апталық іс-шаралары жоқ. Толық кесте — <Link href="/schedule" className="text-royal font-bold underline underline-offset-4">Апталық жоспарында</Link>.
          </div>
        )}
      </section>
      {state.upcoming.length > 0 && (
        <section>
          <SectionTitle kicker="Жақында" title="Алдағы іс-шаралар" />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{state.upcoming.map((e, i) => <EventCard key={e.id} e={e} index={i} />)}</div>
        </section>
      )}
    </div>
  );
}
