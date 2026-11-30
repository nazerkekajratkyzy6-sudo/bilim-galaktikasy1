import type { Metadata } from "next";
import { Suspense } from "react";
import FeedbackForm from "@/components/FeedbackForm";

export const metadata: Metadata = { title: "Кері байланыс" };

export default function FeedbackPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-8">
      <div className="mb-6 sm:mb-8">
        <p className="text-xs font-bold tracking-[0.2em] uppercase text-gold">Кері байланыс</p>
        <h1 className="mt-1 text-3xl sm:text-4xl font-extrabold text-gradient">Апталықтан алған әсерім</h1>
        <p className="mt-2 text-lg font-semibold text-ink-soft">Сіздің пікіріңіз – жаңа идеялар мен жетістіктердің бастауы!</p>
        <div className="gold-line w-28 mt-3" />
      </div>
      <Suspense fallback={<div className="h-96" />}>
        <FeedbackForm />
      </Suspense>
    </div>
  );
}
