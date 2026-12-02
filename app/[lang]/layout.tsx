import type { Metadata } from "next";
import { Geist, Noto_Sans_Arabic } from "next/font/google";
import Navigation from "@/components/workspace/Navigation";
import "@/app/globals.css";
import "@/app/workspace.css";
import { getCopy, isLocale } from "@/lib/workspace";
import { notFound } from "next/navigation";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const arabic = Noto_Sans_Arabic({
  variable: "--font-arabic",
  subsets: ["arabic"],
});

export const metadata: Metadata = {
  title: { default: "Aurum Tracker", template: "%s · Aurum Tracker" },
  description: "Egyptian gold market prices, analytics, and calculators.",
};

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;

  if (!isLocale(lang)) notFound();
  const copy = await getCopy(lang);

  return (
    <html
      lang={lang}
      dir={lang === "ar" ? "rtl" : "ltr"}
      className={`${geistSans.variable} ${arabic.variable} antialiased dark`}
    >
      <body className="aurum-body">
        <a className="aurum-skip" href="#main-content">{copy.skip}</a>
        <Navigation lang={lang} copy={copy} />
        <main id="main-content" className="flex-1">{children}</main>
        <footer className="aurum-footer"><span>AURUM TRACKER</span><p>{copy.tagline}</p></footer>
      </body>
    </html>
  );
}
