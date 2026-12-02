"use client";

import Link from "next/link";
import { Calculator, Gem, Layers3 } from "lucide-react";
import { KARATS, type MarketState } from "@/lib/market";
import { cairoTime, currencyText, numberText, sectionPath, type Copy, type Format, type Locale } from "@/lib/workspace";
import { HistoryChart } from "./HistoryChart";
import { KaratComparison } from "./KaratComparison";
import { OverviewLead } from "./OverviewLead";
import { Disclaimer, PageHeading, Panel } from "./Primitives";
import { useMarket } from "./useMarket";

export function MarketNotice({ state, copy, format }: {state: MarketState; copy: Copy; format: Format}) {
  const { quote, status, connection } = state;
  const issue = connection === "offline" ? copy.offline
    : connection === "limited" ? copy.limited : connection === "unavailable" ? copy.providerDown : null;
  return <div className="aurum-form">
    <div className="aurum-market-meta">
      <span className="aurum-status" data-status={status}>{copy[status]}</span>
      {quote && <span>{copy.source} · {quote.source}</span>}
      {quote && <time dateTime={new Date(quote.at).toISOString()}>{copy.updated} · {cairoTime(quote.at, format)}</time>}
    </div>
    {issue && <p className="aurum-warning" role="status">{issue}</p>}
    {status === "stale" && <p className="aurum-disclaimer">{copy.staleNotice}</p>}
  </div>;
}

export default function MarketView({ initial, copy, lang, format, section }: {
  initial: MarketState; copy: Copy; lang: Locale; format: Format; section: "overview" | "market" | "analytics";
}) {
  const state = useMarket(initial);
  const quote = state.quote;
  const overview = section === "overview";
  const metrics = [
    [copy.egpOunce, currencyText(quote?.ounce ?? null, format)],
    [copy.global, currencyText(quote?.usdOunce ?? null, format, "USD")],
    [copy.fx, numberText(quote?.usdEgp ?? null, format, 4)],
    [copy.daily, quote?.change == null ? "—" : new Intl.NumberFormat(format.locale, {style:"percent", maximumFractionDigits:2, signDisplay:"exceptZero"}).format(quote.change / 100)],
    [copy.close, currencyText(quote?.close ?? null, format)],
    [copy.high, currencyText(quote?.high ?? null, format)],
    [copy.low, currencyText(quote?.low ?? null, format)],
  ];
  const spotlight = <div className="aurum-spotlight">
    <div><p className="aurum-eyebrow">{copy.reference}</p>
      <h2>{numberText(21, format)}K · {copy.gram}</h2>
      <strong className="aurum-price"><bdi>{currencyText(quote?.spot[21] ?? null, format)}</bdi></strong>
    </div>
    <MarketNotice state={state} copy={copy} format={format} />
  </div>;
  const tools = [["calculator", Calculator], ["jewelry", Gem], ["engagement", Layers3]] as const;

  return <div className="aurum-frame">
    {overview ? <OverviewLead copy={copy} lang={lang}>{spotlight}</OverviewLead>
      : <PageHeading title={copy[section]} description={section === "analytics" ? copy.analyticsIntro : copy.marketIntro} />}
    {!overview && <MarketNotice state={state} copy={copy} format={format} />}
    <Panel title={copy.karats} id="explore">
      <dl className="aurum-grid">
        {KARATS.map((karat) => <div className="aurum-stat" key={karat}><dt>{numberText(karat, format)}K · {copy.gram}</dt>
          <dd><bdi>{currencyText(quote?.spot[karat] ?? null, format)}</bdi></dd></div>)}
      </dl>
    </Panel>
    <Panel title={copy.marketSummary} id="market">
      <dl className="aurum-grid aurum-market-stats">{metrics.map(([label, value]) => <div className="aurum-stat" key={label}><dt>{label}</dt><dd><bdi>{value}</bdi></dd></div>)}</dl>
    </Panel>
    <HistoryChart quote={quote} copy={copy} format={format} now={state.checkedAt} analytics={section === "analytics"} />
    {!overview && <KaratComparison quote={quote} copy={copy} format={format} />}
    {overview && <Panel title={copy.quickTools} id="calculator">
      <div className="aurum-grid">{tools.map(([name, Icon]) => <Link key={name} className="aurum-tool-card" href={sectionPath(lang, name)}>
        <Icon size={20} aria-hidden="true" /><strong>{copy[name]}</strong>
        <small>{copy[`${name}Intro`]}</small></Link>)}</div>
    </Panel>}
    <Disclaimer copy={copy} />
  </div>;
}
