// Light decorative layer: floating math symbols + geometry. Pure CSS animation, no JS.
const SYMBOLS = [
  { s: "π", x: "6%", y: "18%", size: 46, d: 0 },
  { s: "Σ", x: "88%", y: "14%", size: 40, d: 1.2 },
  { s: "∞", x: "78%", y: "62%", size: 44, d: 2.1 },
  { s: "√x", x: "12%", y: "70%", size: 30, d: 0.6 },
  { s: "a²+b²=c²", x: "60%", y: "88%", size: 20, d: 1.8 },
  { s: "Δ", x: "40%", y: "8%", size: 30, d: 2.6 },
  { s: "f(x)", x: "92%", y: "86%", size: 22, d: 0.3 },
  { s: "x ∈ ℝ", x: "3%", y: "45%", size: 18, d: 1.4 },
];

export default function MathBackground() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <svg className="absolute -right-40 -top-40 w-[560px] h-[560px] opacity-[0.18] spin-slow" viewBox="0 0 200 200">
        <circle cx="100" cy="100" r="96" fill="none" stroke="#1f5fd6" strokeWidth="0.6" strokeDasharray="2 4" />
        <circle cx="100" cy="100" r="70" fill="none" stroke="#c99a2e" strokeWidth="0.6" />
        <polygon points="100,20 169,140 31,140" fill="none" stroke="#1f5fd6" strokeWidth="0.6" />
        <polygon points="100,180 31,60 169,60" fill="none" stroke="#c99a2e" strokeWidth="0.5" />
      </svg>
      <svg className="absolute -left-32 bottom-[-120px] w-[420px] h-[420px] opacity-[0.14]" viewBox="0 0 200 200">
        <path d="M10 150 Q 60 20 100 100 T 190 50" fill="none" stroke="#1f5fd6" strokeWidth="1" />
        <path d="M10 100 H190 M100 10 V190" stroke="#9bb5d8" strokeWidth="0.6" />
        <rect x="55" y="55" width="90" height="90" fill="none" stroke="#c99a2e" strokeWidth="0.6" transform="rotate(15 100 100)" />
      </svg>
      {SYMBOLS.map((m, i) => (
        <span key={i} className="floaty absolute font-semibold select-none"
          style={{ left: m.x, top: m.y, fontSize: m.size, animationDelay: `${m.d}s`, color: i % 3 === 0 ? "rgba(201,154,46,.28)" : "rgba(31,95,214,.16)" }}>
          {m.s}
        </span>
      ))}
    </div>
  );
}
