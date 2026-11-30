import Link from "next/link";
export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="text-6xl font-extrabold text-gradient">404</p>
      <p className="mt-3 text-lg font-semibold text-ink">Бет табылмады</p>
      <Link href="/" className="btn btn-primary mt-6">Басты бетке</Link>
    </div>
  );
}
