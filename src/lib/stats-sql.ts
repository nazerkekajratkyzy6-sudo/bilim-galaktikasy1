// Pure SQL builders (no imports) — used by the API and by scripts/test-sql.ts.
// Every value goes through $n parameters.

export type StatsFilter = { eventIds?: string[] | null; general?: boolean; role?: string | null };

export function whereClause(f: StatsFilter) {
  const parts: string[] = [];
  const params: unknown[] = [];
  if (f.eventIds && f.eventIds.length) {
    params.push(f.eventIds);
    parts.push(`event_id = ANY($${params.length}::text[])`);
  } else if (f.general) {
    parts.push(`event_id IS NULL`);
  }
  if (f.role) {
    params.push(f.role);
    parts.push(`participant_role = $${params.length}`);
  }
  return { where: parts.length ? `WHERE ${parts.join(" AND ")}` : "", params };
}

export function statsQueries(f: StatsFilter) {
  const { where, params } = whereClause(f);
  return {
    totals: { text: `SELECT count(*)::int AS total, coalesce(round(avg(rating)::numeric, 2), 0)::float AS avg FROM feedback ${where}`, params },
    roles: { text: `SELECT participant_role AS key, count(*)::int AS n FROM feedback ${where} GROUP BY 1`, params },
    ratings: { text: `SELECT rating AS key, count(*)::int AS n FROM feedback ${where} GROUP BY 1`, params },
    benefits: { text: `SELECT b AS key, count(*)::int AS n FROM feedback, unnest(benefits) AS b ${where} GROUP BY 1`, params },
    byDay: {
      text: `SELECT to_char((created_at AT TIME ZONE 'Asia/Almaty')::date, 'YYYY-MM-DD') AS key, count(*)::int AS n FROM feedback ${where} GROUP BY 1 ORDER BY 1`,
      params,
    },
    byEvent: { text: `SELECT coalesce(event_id, 'general') AS key, count(*)::int AS n FROM feedback ${where} GROUP BY 1`, params },
  };
}

export const GALAXY_SQL = `SELECT id::text AS id, benefits AS b FROM feedback ORDER BY feedback.id DESC LIMIT 3000`;
export const GALAXY_COUNT_SQL = `SELECT count(*)::int AS total FROM feedback`;
export const GALAXY_BENEFIT_SQL = `SELECT b AS key, count(*)::int AS n FROM feedback, unnest(benefits) AS b GROUP BY 1`;

export const INSERT_SQL = `INSERT INTO feedback (event_id, participant_role, participant_name, rating, benefits, memorable_moment, suggestion, client_hash)
VALUES ($1, $2, $3, $4, $5::text[], $6, $7, $8) RETURNING id::text AS id`;

export const RECENT_BY_CLIENT_SQL = `SELECT count(*)::int AS n FROM feedback WHERE client_hash = $1 AND created_at > now() - interval '1 hour'`;
export const LAST_BY_CLIENT_SQL = `SELECT count(*)::int AS n FROM feedback WHERE client_hash = $1 AND created_at > now() - interval '20 seconds'`;
