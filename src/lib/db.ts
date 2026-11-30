import "server-only";
import { neon } from "@neondatabase/serverless";

type Row = Record<string, unknown>;
type Runner = (text: string, params: unknown[]) => Promise<Row[]>;
let runner: Runner | null = null;

export function dbReady() {
  return Boolean(process.env.DATABASE_URL);
}

async function getRunner(): Promise<Runner> {
  if (runner) return runner;
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  if (url.startsWith("pglite:")) {
    // Local testing without Neon: DATABASE_URL=pglite:memory (in-memory Postgres, creates the table itself).
    const { PGlite } = await import("@electric-sql/pglite");
    const { readFile } = await import("node:fs/promises");
    const db = new PGlite();
    await db.exec(await readFile(process.cwd() + "/db/schema.sql", "utf8"));
    runner = async (text, params) => (await db.query<Row>(text, params)).rows;
  } else {
    const sql = neon(url);
    runner = async (text, params) => (await sql.query(text, params)) as unknown as Row[];
  }
  return runner;
}

/** Parameterized query against Neon (HTTP driver, works on Vercel serverless). */
export async function query<T = Row>(text: string, params: unknown[] = []): Promise<T[]> {
  const run = await getRunner();
  return (await run(text, params)) as unknown as T[];
}
