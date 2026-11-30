"use client";
import { motion, useReducedMotion } from "framer-motion";

export default function Reveal({ children, delay = 0, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div className={className}
      initial={reduce ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.div>
  );
}

export function SectionTitle({ kicker, title, sub }: { kicker?: string; title: string; sub?: string }) {
  return (
    <div className="mb-6 sm:mb-8">
      {kicker && <p className="text-xs font-bold tracking-[0.2em] uppercase text-gold">{kicker}</p>}
      <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-ink">{title}</h2>
      {sub && <p className="mt-2 text-ink-soft max-w-2xl">{sub}</p>}
      <div className="gold-line w-28 mt-3" />
    </div>
  );
}
