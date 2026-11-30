"use client";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { EVENTS, dateLabel } from "@/data/events";
import { BENEFITS, LIMITS, RATING_LABELS, ROLES, type BenefitKey, type RoleKey } from "@/data/feedback";
import GalaxyPanel, { type GalaxyPanelHandle } from "./GalaxyPanel";
import { BenefitIcon, IconCheck, IconStar } from "./Icons";

type Status = "idle" | "sending" | "flying" | "done" | "error";

function Q({ n, title, required, children }: { n: number; title: string; required?: boolean; children: React.ReactNode }) {
  return (
    <fieldset className="glass rounded-3xl p-4 sm:p-6">
      <legend className="sr-only">{title}</legend>
      <p className="flex items-center gap-3 mb-4">
        <span className="grid place-items-center w-9 h-9 rounded-full text-sm font-extrabold text-white shrink-0" style={{ background: "linear-gradient(135deg,#1f5fd6,#c99a2e)" }}>{n}</span>
        <span className="text-[17px] font-extrabold text-ink">{title}{required && <span className="text-gold"> *</span>}</span>
      </p>
      {children}
    </fieldset>
  );
}

export default function FeedbackForm() {
  const params = useSearchParams();
  const [role, setRole] = useState<RoleKey | "">("");
  const [eventId, setEventId] = useState<string>("");
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [benefits, setBenefits] = useState<BenefitKey[]>([]);
  const [memorable, setMemorable] = useState("");
  const [suggestion, setSuggestion] = useState("");
  const [name, setName] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [fly, setFly] = useState<{ from: { x: number; y: number }; to: { x: number; y: number } } | null>(null);
  const started = useRef(Date.now());
  const btn = useRef<HTMLButtonElement>(null);
  const galaxy = useRef<GalaxyPanelHandle>(null);
  const pending = useRef<{ star: { id: string; b: string[] }; total: number } | null>(null);

  useEffect(() => {
    const e = params.get("event");
    if (e && (e === "general" || EVENTS.some((x) => x.id === e))) setEventId(e);
  }, [params]);

  const toggle = (k: BenefitKey) => setBenefits((b) => (b.includes(k) ? b.filter((x) => x !== k) : [...b, k]));
  const missing = !role ? "Сіз кімсіз? — таңдаңыз" : !eventId ? "Іс-шараны таңдаңыз" : !rating ? "Бағаны қойыңыз" : "";

  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    if (status === "sending" || status === "flying") return;
    if (missing) { setError(missing); return; }
    setError(""); setStatus("sending");
    try {
      const r = await fetch("/api/feedback", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role, eventId, rating, benefits, memorable, suggestion, name, website, startedAt: started.current }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.ok) { setStatus("error"); setError(j.error || "Сақтау мүмкін болмады. Қайта көріңіз."); return; }
      // saved in the database → now the particle flies to the galaxy
      pending.current = { star: j.star, total: j.total };
      setStatus("flying");
      const el = galaxy.current?.element();
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      await new Promise((res) => setTimeout(res, 650));
      const b = btn.current?.getBoundingClientRect();
      const to = galaxy.current?.targetPoint(j.star);
      if (b && to) setFly({ from: { x: b.left + b.width / 2, y: Math.min(b.top + b.height / 2, window.innerHeight - 20) }, to });
      else finish();
    } catch {
      setStatus("error"); setError("Байланыс жоқ. Интернетті тексеріп, қайта көріңіз.");
    }
  }

  function finish() {
    setFly(null);
    const p = pending.current;
    if (p) galaxy.current?.celebrate(p.star, p.total);
    pending.current = null;
    setStatus("done");
  }

  function again() {
    setRole(""); setRating(0); setBenefits([]); setMemorable(""); setSuggestion(""); setName("");
    started.current = Date.now(); setStatus("idle");
  }

  const shown = hover || rating;

  return (
    <div className="grid gap-8 lg:grid-cols-[1.05fr_1fr] lg:items-start">
      <form onSubmit={submit} className="grid gap-4" noValidate>
        {/* honeypot */}
        <div aria-hidden className="absolute -left-[9999px] w-px h-px overflow-hidden">
          <label>Website<input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} /></label>
        </div>

        <Q n={1} title="Сіз кімсіз?" required>
          <div className="grid grid-cols-2 gap-2">
            {ROLES.map((r) => (
              <button type="button" key={r.key} onClick={() => setRole(r.key)} aria-pressed={role === r.key}
                className={`min-h-[52px] rounded-2xl font-bold border transition-all ${role === r.key ? "text-white border-transparent shadow-lg" : "bg-white/80 border-silver text-ink"}`}
                style={role === r.key ? { background: "linear-gradient(135deg,#1f5fd6,#2b7bff)" } : undefined}>
                {r.label}
              </button>
            ))}
          </div>
        </Q>

        <Q n={2} title="Қай іс-шараға қатыстыңыз?" required>
          <select value={eventId} onChange={(e) => setEventId(e.target.value)}
            className="w-full min-h-[52px] rounded-2xl border border-silver bg-white px-4 text-[15px] font-semibold text-ink focus:outline-none focus:ring-2 focus:ring-royal/40">
            <option value="">— Таңдаңыз —</option>
            <option value="general">Жалпы апталық бойынша</option>
            {EVENTS.map((e) => (
              <option key={e.id} value={e.id}>{dateLabel(e.day)} · {e.title}</option>
            ))}
          </select>
        </Q>

        <Q n={3} title="Іс-шараны қалай бағалайсыз?" required>
          <div className="flex items-center gap-1 sm:gap-2" role="radiogroup" aria-label="Баға" onMouseLeave={() => setHover(0)}>
            {[1, 2, 3, 4, 5].map((v) => (
              <motion.button type="button" key={v} role="radio" aria-checked={rating === v} aria-label={`${v} — ${RATING_LABELS[v]}`}
                whileTap={{ scale: 0.85 }} animate={{ scale: shown >= v ? 1.08 : 1 }}
                onMouseEnter={() => setHover(v)} onClick={() => setRating(v)} className="p-1">
                <IconStar filled={shown >= v} className="w-10 h-10 sm:w-12 sm:h-12" />
              </motion.button>
            ))}
          </div>
          <AnimatePresence mode="wait">
            <motion.p key={shown} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="mt-2 h-6 font-bold text-gold">{shown ? `${shown} — ${RATING_LABELS[shown]}` : ""}</motion.p>
          </AnimatePresence>
        </Q>

        <Q n={4} title="Іс-шара сізге не берді?">
          <p className="-mt-2 mb-3 text-sm text-ink-soft">Бірнеше жауапты таңдауға болады</p>
          <div className="grid sm:grid-cols-2 gap-2">
            {BENEFITS.map((b) => {
              const on = benefits.includes(b.key);
              return (
                <motion.button type="button" key={b.key} onClick={() => toggle(b.key)} aria-pressed={on} whileTap={{ scale: 0.97 }}
                  className={`flex items-center gap-3 text-left min-h-[56px] rounded-2xl px-3 py-2 border transition-colors ${on ? "bg-gold-2/25 border-gold" : "bg-white/80 border-silver"}`}>
                  <span className={`grid place-items-center w-10 h-10 rounded-xl shrink-0 ${on ? "bg-gold text-white" : "bg-sky-2 text-royal"}`}>
                    {on ? <IconCheck className="w-5 h-5" /> : <BenefitIcon name={b.icon} className="w-5 h-5" />}
                  </span>
                  <span className="text-[14px] font-semibold text-ink leading-snug">{b.label}</span>
                </motion.button>
              );
            })}
          </div>
        </Q>

        <Q n={5} title="Ерекше есте қалған сәт">
          <textarea value={memorable} onChange={(e) => setMemorable(e.target.value)} maxLength={LIMITS.text} rows={3}
            placeholder="Қандай тапсырма, ойын немесе іс-шара есіңізде ерекше қалды?"
            className="w-full rounded-2xl border border-silver bg-white px-4 py-3 text-[15px] focus:outline-none focus:ring-2 focus:ring-royal/40" />
        </Q>

        <Q n={6} title="Ұсынысыңыз">
          <textarea value={suggestion} onChange={(e) => setSuggestion(e.target.value)} maxLength={LIMITS.text} rows={3}
            placeholder="Келесі апталықта қандай іс-шаралар немесе жаңалықтар болғанын қалайсыз?"
            className="w-full rounded-2xl border border-silver bg-white px-4 py-3 text-[15px] focus:outline-none focus:ring-2 focus:ring-royal/40" />
        </Q>

        <Q n={7} title="Аты-жөніңіз">
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={LIMITS.name} autoComplete="name"
            placeholder="Міндетті емес — пікірді анонимді жіберуге болады"
            className="w-full min-h-[52px] rounded-2xl border border-silver bg-white px-4 text-[15px] focus:outline-none focus:ring-2 focus:ring-royal/40" />
        </Q>

        {error && <p role="alert" className="rounded-2xl bg-[#fff1f0] border border-[#f3b8b2] text-[#a12a1f] px-4 py-3 font-semibold">{error}</p>}

        <AnimatePresence mode="wait">
          {status === "done" ? (
            <motion.div key="ok" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}
              className="glass glass-gold rounded-3xl p-5 text-center" role="status">
              <p className="text-xl font-extrabold text-ink">Пікіріңіз қабылданды!</p>
              <p className="mt-1 font-semibold text-gold">Білім галактикасына тағы бір жұлдыз қосылды!</p>
              <button type="button" onClick={again} className="btn btn-ghost mt-4">Тағы бір пікір қалдыру</button>
            </motion.div>
          ) : (
            <motion.button key="send" ref={btn} type="submit" disabled={status === "sending" || status === "flying"}
              className="btn btn-primary w-full !min-h-[58px] text-lg disabled:opacity-80 shine">
              {status === "sending" || status === "flying" ? (
                <><span className="w-5 h-5 rounded-full border-2 border-white/40 border-t-white animate-spin" /> Жіберілуде…</>
              ) : "Пікірімді жіберу"}
            </motion.button>
          )}
        </AnimatePresence>
        <p className="text-xs text-ink-soft text-center">Аты-жөніңіз бен мәтіндік жауаптар сайтта жарияланбайды.</p>
      </form>

      <div className="lg:sticky lg:top-24">
        <GalaxyPanel ref={galaxy} />
      </div>

      {fly && (
        <motion.div aria-hidden className="fixed z-50 pointer-events-none" style={{ left: 0, top: 0 }}
          initial={{ x: fly.from.x - 14, y: fly.from.y - 14, scale: 0.6, opacity: 0 }}
          animate={{ x: [fly.from.x - 14, (fly.from.x + fly.to.x) / 2 - 14, fly.to.x - 14], y: [fly.from.y - 14, Math.min(fly.from.y, fly.to.y) - 140, fly.to.y - 14], scale: [0.6, 1.3, 0.9], opacity: [0, 1, 1] }}
          transition={{ duration: 1.3, ease: "easeInOut" }} onAnimationComplete={finish}>
          <span className="block w-7 h-7 rounded-full" style={{ background: "radial-gradient(circle, #fff 0%, #f6dc8e 35%, rgba(201,154,46,.6) 60%, transparent 72%)", boxShadow: "0 0 30px 10px rgba(233,196,106,.6)" }} />
        </motion.div>
      )}
    </div>
  );
}
