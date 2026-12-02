"use client";

import { useEffect, useState } from "react";
import { DAY, KARATS, RANGES, mergeObservations, observationOf, seriesFor, summarize, type Karat, type MarketQuote, type Observation, type Range } from "@/lib/market";
import { cairoTime, currencyText, numberText, type Copy, type Format } from "@/lib/workspace";
import { Empty, Panel, SelectField } from "./Primitives";
import { useObservations } from "./useMarket";

type Dataset = { points: Observation[]; remote: "disabled" | "available" | "unavailable" };

export function useHistory(range: Range | null) {
  const [results, setResults] = useState<Partial<Record<Range, Dataset>>>({});
  useEffect(() => {
    if (!range) return;
    const abort = new AbortController();
    const requestedRange = range;
    async function fetchRange() {
      try {
        const res = await fetch(`/api/market/history?range=${requestedRange}`, { signal: abort.signal });
        if (!res.ok) throw new Error("History unavailable");
        const data = await res.json() as Dataset;
        setResults((old) => ({ ...old, [requestedRange]: data }));
      } catch {
        if (!abort.signal.aborted) setResults((old) => ({ ...old, [requestedRange]: { points: [], remote: "unavailable" } }));
      }
    }
    void fetchRange();
    return () => abort.abort();
  }, [range]);
  return range ? results[range] : undefined;
}

const WIDTH = 720;
const HEIGHT = 238;
const LEFT = 92;
const TOP = 15;
const BOTTOM = 201;
const RIGHT = WIDTH - 24;

