import { notFound } from "next/navigation";
import MarketView from "@/components/workspace/MarketView";
import { readMarket } from "@/lib/market-server";
import { readPreferences } from "@/lib/preferences";
import { getCopy, isLocale } from "@/lib/workspace";
import { pageMetadata, siteOrigin } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  return isLocale(lang) ? pageMetadata(lang, "overview") : {};
}

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const [copy, initial, format] = await Promise.all([getCopy(lang), readMarket(), readPreferences(lang)]);
  const structuredData = {
    "@context": "https://schema.org", "@type": "WebApplication", name: "Aurum Tracker",
    url: `${siteOrigin()}/${lang}`, applicationCategory: "FinanceApplication",
    description: copy.intro, inLanguage: lang === "ar" ? "ar-EG" : "en-EG", operatingSystem: "Web",
  };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
    <MarketView initial={initial} copy={copy} lang={lang} format={format} section="overview" />
  </>;
}
