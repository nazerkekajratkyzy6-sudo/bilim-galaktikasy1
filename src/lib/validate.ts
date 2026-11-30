import { EVENT_IDS } from "@/data/events";
import { BENEFIT_KEYS, LIMITS, ROLE_KEYS, type BenefitKey, type RoleKey } from "@/data/feedback";

export type FeedbackInput = {
  eventId: string | null;
  role: RoleKey;
  name: string | null;
  rating: number;
  benefits: BenefitKey[];
  memorable: string | null;
  suggestion: string | null;
};

const clean = (v: unknown, max: number) => {
  if (typeof v !== "string") return null;
  // strip control characters, collapse spaces
  const s = v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();
  if (!s) return null;
  return s.slice(0, max);
};

export function validateFeedback(body: unknown): { ok: true; data: FeedbackInput } | { ok: false; error: string } {
  if (!body || typeof body !== "object") return { ok: false, error: "Деректер дұрыс емес" };
  const b = body as Record<string, unknown>;

  const role = b.role;
  if (typeof role !== "string" || !ROLE_KEYS.includes(role as RoleKey)) return { ok: false, error: "Қатысушы санатын таңдаңыз" };

  const ev = b.eventId;
  let eventId: string | null = null;
  if (ev === "general") eventId = null;
  else if (typeof ev === "string" && EVENT_IDS.includes(ev)) eventId = ev;
  else return { ok: false, error: "Іс-шараны таңдаңыз" };

  const rating = Number(b.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return { ok: false, error: "Бағаны таңдаңыз (1–5)" };

  const raw = Array.isArray(b.benefits) ? b.benefits : [];
  if (raw.length > BENEFIT_KEYS.length) return { ok: false, error: "Тым көп жауап" };
  const benefits: BenefitKey[] = [];
  for (const x of raw) {
    if (typeof x !== "string" || !BENEFIT_KEYS.includes(x as BenefitKey)) return { ok: false, error: "Жауап дұрыс емес" };
    if (!benefits.includes(x as BenefitKey)) benefits.push(x as BenefitKey);
  }

  for (const [k, max] of [["name", LIMITS.name], ["memorable", LIMITS.text], ["suggestion", LIMITS.text]] as const) {
    if (typeof b[k] === "string" && (b[k] as string).length > max) return { ok: false, error: "Мәтін тым ұзын" };
  }

  return {
    ok: true,
    data: {
      eventId,
      role: role as RoleKey,
      name: clean(b.name, LIMITS.name),
      rating,
      benefits,
      memorable: clean(b.memorable, LIMITS.text),
      suggestion: clean(b.suggestion, LIMITS.text),
    },
  };
}
