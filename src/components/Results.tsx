"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, LabelList } from "recharts";
import { EVENTS, dateLabel } from "@/data/events";
import { DAYS } from "@/data/week";
import { BENEFITS, ROLES } from "@/data/feedback";

type Stats = {
  ok: boolean; total: number; avg: number;
  roles: Record<string, number>; ratings: Record<string, number>; benefits: Record<string, number>;
  byDay: { day: string; n: number }[]; byEvent: Record<string, number>;
};
type Mode = "all" | "day" | "event" | "role";

const COLORS = ["#1f5fd6", "#c99a2e", "#2fa58a", "#8b6ae0"];

function Counter({ value, decimals = 0 }: { value: number; decimals?: number }) {
  const [v, setV] = useState(0);
  const from = useRef(0);
  useEffect(() => {
    const a = from.current, b = value, start = performance.now();
    let raf = 0;
    const step = (t: number) => {
      const k = Math.min(1, (t - start) / 900);
      setV(a + (b - a) * (1 - Math.pow(1 - k, 3)));
      if (k < 1) raf = requestAnimationFrame(step); else from.current = b;
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <>{v.toFixed(decimals)}</>;
}

function Card({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <motion.section initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="glass rounded-3xl p-4 sm:p-6">
      <h3 className="text-lg font-extrabold text-ink">{title}</h3>
      {note && <p className="text-xs text-ink-soft mt-1">{note}</p>}
      <div className="mt-4">{children}</div>
    </motion.section>
  );
}

const shortTitle = (t: string) => (t.length > 26 ? t.slice(0, 24) + "…" : t);

export default function Results() {
  const [mode, setMode] = useState<Mode>("all");
  const [value, setValue] = useState<string>("");
  const [data, setData] = useState<Stats | null>(null);
  const [err, setErr] = useState(false);

  useEffect(() => {
    if (mode === "day") setValue(DAYS[0].key);
    else if (mode === "event") setValue(EVENTS[0].id);
    else if (mode === "role") setValue(ROLES[0].key);
    else setValue("");
  }, [mode]);

  useEffect(() => {
    if (mode !== "all" && !value) return;
    const q = mode === "all" ? "" : `?${mode}=${encodeURIComponent(value)}`;
    let alive = true;
    fetch(`/api/statistics${q}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((j) => { if (!alive) return; if (j.ok) { setData(j); setErr(false); } else { setErr(true); setData(null); } })
      .catch(() => alive && setErr(true));
    return () => { alive = false; };
  }, [mode, value]);

  const eventsCount = mode === "day" ? EVENTS.filter((e) => e.day === value).length : mode === "event" ? 1 : EVENTS.length;
  const total = data?.total ?? 0;
  const pct = (n: number) => (total ? Math.round((n / total) * 100) : 0);

  const roleData = useMemo(() => ROLES.map((r) => ({ name: r.plural, value: data?.roles[r.key] ?? 0 })), [data]);
  const ratingData = useMemo(() => [1, 2, 3, 4, 5].map((k) => ({ name: `${k} ★`, n: data?.ratings[k] ?? 0 })), [data]);
  const benefitData = useMemo(
    () => BENEFITS.filter((b) => b.key !== "other").map((b) => ({ name: b.short, pct: pct(data?.benefits[b.key] ?? 0), n: data?.benefits[b.key] ?? 0 })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [data],
  );
  const dayData = useMemo(() => (data?.byDay ?? []).map((d) => ({ name: dateLabel(d.day as never).slice(0, 5), n: d.n })), [data]);
  const eventData = useMemo(
    () => [...EVENTS.map((e) => ({ name: `${dateLabel(e.day).slice(0, 5)} ${shortTitle(e.title)}`, n: data?.byEvent[e.id] ?? 0 })), { name: "Жалпы апталық", n: data?.byEvent.general ?? 0 }],
    [data],
  );

  const kpis = [
    { label: "Іс-шаралар саны", v: eventsCount, d: 0 },
    { label: "Қалдырылған пікірлер", v: total, d: 0 },
    { label: "Орташа бағалау", v: data?.avg ?? 0, d: 1, suffix: " / 5" },
    { label: "Математикаға қызығушылығы артқандар", v: data?.benefits.interest ?? 0, d: 0 },
    { label: "Жаңа білім алғандар", v: data?.benefits.knowledge ?? 0, d: 0 },
    { label: "Жасанды интеллектпен танысқандар", v: data?.benefits.ai ?? 0, d: 0 },
  ];

  const modes: { k: Mode; l: string }[] = [
    { k: "all", l: "Жалпы апталық" }, { k: "day", l: "Күні бойынша" }, { k: "event", l: "Іс-шара бойынша" }, { k: "role", l: "Қатысушы санаты бойынша" },
  ];

  return (
    <div className="grid gap-6">
      <div className="glass rounded-3xl p-3 sm:p-4 grid gap-3">
        <div className="no-scrollbar overflow-x-auto"><div className="flex gap-2 min-w-max">
          {modes.map((m) => (
            <button key={m.k} onClick={() => setMode(m.k)} aria-pressed={mode === m.k}
              className={`min-h-[44px] px-4 rounded-full text-sm font-bold border ${mode === m.k ? "text-white border-transparent" : "bg-white/80 border-silver text-ink"}`}
              style={mode === m.k ? { background: "linear-gradient(135deg,#1f5fd6,#2b7bff)" } : undefined}>{m.l}</button>
          ))}
        </div></div>
        {mode !== "all" && (
          <select value={value} onChange={(e) => setValue(e.target.value)} className="min-h-[48px] rounded-2xl border border-silver bg-white px-4 font-semibold text-ink">
            {mode === "day" && DAYS.map((d) => <option key={d.key} value={d.key}>{d.label}, {d.weekday}</option>)}
            {mode === "event" && <><option value="general">Жалпы апталық бойынша</option>{EVENTS.map((e) => <option key={e.id} value={e.id}>{dateLabel(e.day)} · {e.title}</option>)}</>}
            {mode === "role" && ROLES.map((r) => <option key={r.key} value={r.key}>{r.plural}</option>)}
          </select>
        )}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        {kpis.map((k, i) => (
          <motion.div key={k.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className={`glass rounded-3xl p-4 sm:p-5 ${i === 2 ? "glass-gold" : ""}`}>
            <p className="text-3xl sm:text-4xl font-extrabold text-gradient tabular-nums"><Counter value={k.v} decimals={k.d} />{k.suffix ?? ""}</p>
            <p className="mt-1 text-[13px] font-semibold text-ink-soft leading-snug">{k.label}</p>
          </motion.div>
        ))}
      </div>

      {err && <p className="glass rounded-3xl p-5 text-ink-soft text-center">Деректер әлі жиналуда</p>}
      {!err && data && total === 0 && <p className="glass rounded-3xl p-6 text-center text-lg font-bold text-ink-soft">Деректер әлі жиналуда</p>}

      {data && total > 0 && (
        <div className="grid gap-5 lg:grid-cols-2">
          <Card title="1. Қатысушылар құрамы">
            <div className="h-64">
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={roleData} dataKey="value" nameKey="name" innerRadius="52%" outerRadius="82%" paddingAngle={3} isAnimationActive>
                    {roleData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                  </Pie>
                  <Tooltip formatter={(v) => [`${v} (${pct(Number(v))}%)`, ""]} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <ul className="grid grid-cols-2 gap-2 text-sm">
              {roleData.map((r, i) => (
                <li key={r.name} className="flex items-center gap-2"><span className="w-3 h-3 rounded-full" style={{ background: COLORS[i] }} />{r.name}: <b>{r.value}</b> ({pct(r.value)}%)</li>
              ))}
            </ul>
          </Card>
          <Card title="2. Іс-шаралардың бағалануы">
            <div className="h-72">
              <ResponsiveContainer>
                <BarChart data={ratingData} margin={{ top: 20, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#dbe6f5" />
                  <XAxis dataKey="name" tick={{ fontSize: 13 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="n" name="Пікір" radius={[8, 8, 0, 0]}>
                    {ratingData.map((_, i) => <Cell key={i} fill={i >= 3 ? "#c99a2e" : "#2b7bff"} />)}
                    <LabelList dataKey="n" position="top" fontSize={12} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
          <Card title="3. Апталықтың тиімділігі" note="Қатысушылар бірнеше жауап таңдай алатындықтан, пайыздардың қосындысы 100%-дан асуы мүмкін.">
            <div className="h-80">
              <ResponsiveContainer>
                <BarChart data={benefitData} layout="vertical" margin={{ top: 0, right: 40, left: 10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#dbe6f5" horizontal={false} />
                  <XAxis type="number" domain={[0, 100]} unit="%" tick={{ fontSize: 11 }} />
                  <YAxis type="category" dataKey="name" width={130} tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(v, _n, p) => [`${v}% (${(p as { payload: { n: number } }).payload.n})`, ""]} />
                  <Bar dataKey="pct" fill="#1f5fd6" radius={[0, 8, 8, 0]}><LabelList dataKey="pct" position="right" formatter={(v) => `${v}%`} fontSize={12} /></Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
          <Card title="4. Пікірлер динамикасы">
            <div className="h-72">
              <ResponsiveContainer>
                <LineChart data={dayData} margin={{ top: 20, right: 16, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#dbe6f5" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="n" name="Пікір" stroke="#c99a2e" strokeWidth={3} dot={{ r: 5, fill: "#1f5fd6" }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
          <div className="lg:col-span-2">
            <Card title="5. Іс-шаралар бойынша белсенділік">
              <div style={{ height: eventData.length * 34 + 30 }}>
                <ResponsiveContainer>
                  <BarChart data={eventData} layout="vertical" margin={{ top: 0, right: 36, left: 10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#dbe6f5" horizontal={false} />
                    <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                    <YAxis type="category" dataKey="name" width={190} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="n" name="Пікір" fill="#2b7bff" radius={[0, 8, 8, 0]}><LabelList dataKey="n" position="right" fontSize={12} /></Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
