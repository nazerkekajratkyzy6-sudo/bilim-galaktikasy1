import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import SiteHeader from "@/components/SiteHeader";
import MathBackground from "@/components/MathBackground";
import { WEEK } from "@/data/week";

const montserrat = localFont({
  src: "../fonts/Montserrat-var.woff2",
  variable: "--font-montserrat",
  weight: "300 900",
  display: "swap",
});

const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: `${WEEK.title} · Білім галактикасы`, template: `%s · Білім галактикасы` },
  description: `${WEEK.school}. ${WEEK.theme}. ${WEEK.dates}`,
  openGraph: {
    title: WEEK.title,
    description: `${WEEK.theme} · ${WEEK.dates}`,
    images: [{ url: "/og.jpg", width: 1200, height: 675 }],
    locale: "kk_KZ",
    type: "website",
  },
};

export const viewport: Viewport = { themeColor: "#eef6ff", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="kk" className={montserrat.variable}>
      <body className="font-sans antialiased min-h-dvh flex flex-col">
        <MathBackground />
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <footer className="mt-16 border-t border-silver/60 bg-white/60">
          <div className="mx-auto max-w-6xl px-4 py-8 text-sm text-ink-soft flex flex-col sm:flex-row gap-2 justify-between">
            <p className="font-semibold text-ink">{WEEK.school}</p>
            <p>{WEEK.unionName} · {WEEK.dates}</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
