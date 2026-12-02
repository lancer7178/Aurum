"use client";

import { useState } from "react";
import Link from "next/link";
import { decimal, goldValue, priceDecimal } from "@/lib/calculations";
import { KARATS, type Karat, type MarketQuote } from "@/lib/market";
import { cairoTime, currencyText, gramsText, karatText, piastreText, type Copy, type Format } from "@/lib/workspace";
import { Breakdown, DecimalField, KaratField } from "./CalculatorFields";
import { Panel } from "./Primitives";
import { ReportControls, type ReportSection } from "./ReportControls";

export function KaratComparison({ quote, copy, format, dedicated, dedicatedHref }: {
  quote: MarketQuote | null; copy: Copy; format: Format; dedicated?: boolean; dedicatedHref?: string;
}) {
  const [weight, setWeight] = useState("1");
  const [reference, setReference] = useState<Karat>(24);
  const grams = decimal(weight);
  const benchmark = priceDecimal(quote?.spot[reference]);
  const baseline = grams !== null && benchmark !== null ? goldValue(grams, benchmark) : null;
  const comparison = KARATS.map((karat): ReportSection => {
    const rate = priceDecimal(quote?.spot[karat]);
    const total = rate === null || grams === null ? null : goldValue(grams, rate);
    return {
      title: karatText(karat, copy, format),
      rows: [
        [copy.purity, new Intl.NumberFormat(format.locale, {style:"percent", maximumFractionDigits:2}).format(karat / 24)],
        [`${copy.spot} · ${copy.gram}`, currencyText(quote?.spot[karat] ?? null, format)],
        [`${copy.bid} · ${copy.gram}`, currencyText(quote?.bid[karat] ?? null, format)],
        [`${copy.ask} · ${copy.gram}`, currencyText(quote?.ask[karat] ?? null, format)],
        [copy.weightValue, piastreText(total, format)],
        [copy.difference, piastreText(baseline !== null && total !== null ? total - baseline : null, format)],
      ],
    };
  });
  return <Panel id="comparison" title={dedicated ? undefined : copy.compare} className="aurum-form">
    <div className="aurum-form-grid max-w-xl">
      <DecimalField copy={copy} label={copy.weight} value={weight} onChange={setWeight} />
      <KaratField copy={copy} format={format} label={copy.comparisonReference} value={reference} onChange={setReference} />
    </div>
    <div className="aurum-data-cards">
      {comparison.map(({title, rows}) => <section key={title} className="aurum-stat"><h3>{title}</h3><Breakdown rows={rows} /></section>)}
    </div>
    <p className="aurum-disclaimer">{copy.noDealer}</p>
    {dedicatedHref && <div><Link className="aurum-button" href={dedicatedHref}>{copy.openComparison}</Link></div>}
    <ReportControls title={copy.compare} copy={copy} format={format} note={copy.noDealer} sections={[
      { title: copy.report, rows: [[copy.weight, gramsText(grams, format)], [copy.comparisonReference, karatText(reference, copy, format)], [copy.source, quote?.source ?? copy.unavailable],
        [copy.updated, quote ? cairoTime(quote.at, format) : copy.unavailable]] },
      ...comparison,
    ]} />
  </Panel>;
}
