import { NextResponse } from "next/server";
import { query, dbReady } from "@/lib/db";
import { GALAXY_BENEFIT_SQL, GALAXY_COUNT_SQL, GALAXY_SQL } from "@/lib/stats-sql";

export const dynamic = "force-dynamic";

// Anonymous data only: star id + chosen benefit keys. No names, no texts.
export async function GET() {
  if (!dbReady()) return NextResponse.json({ ok: false, total: 0, stars: [], benefits: {} }, { status: 503 });
  try {
    const [stars, [{ total }], ben] = await Promise.all([
      query<{ id: string; b: string[] }>(GALAXY_SQL),
      query<{ total: number }>(GALAXY_COUNT_SQL),
      query<{ key: string; n: number }>(GALAXY_BENEFIT_SQL),
    ]);
    const benefits: Record<string, number> = {};
    for (const r of ben) benefits[r.key] = r.n;
    return NextResponse.json(
      { ok: true, total, stars: stars.reverse(), benefits },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (e) {
    console.error("galaxy failed", e);
    return NextResponse.json({ ok: false, total: 0, stars: [], benefits: {} }, { status: 500 });
  }
}
