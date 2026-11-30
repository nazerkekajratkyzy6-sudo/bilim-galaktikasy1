"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { IconClose, IconMenu } from "./Icons";

export const NAV = [
  { href: "/", label: "Басты бет" },
  { href: "/schedule", label: "Апталық жоспары" },
  { href: "/teachers", label: "Пән мұғалімдері" },
  { href: "/events", label: "Іс-шаралар" },
  { href: "/feedback", label: "Кері байланыс" },
  { href: "/results", label: "Нәтижелер" },
];

function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5 shrink-0" aria-label="Басты бет">
      <span className="relative grid place-items-center w-10 h-10 rounded-xl text-white font-extrabold text-lg"
        style={{ background: "linear-gradient(135deg,#1f5fd6,#2b7bff 60%,#c99a2e)" }}>
        π
        <span className="absolute -right-1 -top-1 w-3 h-3 rounded-full bg-[#e9c46a] ring-2 ring-white" />
      </span>
      <span className="leading-tight">
        <span className="block text-[13px] font-extrabold tracking-wide text-ink">БІЛІМ ГАЛАКТИКАСЫ</span>
        <span className="block text-[11px] font-medium text-ink-soft">30.11–04.12.2026</span>
      </span>
    </Link>
  );
}

export default function SiteHeader() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);
  const active = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));

  return (
    <header className="sticky top-0 z-40">
      <div className="glass !rounded-none !border-x-0 !border-t-0">
        <div className="mx-auto max-w-6xl px-4 h-16 flex items-center justify-between gap-4">
          <Logo />
          <nav className="hidden lg:flex items-center gap-1" aria-label="Негізгі мәзір">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href}
                className={`relative px-3 py-2 rounded-full text-sm font-semibold transition-colors ${active(n.href) ? "text-royal" : "text-ink-soft hover:text-ink"}`}>
                {active(n.href) && (
                  <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-sky-2/70 border border-royal/15" transition={{ type: "spring", stiffness: 400, damping: 32 }} />
                )}
                <span className="relative">{n.label}</span>
              </Link>
            ))}
          </nav>
          <button className="lg:hidden grid place-items-center w-11 h-11 rounded-full bg-white/80 border border-royal/20 text-royal"
            onClick={() => setOpen((v) => !v)} aria-label="Мәзір" aria-expanded={open}>
            {open ? <IconClose className="w-6 h-6" /> : <IconMenu className="w-6 h-6" />}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }} className="lg:hidden absolute inset-x-0 top-16 h-[calc(100dvh-4rem)] bg-white/95 backdrop-blur-md p-4" aria-label="Мобильді мәзір">
            <ul className="grid gap-2">
              {NAV.map((n, i) => (
                <motion.li key={n.href} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.03 * i }}>
                  <Link href={n.href}
                    className={`flex items-center justify-between min-h-[56px] px-5 rounded-2xl text-lg font-bold border ${active(n.href) ? "bg-sky-2 border-royal/30 text-royal" : "bg-white border-silver/70 text-ink"}`}>
                    {n.label}
                    <span className="text-gold">›</span>
                  </Link>
                </motion.li>
              ))}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
