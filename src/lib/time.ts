import { DAYS, WEEK, type DayKey } from "@/data/week";

/** today's date in Asia/Almaty as YYYY-MM-DD */
export function almatyToday(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: WEEK.timezone, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

export function currentWeekDay(now = new Date()): DayKey | null {
  const t = almatyToday(now);
  return (DAYS.find((d) => d.key === t)?.key ?? null) as DayKey | null;
}

export type WeekPhase = "before" | "during" | "after";
export function weekPhase(now = new Date()): WeekPhase {
  if (now < new Date(WEEK.opensAt)) return "before";
  if (now > new Date(WEEK.endsAt)) return "after";
  return "during";
}
