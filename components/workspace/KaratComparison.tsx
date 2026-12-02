"use client";

import { useState } from "react";
import { decimal, goldValue, priceDecimal } from "@/lib/calculations";
import { KARATS, type MarketQuote } from "@/lib/market";
import { cairoTime, currencyText, gramsText, numberText, piastreText, type Copy, type Format } from "@/lib/workspace";
import { Breakdown, DecimalField } from "./CalculatorFields";
import { Panel } from "./Primitives";
import { ReportControls, type ReportSection } from "./ReportControls";

export function KaratComparison({ quote, copy, format }: { quote: MarketQuote | null; copy: Copy; format: Format }) {
  const [weight, setWeight] = useState("1");
  const grams = decimal(weight);
  const benchmark = priceDecimal(quote?.spot[24]);
  const baseline = grams !== null && benchmark !== null ? goldValue(grams, benchmark) : null;
  const comparison = KARATS.map((karat): ReportSection => {
    const rate = priceDecimal(quote?.spot[karat]);
    const total = rate === null || grams === null ? null : goldValue(grams, rate);
    return {
      title: format.locale.startsWith("ar") ? `${copy.karat} ${numberText(karat, format)}` : `${karat}K`,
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
  return <Panel id="comparison" title={copy.compare} className="aurum-form">
    <div className="max-w-xs"><DecimalField copy={copy} label={copy.weight} value={weight} onChange={setWeight} /></div>
    <div className="aurum-data-cards">
      {comparison.map(({title, rows}) => <section key={title} className="aurum-stat"><h3>{title}</h3><Breakdown rows={rows} /></section>)}
    </div>
    <p className="aurum-disclaimer">{copy.noDealer}</p>
    <ReportControls title={copy.compare} copy={copy} format={format} note={copy.noDealer} sections={[
      { title: copy.report, rows: [[copy.weight, gramsText(grams, format)], [copy.source, quote?.source ?? copy.unavailable],
        [copy.updated, quote ? cairoTime(quote.at, format) : copy.unavailable]] },
      ...comparison,
    ]} />
  </Panel>;
}
