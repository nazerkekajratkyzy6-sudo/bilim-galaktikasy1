// Local check of schema + all SQL used by the API, on an in-memory Postgres (PGlite).
// Run: npm run db:test
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { statsQueries, GALAXY_SQL, GALAXY_COUNT_SQL, GALAXY_BENEFIT_SQL, INSERT_SQL, LAST_BY_CLIENT_SQL } from "../src/lib/stats-sql.ts";

const db = new PGlite();
await db.exec(readFileSync(new URL("../db/schema.sql", import.meta.url), "utf8"));
const ins = (p: unknown[]) => db.query(INSERT_SQL, p);
await ins(["progression", "student", null, 5, ["knowledge", "logic"], "Ойын", null, "a".repeat(64)]);
await ins([null, "teacher", "Тест", 4, ["ai"], null, "Көбірек", "b".repeat(64)]);
await ins(["izdenis", "parent", null, 3, [], null, null, "c".repeat(64)]);
let bad = 0;
for (const p of [
  ["x", "student", null, 6, [], null, null, null],
  ["x", "robot", null, 5, [], null, null, null],
  ["x", "student", null, 5, ["hack"], null, null, null],
  ["DROP TABLE", "student", null, 5, [], null, null, null],
]) { try { await ins(p); } catch { bad++; } }
console.log("rejected invalid rows:", bad, "/ 4");
const all = statsQueries({});
for (const [k, q] of Object.entries(all)) console.log(k, JSON.stringify((await db.query(q.text, q.params)).rows));
const f = statsQueries({ eventIds: ["progression", "mixed-numbers"], role: "student" });
console.log("filtered totals", JSON.stringify((await db.query(f.totals.text, f.totals.params)).rows));
const g = statsQueries({ general: true });
console.log("general", JSON.stringify((await db.query(g.totals.text, g.totals.params)).rows));
console.log("galaxy", JSON.stringify((await db.query(GALAXY_SQL)).rows), JSON.stringify((await db.query(GALAXY_COUNT_SQL)).rows), JSON.stringify((await db.query(GALAXY_BENEFIT_SQL)).rows));
console.log("rate", JSON.stringify((await db.query(LAST_BY_CLIENT_SQL, ["a".repeat(64)])).rows));
