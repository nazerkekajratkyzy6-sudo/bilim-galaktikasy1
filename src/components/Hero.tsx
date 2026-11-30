"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { WEEK } from "@/data/week";
import WeekStatus from "./WeekStatus";
import { IconArrow, IconCalendar, IconChat } from "./Icons";

function Particles() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!; const ctx = cv.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const n = reduce ? 0 : (navigator.hardwareConcurrency || 4) <= 4 ? 22 : 44;
    let w = 0, h = 0, raf = 0, on = true;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const ps = Array.from({ length: n }, () => ({ x: Math.random(), y: Math.random(), r: 1 + Math.random() * 2.2, s: 0.02 + Math.random() * 0.05, g: Math.random() > 0.5, p: Math.random() * 6 }));
    const fit = () => { w = cv.clientWidth; h = cv.clientHeight; cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    fit();
    const ro = new ResizeObserver(fit); ro.observe(cv);
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; }); io.observe(cv);
    const draw = (t: number) => {
      raf = requestAnimationFrame(draw);
      if (!on) return;
      ctx.clearRect(0, 0, w, h);
      for (const p of ps) {
        const y = ((p.y - (t / 1000) * p.s) % 1 + 1) % 1;
        const x = p.x + Math.sin(t / 1500 + p.p) * 0.01;
        const a = 0.35 + 0.35 * Math.sin(t / 700 + p.p);
        ctx.beginPath(); ctx.arc(x * w, y * h, p.r * 2.6, 0, Math.PI * 2);
        ctx.fillStyle = p.g ? `rgba(233,196,106,${a * 0.35})` : `rgba(43,123,255,${a * 0.25})`; ctx.fill();
        ctx.beginPath(); ctx.arc(x * w, y * h, p.r * 0.8, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${a + 0.3})`; ctx.fill();
      }
    };
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
  }, []);
  return <canvas ref={ref} aria-hidden className="absolute inset-0 w-full h-full pointer-events-none" />;
}

const ORBIT = ["π", "Σ", "∞", "√", "Δ", "f(x)"];

export default function Hero() {
  const reduce = useReducedMotion();
  const fade = (d: number) => (reduce ? {} : { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.7, delay: d, ease: [0.22, 1, 0.36, 1] as const } });
  return (
    <section className="relative overflow-x-clip">
      <div className="mx-auto max-w-6xl px-4 pt-8 sm:pt-12 pb-10 grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:items-center">
        <div className="relative z-10">
          <motion.p {...fade(0)} className="inline-flex items-center gap-2 rounded-full bg-white/80 border border-gold/40 px-4 py-1.5 text-[13px] font-bold text-[#7a5a10]">
            <span className="w-2 h-2 rounded-full bg-gold" /> {WEEK.school}
          </motion.p>
          <motion.h1 {...fade(0.08)} className="mt-4 text-[30px] leading-[1.12] sm:text-5xl font-extrabold text-gradient">{WEEK.title}</motion.h1>
          <motion.p {...fade(0.16)} className="mt-4 text-lg sm:text-xl font-bold text-ink leading-snug">{WEEK.theme}</motion.p>
          <motion.p {...fade(0.22)} className="mt-3 inline-flex items-center gap-2 text-ink-soft font-semibold">
            <IconCalendar className="w-5 h-5 text-gold" /> {WEEK.dates}
          </motion.p>
          <motion.div {...fade(0.3)} className="mt-6"><WeekStatus /></motion.div>
          <motion.div {...fade(0.38)} className="mt-7 grid sm:flex sm:flex-wrap gap-3 [&>a]:whitespace-nowrap">
            <Link href="/schedule" className="btn btn-primary shine">Апталық жоспарын көру <IconArrow className="w-5 h-5" /></Link>
            <Link href="/events" className="btn btn-ghost">Іс-шаралар</Link>
            <Link href="/feedback" className="btn btn-gold"><IconChat className="w-5 h-5" /> Кері байланыс</Link>
          </motion.div>
        </div>

        <motion.div initial={reduce ? false : { opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.9, delay: 0.15 }}
          className="relative">
          {/* orbits */}
          <div aria-hidden className="absolute -inset-6 sm:-inset-10 pointer-events-none">
            <svg viewBox="0 0 400 260" className="w-full h-full spin-slow opacity-70" preserveAspectRatio="none">
              <ellipse cx="200" cy="130" rx="196" ry="126" fill="none" stroke="#c99a2e" strokeOpacity=".45" strokeDasharray="2 7" />
            </svg>
          </div>
          {ORBIT.map((s, i) => (
            <span key={s} aria-hidden className="floaty absolute z-20 grid place-items-center w-10 h-10 sm:w-12 sm:h-12 rounded-2xl glass text-royal font-extrabold text-lg"
              style={{ left: `${[-3, 92, 96, -4, 45, 70][i]}%`, top: `${[12, 4, 70, 78, -8, 96][i]}%`, animationDelay: `${i * 0.7}s`, transform: "translate(-50%,-50%)" }}>
              {s}
            </span>
          ))}
          <div className="relative rounded-[28px] p-1.5 sm:p-2" style={{ background: "linear-gradient(135deg,#e9c46a,#ffffff 30%,#9cc4ff 70%,#c99a2e)" }}>
            <div className="relative rounded-[22px] overflow-hidden bg-sky">
              <picture>
                <source media="(max-width: 640px)" srcSet={WEEK.teamPhotoSmall} />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={WEEK.teamPhoto} alt={WEEK.unionName} width={1600} height={900} fetchPriority="high" className="w-full h-auto block" />
              </picture>
              <Particles />
              <div className="absolute inset-0 shine pointer-events-none" />
            </div>
          </div>
          <p className="mt-3 text-center text-sm font-semibold text-ink-soft">{WEEK.unionName}</p>
        </motion.div>
      </div>
    </section>
  );
}
