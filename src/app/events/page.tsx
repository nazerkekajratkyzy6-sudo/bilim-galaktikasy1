import type { Metadata } from "next";
import EventsBrowser from "@/components/EventsBrowser";
import { SectionTitle } from "@/components/Reveal";
import { EVENTS } from "@/data/events";

export const metadata: Metadata = { title: "Іс-шаралар" };

export default function EventsPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-8">
      <SectionTitle kicker={`${EVENTS.length} іс-шара`} title="Іс-шаралар" sub="Ашық сабақтар, сайыстар, қызықты үзілістер және шебер сабақ." />
      <EventsBrowser />
    </div>
  );
}
