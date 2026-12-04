import Link from "next/link";
import Hero from "@/components/Hero";
import Reveal, { SectionTitle } from "@/components/Reveal";
import TodayUpcoming from "@/components/TodayUpcoming";
import GalaxyPanel from "@/components/GalaxyPanel";
import { TEACHERS } from "@/data/teachers";
import { WEEK } from "@/data/week";
import { IconArrow, IconChat } from "@/components/Icons";

export default function Home() {
  return (
    <>
      <Hero />
      <div className="mx-auto max-w-6xl px-4 grid gap-16">
        <Reveal>
          <section className="glass glass-gold rounded-[28px] p-6 sm:p-10 relative overflow-hidden">
            <span aria-hidden className="absolute -right-6 -top-10 text-[160px] font-extrabold text-gold/10 select-none">Σ</span>
            <p className="text-xs font-bold tracking-[0.2em] uppercase text-gold">Апталықтың мақсаты</p>
            <p className="mt-3 text-lg sm:text-2xl font-semibold leading-relaxed text-ink">{WEEK.goal}</p>
          </section>
        </Reveal>

        <TodayUpcoming />

        <Reveal>
          <section>
            <SectionTitle kicker="Бірлестік" title="Пән мұғалімдері" />
            <div className="glass rounded-[28px] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-5">
              <div className="flex -space-x-3">
                {TEACHERS.map((t) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={t.id} src={t.photo} alt={t.name} title={t.name} width={64} height={64} loading="lazy"
                    className="w-14 h-14 sm:w-16 sm:h-16 rounded-full object-cover object-top ring-4 ring-white shadow-md" />
                ))}
              </div>
              <p className="flex-1 text-ink-soft font-semibold">{WEEK.unionName}</p>
              <Link href="/teachers" className="btn btn-primary">Барлығын көру <IconArrow className="w-5 h-5" /></Link>
            </div>
          </section>
        </Reveal>

        <Reveal>
          <section>
            <SectionTitle kicker="Интерактив" title="Білім галактикасы" sub="Әр пікір галактикаға жаңа жұлдыз қосады. Шоқжұлдызды басып, нәтижесін көріңіз." />
            <GalaxyPanel compact />
            <div className="mt-5 text-center">
              <Link href="/feedback" className="btn btn-gold"><IconChat className="w-5 h-5" /> Жұлдыз қосу — пікір қалдыру</Link>
            </div>
          </section>
        </Reveal>

        {WEEK.videoUrl && (
          <Reveal>
            <section>
              <SectionTitle kicker="Бейне" title="Апталыққа шақыру" />
              <div className="glass rounded-[28px] p-2 overflow-hidden">
                <video src={WEEK.videoUrl} controls preload="metadata" playsInline className="w-full rounded-[22px]" poster="/video/poster.jpg" />
              </div>
            </section>
          </Reveal>
        )}
      </div>
    </>
  );
}
