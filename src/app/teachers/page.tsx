import type { Metadata } from "next";
import TeachersGrid from "@/components/TeachersGrid";
import { SectionTitle } from "@/components/Reveal";
import { WEEK } from "@/data/week";

export const metadata: Metadata = { title: "Пән мұғалімдері" };

export default function TeachersPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 grid gap-8">
      <SectionTitle kicker="Бірлестік" title="Пән мұғалімдері" sub="Мұғалімнің карточкасын басып, ол жауапты іс-шараларды көріңіз." />
      <figure className="rounded-[28px] p-1.5 sm:p-2" style={{ background: "linear-gradient(135deg,#e9c46a,#ffffff 30%,#9cc4ff 70%,#c99a2e)" }}>
        <picture>
          <source media="(max-width: 640px)" srcSet={WEEK.teamPhotoSmall} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={WEEK.teamPhoto} alt={WEEK.unionName} width={1600} height={900} className="w-full h-auto rounded-[22px] block" />
        </picture>
      </figure>
      <TeachersGrid />
    </div>
  );
}
