"use client";

import Link from "next/link";
import { Calculator, Gem, Layers3, Scale } from "lucide-react";
import { KARATS, MARKET_SOURCE, type MarketState } from "@/lib/market";
import { cairoTime, currencyText, karatText, numberText, percentText, sectionPath, type Copy, type Format, type Locale } from "@/lib/workspace";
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
      <span>{copy.source} · {quote?.source ?? MARKET_SOURCE}</span>
      {quote && <time dateTime={new Date(quote.at).toISOString()}>{copy.updated} · {cairoTime(quote.at, format)} ({copy.cairoTime})</time>}
    </div>
    {issue && <p className="aurum-warning" role="status">{issue}</p>}
    {status === "stale" && <p className="aurum-disclaimer">{copy.staleNotice}</p>}
  </div>;
}

export default function MarketView({ initial, copy, lang, format, section }: {
  initial: MarketState; copy: Copy; lang: Locale; format: Format; section: "overview" | "market" | "analytics" | "compare";
}) {
  const state = useMarket(initial);
  const quote = state.quote;
  if (section === "compare") return <div className="aurum-frame">
    <PageHeading title={copy.compare} description={copy.compareIntro} />
    <MarketNotice state={state} copy={copy} format={format} />
    <KaratComparison quote={quote} copy={copy} format={format} dedicated />
    <Disclaimer copy={copy} />
  </div>;
  const overview = section === "overview";
  const metrics = [
    [copy.egpOunce, currencyText(quote?.ounce ?? null, format)],
    [copy.global, currencyText(quote?.usdOunce ?? null, format, "USD")],
    [copy.fx, numberText(quote?.usdEgp ?? null, format, 4)],
    [copy.daily, percentText(quote?.change ?? null, format)],
    [copy.close, currencyText(quote?.close ?? null, format)],
    [copy.high, currencyText(quote?.high ?? null, format)],
    [copy.low, currencyText(quote?.low ?? null, format)],
  ];
  const spotlight = <div className="aurum-spotlight">
    <div><p className="aurum-eyebrow">{copy.reference}</p>
      <h2>{karatText(21, copy, format)} · {copy.gram}</h2>
      <strong className="aurum-price"><bdi>{currencyText(quote?.spot[21] ?? null, format)}</bdi></strong>
    </div>
    <MarketNotice state={state} copy={copy} format={format} />
  </div>;
  const tools = [["calculator", Calculator], ["jewelry", Gem], ["engagement", Layers3], ["compare", Scale]] as const;

  return <div className="aurum-frame">
    {overview ? <OverviewLead copy={copy} lang={lang}>{spotlight}</OverviewLead>
      : <PageHeading title={copy[section]} description={section === "analytics" ? copy.analyticsIntro : copy.marketIntro}>
        <div className="aurum-actions">
          <a className="aurum-button" href="#history">{copy.history}</a>
          <Link className="aurum-button" href={sectionPath(lang, "compare")}>{copy.openComparison}</Link>
        </div>
      </PageHeading>}
    {!overview && <MarketNotice state={state} copy={copy} format={format} />}
    <Panel title={copy.karats} id="explore">
      <dl className="aurum-grid aurum-karat-prices">
        {KARATS.map((karat) => <div className="aurum-stat" key={karat}><dt>{karatText(karat, copy, format)} · {copy.gram}</dt>
          <dd><bdi>{currencyText(quote?.spot[karat] ?? null, format)}</bdi></dd></div>)}
      </dl>
    </Panel>
    <Panel title={copy.marketSummary} id="market">
      <dl className="aurum-grid aurum-market-stats">{metrics.map(([label, value]) => <div className="aurum-stat" key={label}>
        <dt>{label}</dt><dd className={value === "—" ? "aurum-missing" : undefined}><bdi>{value === "—" ? copy.unavailable : value}</bdi></dd>
      </div>)}</dl>
      {quote && [quote.close, quote.high, quote.low].some((value) => value === null) && <p className="aurum-disclaimer mt-3">{copy.sessionDataNote}</p>}
    </Panel>
    <HistoryChart quote={quote} copy={copy} format={format} now={state.checkedAt} analytics={section === "analytics"} />
    {!overview && <KaratComparison quote={quote} copy={copy} format={format} dedicatedHref={sectionPath(lang, "compare")} />}
    {overview && <Panel title={copy.quickTools} id="calculator">
      <div className="aurum-grid">{tools.map(([name, Icon]) => <Link key={name} className="aurum-tool-card" href={sectionPath(lang, name)}>
        <Icon size={20} aria-hidden="true" /><strong>{copy[name]}</strong>
        <small>{copy[`${name}Intro`]}</small></Link>)}</div>
    </Panel>}
    <Disclaimer copy={copy} />
  </div>;
}
