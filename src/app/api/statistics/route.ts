import { NextResponse } from "next/server";
import { query, dbReady } from "@/lib/db";
import { statsQueries } from "@/lib/stats-sql";
import { EVENTS, EVENT_IDS } from "@/data/events";
import { DAYS } from "@/data/week";
import { ROLE_KEYS, type RoleKey } from "@/data/feedback";

export const dynamic = "force-dynamic";

type KV = { key: string | number; n: number };
const toMap = (rows: KV[]) => Object.fromEntries(rows.map((r) => [String(r.key), r.n]));

// Depersonalized statistics. Filters: ?day=2026-12-01 | ?event=<id>|general | ?role=student
export async function GET(req: Request) {
  if (!dbReady()) return NextResponse.json({ ok: false, error: "db" }, { status: 503 });
  const u = new URL(req.url);
  const day = u.searchParams.get("day");
  const event = u.searchParams.get("event");
  const role = u.searchParams.get("role");

  let eventIds: string[] | null = null;
  let general = false;
  if (day) {
    if (!DAYS.some((d) => d.key === day)) return NextResponse.json({ ok: false, error: "day" }, { status: 400 });
    eventIds = EVENTS.filter((e) => e.day === day).map((e) => e.id);
  }
  if (event) {
    if (event === "general") general = true;
    else if (EVENT_IDS.includes(event)) eventIds = [event];
    else return NextResponse.json({ ok: false, error: "event" }, { status: 400 });
  }
  if (role && !ROLE_KEYS.includes(role as RoleKey)) return NextResponse.json({ ok: false, error: "role" }, { status: 400 });

  try {
    const q = statsQueries({ eventIds, general, role });
    const [totals, roles, ratings, benefits, byDay, byEvent] = await Promise.all([
      query<{ total: number; avg: number }>(q.totals.text, q.totals.params),
      query<KV>(q.roles.text, q.roles.params),
      query<KV>(q.ratings.text, q.ratings.params),
      query<KV>(q.benefits.text, q.benefits.params),
      query<KV>(q.byDay.text, q.byDay.params),
      query<KV>(q.byEvent.text, q.byEvent.params),
    ]);
    return NextResponse.json(
      {
        ok: true,
        total: totals[0]?.total ?? 0,
        avg: Number(totals[0]?.avg ?? 0),
        roles: toMap(roles),
        ratings: toMap(ratings),
        benefits: toMap(benefits),
        byDay: byDay.map((r) => ({ day: String(r.key), n: r.n })),
        byEvent: toMap(byEvent),
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (e) {
    console.error("statistics failed", e);
    return NextResponse.json({ ok: false, error: "server" }, { status: 500 });
  }
}
