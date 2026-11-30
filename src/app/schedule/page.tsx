import type { Metadata } from "next";
import ScheduleTabs from "@/components/ScheduleTabs";
import { SectionTitle } from "@/components/Reveal";
import { WEEK } from "@/data/week";

export const metadata: Metadata = { title: "Апталық жоспары" };

export default function SchedulePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-8">
      <SectionTitle kicker={WEEK.dates} title="Апталық жоспары" sub="Күнді таңдаңыз. Апталық кезінде бүгінгі күн автоматты түрде ашылады." />
      <ScheduleTabs />
    </div>
  );
}
