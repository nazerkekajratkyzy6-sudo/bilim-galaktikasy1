// Shared by the form, the server validation, the galaxy and the statistics.
export const ROLES = [
  { key: "student", label: "Оқушы", plural: "Оқушылар" },
  { key: "teacher", label: "Мұғалім", plural: "Мұғалімдер" },
  { key: "parent", label: "Ата-ана", plural: "Ата-аналар" },
  { key: "guest", label: "Қонақ", plural: "Қонақтар" },
] as const;
export type RoleKey = (typeof ROLES)[number]["key"];
export const ROLE_KEYS = ROLES.map((r) => r.key) as RoleKey[];

export const RATING_LABELS = ["", "Қанағаттанарлықсыз", "Жетілдіру қажет", "Қанағаттанарлық", "Жақсы", "Өте жақсы"];

export type ConstellationKey = "bilim" | "logika" | "qyzygushylyq" | "shygarmashylyq" | "ai";

export const BENEFITS = [
  { key: "knowledge", label: "Жаңа білім алдым", short: "Жаңа білім", icon: "book", constellation: "bilim" },
  { key: "interest", label: "Математикаға қызығушылығым артты", short: "Математикаға қызығушылық", icon: "spark", constellation: "qyzygushylyq" },
  { key: "logic", label: "Логикалық ойлау дағдыларымды дамыттым", short: "Логикалық ойлау", icon: "puzzle", constellation: "logika" },
  { key: "creativity", label: "Шығармашылық қабілетімді дамыттым", short: "Шығармашылық", icon: "palette", constellation: "shygarmashylyq" },
  { key: "ai", label: "Жасанды интеллект мүмкіндіктерімен таныстым", short: "Жасанды интеллект", icon: "chip", constellation: "ai" },
  { key: "ideas", label: "Жаңа идеялар мен тәжірибе жинақтадым", short: "Жаңа тәжірибе", icon: "bulb", constellation: null },
  { key: "teamwork", label: "Топпен жұмыс жасау дағдыларымды жетілдірдім", short: "Топтық жұмыс", icon: "team", constellation: null },
  { key: "other", label: "Басқа", short: "Басқа", icon: "dots", constellation: null },
] as const;
export type BenefitKey = (typeof BENEFITS)[number]["key"];
export const BENEFIT_KEYS = BENEFITS.map((b) => b.key) as BenefitKey[];

export const CONSTELLATIONS: { key: ConstellationKey; name: string; benefit: BenefitKey }[] = [
  { key: "bilim", name: "Білім", benefit: "knowledge" },
  { key: "logika", name: "Логика", benefit: "logic" },
  { key: "qyzygushylyq", name: "Қызығушылық", benefit: "interest" },
  { key: "shygarmashylyq", name: "Шығармашылық", benefit: "creativity" },
  { key: "ai", name: "Жасанды интеллект", benefit: "ai" },
];

export const LIMITS = { name: 80, text: 1000 };
