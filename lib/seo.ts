import type { Metadata } from "next";
import { getCopy, sectionPath, type Locale, type Section } from "./workspace";

const DEFAULT_ORIGIN = "https://aurum-tracker-gold.vercel.app";

export function siteOrigin() {
  try {
    const url = new URL(process.env.AURUM_SITE_URL || DEFAULT_ORIGIN);
    return url.protocol === "https:" || url.protocol === "http:" ? url.origin : DEFAULT_ORIGIN;
  } catch {
    return DEFAULT_ORIGIN;
  }
}

export async function pageMetadata(lang: Locale, section: Section): Promise<Metadata> {
  const copy = await getCopy(lang);
  const title = section === "overview" ? `Aurum Tracker · ${copy.market}` : `${copy[section]} · Aurum Tracker`;
  const description = section === "overview" ? copy.intro : copy[`${section}Intro`];
  const path = sectionPath(lang, section);
  return {
    metadataBase: new URL(siteOrigin()),
    title: { absolute: title }, description,
    alternates: { canonical: path, languages: { "ar-EG": sectionPath("ar", section), "en-EG": sectionPath("en", section), "x-default": sectionPath("ar", section) } },
    openGraph: { title, description, type: "website", url: path, siteName: "Aurum Tracker",
      locale: lang === "ar" ? "ar_EG" : "en_EG", images: [{ url: "/aurum.png", alt: "Aurum Tracker" }] },
  };
}
