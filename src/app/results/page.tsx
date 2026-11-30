import type { Metadata } from "next";
import Results from "@/components/Results";
import { SectionTitle } from "@/components/Reveal";

export const metadata: Metadata = { title: "Нәтижелер" };

export default function ResultsPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-8">
      <SectionTitle kicker="Автоматты талдау" title="Нәтижелер" sub="Көрсеткіштер нақты пікірлер негізінде автоматты түрде есептеледі. Аты-жөндер мен мәтіндік жауаптар жарияланбайды." />
      <Results />
    </div>
  );
}
