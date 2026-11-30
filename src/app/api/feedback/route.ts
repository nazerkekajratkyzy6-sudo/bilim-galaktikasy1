import { NextResponse } from "next/server";
import { query, dbReady } from "@/lib/db";
import { validateFeedback } from "@/lib/validate";
import { clientHash, memoryLimited } from "@/lib/antispam";
import { INSERT_SQL, LAST_BY_CLIENT_SQL, RECENT_BY_CLIENT_SQL } from "@/lib/stats-sql";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!dbReady()) return NextResponse.json({ ok: false, error: "Дерекқор әлі қосылмаған" }, { status: 503 });

  let body: unknown;
  try {
    const text = await req.text();
    if (text.length > 8000) return NextResponse.json({ ok: false, error: "Деректер тым үлкен" }, { status: 413 });
    body = JSON.parse(text);
  } catch {
    return NextResponse.json({ ok: false, error: "Деректер дұрыс емес" }, { status: 400 });
  }

  const b = body as Record<string, unknown>;
  // honeypot: real people never fill this hidden field
  if (typeof b.website === "string" && b.website.trim() !== "") {
    return NextResponse.json({ ok: false, error: "Қабылданбады" }, { status: 400 });
  }
  // too fast = bot (form opened less than 3 seconds ago)
  const started = Number(b.startedAt);
  if (Number.isFinite(started) && Date.now() - started < 3000) {
    return NextResponse.json({ ok: false, error: "Тым жылдам. Қайта көріңіз." }, { status: 429 });
  }

  const v = validateFeedback(body);
  if (!v.ok) return NextResponse.json({ ok: false, error: v.error }, { status: 422 });

  const hash = clientHash(req);
  if (memoryLimited(hash)) {
    return NextResponse.json({ ok: false, error: "Пікір жаңа ғана жіберілді. Біраз күтіңіз." }, { status: 429 });
  }

  try {
    const [last] = await query<{ n: number }>(LAST_BY_CLIENT_SQL, [hash]);
    const [hour] = await query<{ n: number }>(RECENT_BY_CLIENT_SQL, [hash]);
    if ((last?.n ?? 0) > 0 || (hour?.n ?? 0) >= 8) {
      return NextResponse.json({ ok: false, error: "Пікір жаңа ғана жіберілді. Біраз күтіңіз." }, { status: 429 });
    }
    const d = v.data;
    const [row] = await query<{ id: string }>(INSERT_SQL, [
      d.eventId, d.role, d.name, d.rating, d.benefits, d.memorable, d.suggestion, hash,
    ]);
    const [{ total }] = await query<{ total: number }>(`SELECT count(*)::int AS total FROM feedback`);
    return NextResponse.json({ ok: true, star: { id: row.id, b: d.benefits }, total });
  } catch (e) {
    console.error("feedback insert failed", e);
    return NextResponse.json({ ok: false, error: "Сақтау мүмкін болмады. Қайта көріңіз." }, { status: 500 });
  }
}
