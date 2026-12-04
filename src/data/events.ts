import type { DayKey } from "./week";
import type { TeacherId } from "./teachers";

export type EventFormat = "opening" | "open-lesson" | "contest" | "break" | "master-class";

export const FORMAT_LABEL: Record<EventFormat, string> = {
  opening: "Салтанатты ашылу",
  "open-lesson": "Ашық сабақ",
  contest: "Сайыс",
  break: "Қызықты үзіліс",
  "master-class": "Шебер сабақ",
};

export type WeekEvent = {
  id: string;
  n: number;
  title: string;
  format: EventFormat;
  day: DayKey;
  time: string; // start time HH:MM (Asia/Almaty)
  place: string;
  audience?: string; // class or participants
  teachers: TeacherId[];
  teachersNote?: string;
  shifts?: { label: string; teacher: TeacherId; slots: "first" | "second" }[];
  cover: string; // /images/events/<id>.webp  (small version: <id>-sm.webp)
  gallery?: string[]; // photos of the event — will be filled later
};

const cover = (id: string) => `/images/events/${id}.webp`;

// Approved plan of the week (сверено с утверждённым планом)
export const EVENTS: WeekEvent[] = [
  {
    id: "opening", n: 1, title: "Апталықтың салтанатты ашылуы", format: "opening", day: "2026-11-30", time: "07:30",
    place: "Мектеп фойесі", teachers: ["maksutova", "nagumanova", "kaiyrbekova", "toleukhanova", "kairatkyzy", "gazizova", "iklasov"],
    teachersNote: "Математика және информатика пәндері бірлестігінің мұғалімдері", cover: cover("opening"),
    gallery: Array.from({ length: 11 }, (_, i) => `/images/gallery/opening/${String(i + 1).padStart(2, "0")}.webp`),
  },
  {
    id: "uzilis-3011", n: 2, title: "Қызықты үзілістер", format: "break", day: "2026-11-30", time: "10:25",
    place: "Дәліз", teachers: ["maksutova", "toleukhanova"],
    shifts: [
      { label: "І ауысым", teacher: "maksutova", slots: "first" },
      { label: "ІІ ауысым", teacher: "toleukhanova", slots: "second" },
    ],
    cover: cover("uzilis-3011"),
  },
  {
    id: "progression", n: 3, title: "Арифметикалық және геометриялық прогрессия", format: "open-lesson", day: "2026-12-01", time: "12:20",
    place: "№22 кабинет", audience: "9 «А» сыныбы", teachers: ["kairatkyzy"], cover: cover("progression"),
    gallery: Array.from({ length: 9 }, (_, i) => `/images/gallery/progression/${String(i + 1).padStart(2, "0")}.webp`),
  },
  {
    id: "mixed-numbers", n: 4, title: "Умножение смешанных чисел", format: "open-lesson", day: "2026-12-01", time: "14:50",
    place: "№21 кабинет", audience: "5 «Б» сыныбы", teachers: ["nagumanova"], cover: cover("mixed-numbers"),
    gallery: Array.from({ length: 8 }, (_, i) => `/images/gallery/mixed-numbers/${String(i + 1).padStart(2, "0")}.webp`),
  },
  {
    id: "uzilis-0112", n: 5, title: "Қызықты үзілістер", format: "break", day: "2026-12-01", time: "10:25",
    place: "Дәліз", teachers: ["kaiyrbekova", "gazizova"],
    shifts: [
      { label: "І ауысым", teacher: "kaiyrbekova", slots: "first" },
      { label: "ІІ ауысым", teacher: "gazizova", slots: "second" },
    ],
    cover: cover("uzilis-0112"),
    gallery: Array.from({ length: 7 }, (_, i) => `/images/gallery/uzilis-0112/${String(i + 1).padStart(2, "0")}.webp`),
  },
  {
    id: "number-systems", n: 6, title: "Бір санау жүйесінен екінші санау жүйесіне аудару", format: "open-lesson", day: "2026-12-02", time: "08:50",
    place: "№19 кабинет", audience: "8 «А» сыныбы", teachers: ["iklasov"], cover: cover("number-systems"),
    gallery: Array.from({ length: 8 }, (_, i) => `/images/gallery/number-systems/${String(i + 1).padStart(2, "0")}.webp`),
  },
  {
    id: "izdenis", n: 7, title: "Ізденіс пен интеллект – жетістік кілті", format: "contest", day: "2026-12-02", time: "10:00",
    place: "Акт залы", audience: "5–7-сыныптар", teachers: ["toleukhanova", "kaiyrbekova"], cover: cover("izdenis"),
  },
  {
    id: "zerdeli-otbasy", n: 8, title: "Зерделі отбасы", format: "contest", day: "2026-12-02", time: "14:00",
    place: "№25 кабинет", audience: "11-сыныптар", teachers: ["gazizova", "maksutova"], cover: cover("zerdeli-otbasy"),
  },
  {
    id: "uzilis-0212", n: 9, title: "Қызықты үзілістер", format: "break", day: "2026-12-02", time: "10:25",
    place: "Дәліз", teachers: ["maksutova", "toleukhanova"],
    shifts: [
      { label: "І ауысым", teacher: "maksutova", slots: "first" },
      { label: "ІІ ауысым", teacher: "toleukhanova", slots: "second" },
    ],
    cover: cover("uzilis-0212"),
    gallery: Array.from({ length: 1 }, (_, i) => `/images/gallery/uzilis-0212/${String(i + 1).padStart(2, "0")}.webp`),
  },
  {
    id: "fractions", n: 10, title: "Жай бөлшектерді, аралас сандарды көбейту", format: "open-lesson", day: "2026-12-03", time: "08:00",
    place: "№17 кабинет", audience: "5 «А» сыныбы", teachers: ["gazizova"], cover: cover("fractions"),
    gallery: Array.from({ length: 30 }, (_, i) => `/images/gallery/fractions/${String(i + 1).padStart(2, "0")}.webp`),
  },
  {
    id: "uzilis-0312", n: 11, title: "Қызықты үзілістер", format: "break", day: "2026-12-03", time: "10:25",
    place: "Дәліз", teachers: ["kaiyrbekova", "gazizova"],
    shifts: [
      { label: "І ауысым", teacher: "kaiyrbekova", slots: "first" },
      { label: "ІІ ауысым", teacher: "gazizova", slots: "second" },
    ],
    cover: cover("uzilis-0312"),
    gallery: Array.from({ length: 5 }, (_, i) => `/images/gallery/uzilis-0312/${String(i + 1).padStart(2, "0")}.webp`),
  },
  {
    id: "variables", n: 12, title: "Айнымалы. Айнымалысы бар өрнек", format: "open-lesson", day: "2026-12-04", time: "14:00",
    place: "№17 кабинет", audience: "6 «А» сыныбы", teachers: ["toleukhanova"], cover: cover("variables"),
    gallery: Array.from({ length: 15 }, (_, i) => `/images/gallery/variables/${String(i + 1).padStart(2, "0")}.webp`),
  },
  {
    id: "reciprocal", n: 13, title: "Өзара кері сандар", format: "open-lesson", day: "2026-12-04", time: "14:50",
    place: "№17 кабинет", audience: "5 «Ә» сыныбы", teachers: ["kaiyrbekova"], cover: cover("reciprocal"),
    gallery: Array.from({ length: 18 }, (_, i) => `/images/gallery/reciprocal/${String(i + 1).padStart(2, "0")}.webp`),
  },
  {
    id: "ai-capabilities", n: 14, title: "Жасанды интеллект мүмкіндіктері", format: "master-class", day: "2026-12-04", time: "18:20",
    place: "№22 кабинет", audience: "Педагогтер", teachers: ["kairatkyzy"], cover: cover("ai-capabilities"),
  },
];

export const EVENT_IDS = EVENTS.map((e) => e.id);
export const eventById = (id: string) => EVENTS.find((e) => e.id === id);
export const smallCover = (e: WeekEvent) => e.cover.replace(/\.webp$/, "-sm.webp");

export function eventsOfDay(day: DayKey) {
  return EVENTS.filter((e) => e.day === day).sort((a, b) => a.n - b.n);
}

export function eventsOfTeacher(id: TeacherId) {
  return EVENTS.filter((e) => e.teachers.includes(id));
}

/** start moment of an event as a Date (Asia/Almaty = UTC+5, no DST) */
export function eventStart(e: WeekEvent) {
  return new Date(`${e.day}T${e.time}:00+05:00`);
}

export function dateLabel(day: DayKey) {
  const [y, m, d] = day.split("-");
  return `${d}.${m}.${y}`;
}
