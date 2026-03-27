import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import "@/app/globals.css";
import { getDictionary } from "@/app/dictionaries/getDictionary";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Aurum | Live Gold Tracker",
  description: "Real-time market analytics for Gold (XAU).",
};

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;

  // Type guard for supported languages
  const supportedLang = (lang: string): lang is "en" | "ar" => {
    return ["en", "ar"].includes(lang);
  };

  const finalLang = supportedLang(lang) ? lang : "en";
  const dict = await getDictionary(finalLang);

  return (
    <html
      lang={finalLang}
      dir={finalLang === "ar" ? "rtl" : "ltr"}
      className={`${geistSans.variable} ${geistMono.variable} antialiased dark`}
    >
      <body className="min-h-screen flex flex-col bg-zinc-950 text-zinc-50 selection:bg-yellow-500/30 selection:text-yellow-200">
        <Navbar dict={dict.nav} lang={finalLang} />
        <main className="flex-1">{children}</main>
        <Footer dict={dict.footer} />
      </body>
    </html>
  );
}
