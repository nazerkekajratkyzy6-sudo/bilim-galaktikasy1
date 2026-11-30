// Photo gallery of an event. Renders nothing until photos are listed in `gallery` (src/data/events.ts).
// Each photo needs a small copy next to it: 01.webp + 01-sm.webp.
export default function EventGallery({ photos }: { photos?: string[] }) {
  if (!photos || photos.length === 0) return null;
  return (
    <section className="mt-10">
      <p className="text-xs font-bold tracking-[0.2em] uppercase text-gold">{photos.length} фото</p>
      <h2 className="mt-1 text-2xl font-extrabold text-ink">Фотосуреттер</h2>
      <div className="gold-line w-28 mt-3 mb-5" />
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {photos.map((src, i) => (
          <a key={src} href={src} target="_blank" rel="noopener" className="block rounded-2xl overflow-hidden aspect-[4/3] shadow-md group" aria-label={`Фотосурет ${i + 1}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src.replace(/\.webp$/, "-sm.webp")} alt="" loading="lazy" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
          </a>
        ))}
      </div>
    </section>
  );
}
