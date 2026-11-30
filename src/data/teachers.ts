export type TeacherId =
  | "maksutova"
  | "nagumanova"
  | "kaiyrbekova"
  | "toleukhanova"
  | "kairatkyzy"
  | "gazizova"
  | "iklasov";

export type Teacher = {
  id: TeacherId;
  name: string;
  role?: string;
  photo: string; // replace the file in /public/images/teachers to change the photo
};

// Seven named cards. The full team (8 teachers) appears on the common photo only.
export const TEACHERS: Teacher[] = [
  { id: "maksutova", name: "Мақсутова Аяужан", role: "Пән бірлестігінің жетекшісі", photo: "/images/teachers/maksutova.webp" },
  { id: "nagumanova", name: "Нагуманова Жанар Зарылханқызы", photo: "/images/teachers/nagumanova.webp" },
  { id: "kaiyrbekova", name: "Қайырбекова Жанель", photo: "/images/teachers/kaiyrbekova.webp" },
  { id: "toleukhanova", name: "Төлеуханова Әселім", photo: "/images/teachers/toleukhanova.webp" },
  { id: "kairatkyzy", name: "Қайратқызы Назерке", photo: "/images/teachers/kairatkyzy.webp" },
  { id: "gazizova", name: "Ғазизова Назерке", photo: "/images/teachers/gazizova.webp" },
  { id: "iklasov", name: "Икласов Ержан", photo: "/images/teachers/iklasov.webp" },
];

export const teacherById = (id: TeacherId) => TEACHERS.find((t) => t.id === id)!;
