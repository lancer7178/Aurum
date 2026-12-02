import Link from "next/link";
import { Activity, Calculator } from "lucide-react";
import type { ReactNode } from "react";
import { sectionPath, type Copy, type Locale } from "@/lib/workspace";

export function OverviewLead({ copy, lang, children }: {copy: Copy; lang: Locale; children: ReactNode}) {
  return <section className="aurum-hero" id="hero">
    <div>
      <p className="aurum-eyebrow">AURUM TRACKER</p>
      <h1>{copy.tagline}</h1>
      <p>{copy.intro}</p>
      <div className="aurum-actions mt-5">
        <Link href={sectionPath(lang, "market")} className="aurum-button" data-primary="true">
          <Activity size={17} aria-hidden="true" />{copy.openMarket}
        </Link>
        <Link href={sectionPath(lang, "calculator")} className="aurum-button">
          <Calculator size={17} aria-hidden="true" />{copy.calculator}
        </Link>
      </div>
    </div>
    {children}
  </section>;
}