export function HistoryChart({ quote, copy, format, now, analytics = false }: {
  quote: MarketQuote | null; copy: Copy; format: Format; now: number; analytics?: boolean;
}) {
  const [range, setRange] = useState<Range>("7D");
  const [karat, setKarat] = useState<Karat>(21);
  const [comparison, setComparison] = useState<Karat | null>(null);
  const [cursor, setCursor] = useState<number | null>(null);
  const yearly = useHistory(analytics ? "1Y" : null);
  const selected = useHistory(analytics && range === "1Y" ? null : range);
  const history = analytics && range === "1Y" ? yearly : selected;
  const local = useObservations();
  const points = mergeObservations(history?.points ?? [], yearly?.points ?? [], local, quote ? [observationOf(quote)] : []);
  const series = seriesFor(points, karat, range, now);
  const summary = summarize(series);
  const index = Math.min(cursor ?? series.length - 1, series.length - 1);
  const active = series[index];
  const first = series[0];
  const last = series[series.length - 1];
  const overlay = comparison === null || comparison === karat ? [] : seriesFor(points, comparison, range, now)
    .filter((point) => first && last && point.at >= first.at && point.at <= last.at);
  const low = summary ? Math.min(summary.low, ...overlay.map((p) => p.price)) : 0;
  const high = summary ? Math.max(summary.high, ...overlay.map((p) => p.price)) : 1;
  const span = Math.max(high - low, high * .002);
  const min = low - span * .12;
  const max = Math.max(high + span * .12, min + span);
  const x = (epoch: number) => LEFT + (epoch - first.at) / (last.at - first.at) * (RIGHT - LEFT);
  const y = (price: number) => BOTTOM - (price - min) / (max - min) * (BOTTOM - TOP);
  const gap = range === "1H" || range === "24H" ? 30 * 60_000 : 4 * DAY;
  const line = (values: typeof series) => series.length < 2 ? "" : values.map((point, i) => {
    const command = i === 0 || point.at - values[i - 1].at > gap ? "M" : "L";
    return `${command}${x(point.at).toFixed(2)} ${y(point.price).toFixed(2)}`;
  }).join(" ");
  function download() {
    const csv = ["timestamp_utc,karat,price_egp_per_gram,observation,source",
      ...series.map((point) => `${new Date(point.at).toISOString()},${karat},${point.price},${point.kind},GoldAPI.io`)].join("\r\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF", csv], {type:"text/csv;charset=utf-8"}));
    const link = document.createElement("a");
    link.href = url;
    link.download = `aurum-${karat}k-${range.toLowerCase()}.csv`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 15_000);
  }

  return <Panel title={copy.history} id="history" className="aurum-form">
    <div className="aurum-chart-toolbar">
      <div className="aurum-pills" dir="ltr">{RANGES.map((value) => (
        <button key={value} className="aurum-button" type="button" aria-pressed={value === range}
          onClick={() => {setRange(value); setCursor(null);}}>{value}</button>
      ))}</div>
      <SelectField label={copy.karat} value={karat} onChange={(event) => {setKarat(Number(event.target.value) as Karat); setCursor(null);}}>
        {KARATS.map((value) => <option key={value} value={value}>{numberText(value, format)}K</option>)}
      </SelectField>
      {analytics && <SelectField label={copy.compare} value={comparison ?? ""} onChange={(e) => setComparison(e.target.value ? Number(e.target.value) as Karat : null)}>
        <option value="">—</option>
        {KARATS.filter((k) => k !== karat).map((k) => <option key={k} value={k}>{numberText(k, format)}K</option>)}
      </SelectField>}
    </div>
    {!summary ? history === undefined
      ? <div className="aurum-skeleton" role="status" aria-label={copy.loading} />
      : <Empty>{copy.noHistory}</Empty>
      : <>
        <div className="aurum-chart-meta">
          <span>{copy.chartPrice}</span><strong><bdi>{currencyText(active.price, format)}</bdi></strong>
          <time dateTime={new Date(active.at).toISOString()}>{cairoTime(active.at, format, "short")}</time>
        </div>
        <div className="aurum-chart" dir="ltr" role="slider" tabIndex={0}
          aria-label={copy.chartNavigate} aria-valuemin={1} aria-valuemax={series.length} aria-valuenow={index + 1}
          aria-valuetext={`${cairoTime(active.at, format)} · ${currencyText(active.price, format)}`}
          onKeyDown={(event) => {
            if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
            event.preventDefault();
            setCursor(event.key === "Home" ? 0 : event.key === "End" ? series.length - 1
              : Math.max(0, Math.min(series.length - 1, index + (event.key === "ArrowLeft" ? -1 : 1))));
          }}
          onPointerMove={(event) => {
            const bounds = event.currentTarget.getBoundingClientRect();
            const offset = (event.clientX - bounds.left) / bounds.width * WIDTH;
            const at = first.at + ((offset - LEFT) / (RIGHT - LEFT)) * (last.at - first.at);
            let closest = 0;
            for (let i = 1; i < series.length; i++) if (Math.abs(series[i].at - at) < Math.abs(series[closest].at - at)) closest = i;
            setCursor(closest);
          }}>
          <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-hidden="true">
            {[0, 1, 2, 3].map((i) => {
              const value = min + (max - min) * i / 3;
              const row = y(value);
              return <g key={i}><path d={`M${LEFT} ${row}H${RIGHT}`} stroke="var(--aurum-border)" />
                <text x={LEFT - 9} y={row + 4} textAnchor="end" fill="var(--aurum-muted)" fontSize="14">{numberText(value, format, 0)}</text></g>;
            })}
            <path d={line(series)} fill="none" stroke="var(--aurum-gold)" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
            {overlay.length > 0 && <path d={line(overlay)} fill="none" stroke="var(--aurum-positive)" strokeWidth="2" strokeDasharray="5 4" vectorEffect="non-scaling-stroke" />}
            {series.map((point) => <circle key={point.at} cx={x(point.at)} cy={y(point.price)} r={series.length < 20 ? 2.9 : 1.2} fill="var(--aurum-gold)" />)}
            <path d={`M${x(active.at)} ${TOP}V${BOTTOM}`} stroke="var(--aurum-muted)" strokeDasharray="4 5" />
            <circle cx={x(active.at)} cy={y(active.price)} r="5" fill="var(--aurum-gold-light)" />
            {[first.at, last.at].map((at, i) => <text key={at} x={x(at)} y={228} textAnchor={i === 0 ? "start" : "end"}
              fill="var(--aurum-muted)" fontSize="13">{new Intl.DateTimeFormat(format.locale, range === "1H" || range === "24H"
                ? { timeStyle: "short", timeZone: "Africa/Cairo" } : { dateStyle: "short", timeZone: "Africa/Cairo" }).format(at)}</text>)}
          </svg>
        </div>
        {analytics && <dl className="aurum-grid">
          {[[copy.firstPrice, currencyText(summary.first, format)], [copy.lastPrice, currencyText(summary.last, format)],
            [copy.observedHigh, currencyText(summary.high, format)], [copy.observedLow, currencyText(summary.low, format)],
            [copy.observedChange, new Intl.NumberFormat(format.locale, {style:"percent", maximumFractionDigits:2, signDisplay:"exceptZero"}).format(summary.change / 100)]]
            .map(([label, value]) => <div className="aurum-stat" key={label}><dt>{label}</dt><dd><bdi>{value}</bdi></dd></div>)}
        </dl>}
        <p className="aurum-disclaimer">{copy.coverage} · {cairoTime(first.at, format, "short")} – {cairoTime(last.at, format, "short")} · {numberText(series.length, format)} {copy.observations}</p>
        <div><button className="aurum-button" type="button" onClick={download}>{copy.downloadCsv}</button></div>
      </>}
    <p className="aurum-disclaimer">{copy.monitorNote}</p>
    {range !== "1H" && range !== "24H" && history?.remote !== "available" && history && <p className="aurum-disclaimer">
      {history.remote === "unavailable" ? copy.historyUnavailable : copy.historyObservedOnly}</p>}
    {range === "ALL" && <p className="aurum-disclaimer">{copy.historyLimit}</p>}
    {analytics && <div>
      <h3 className="mb-3 font-semibold">{copy.summaryRanges}</h3>
      <dl className="aurum-grid">{(["24H", "7D", "1M", "1Y"] as const).map((key) => {
        const data = summarize(seriesFor(points, karat, key, now));
        return <div className="aurum-stat" key={key}><dt>{key}</dt><dd><bdi>{data ? new Intl.NumberFormat(format.locale, {
          style:"percent", maximumFractionDigits:2, signDisplay:"exceptZero",
        }).format(data.change / 100) : "—"}</bdi></dd></div>;
      })}</dl>
    </div>}
  </Panel>;
}
