// Main settings of the subject week. Edit here — the whole site updates.
export const WEEK = {
  school: "Ш. Уәлиханов атындағы орта мектебі",
  title: "Математика және информатика пәндері апталығы",
  theme: "«Біліммен басталған жаңалық – жасанды интеллектке ұласқан болашақ»",
  dates: "30.11–04.12.2026",
  goal:
    "Математика және информатика сабақтарында және сабақтан тыс іс-шараларда оқытудың заманауи тәсілдерін қолдана отырып оқушылардың білім алуға деген қызығушылығын арттыру, ой-өрісі мен таным белсенділіктерін жан-жақты жетілдіру.",
  timezone: "Asia/Almaty",
  // Countdown target: the solemn opening
  opensAt: "2026-11-30T07:30:00+05:00",
  // After this moment the status becomes «Апталық аяқталды»
  endsAt: "2026-12-04T23:59:59+05:00",
  // Put the video URL here when it is ready (e.g. "/video/opening.mp4" or a YouTube embed URL).
  // While it is null, the video section is not shown at all.
  videoUrl: "/video/invitation.mp4" as string | null,
  teamPhoto: "/images/hero/team.webp",
  teamPhotoSmall: "/images/hero/team-sm.webp",
  unionName: "Математика және информатика пәндер бірлестігі",
};

export type DayKey = "2026-11-30" | "2026-12-01" | "2026-12-02" | "2026-12-03" | "2026-12-04";

export const DAYS: { key: DayKey; label: string; short: string; weekday: string }[] = [
  { key: "2026-11-30", label: "30 қараша", short: "30.11", weekday: "Дүйсенбі" },
  { key: "2026-12-01", label: "1 желтоқсан", short: "01.12", weekday: "Сейсенбі" },
  { key: "2026-12-02", label: "2 желтоқсан", short: "02.12", weekday: "Сәрсенбі" },
  { key: "2026-12-03", label: "3 желтоқсан", short: "03.12", weekday: "Бейсенбі" },
  { key: "2026-12-04", label: "4 желтоқсан", short: "04.12", weekday: "Жұма" },
];

// Approved schedule of «Қызықты үзілістер» (corridor)
export const BREAK_SLOTS = {
  first: [
    { time: "10:25–10:35", floor: "3-қабат" },
    { time: "11:20–11:30", floor: "2-қабат" },
  ],
  second: [
    { time: "16:25–16:35", floor: "3-қабат" },
    { time: "17:20–17:30", floor: "2-қабат" },
  ],
};
