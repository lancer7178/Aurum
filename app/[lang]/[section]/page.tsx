import { notFound } from "next/navigation";
import MarketView from "@/components/workspace/MarketView";
import GoldCalculator from "@/components/workspace/GoldCalculator";
import JewelryCalculator from "@/components/workspace/JewelryCalculator";
import Settings from "@/components/workspace/Settings";
import { readMarket } from "@/lib/market-server";
import { readPreferences } from "@/lib/preferences";
import { getCopy, isLocale, ROUTES } from "@/lib/workspace";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{lang: string; section: string}>; searchParams: Promise<{ saved?: string }> };

export async function generateMetadata({ params }: Props) {
  const { lang, section: slug } = await params;
  const section = ROUTES.find((value) => value === slug);
  return isLocale(lang) && section ? pageMetadata(lang, section) : {};
}

export default async function SectionPage({ params, searchParams }: Props) {
  const { lang, section: slug } = await params;
  const section = ROUTES.find((value) => value === slug);
  if (!isLocale(lang) || !section || section === "overview") notFound();
  if (section === "settings") {
    const [copy, query] = await Promise.all([getCopy(lang), searchParams]);
    return <Settings lang={lang} copy={copy} saved={query.saved === "1"} />;
  }
  const [copy, initial, format] = await Promise.all([getCopy(lang), readMarket(), readPreferences(lang)]);
  if (section === "calculator") return <GoldCalculator initial={initial} copy={copy} format={format} />;
  if (section === "jewelry" || section === "engagement") return <JewelryCalculator key={section} initial={initial}
    copy={copy} format={format} engagement={section === "engagement"} />;
  return <MarketView initial={initial} copy={copy} lang={lang} format={format} section={section} />;
}
