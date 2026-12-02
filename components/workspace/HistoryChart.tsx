"use client";

import { useEffect, useId, useState, type PointerEvent } from "react";
import { DAY, KARATS, MARKET_SOURCE, MARKET_TIME_ZONE, RANGES, coveredPeriodChange,
  isIntraday, mergeObservations, observationOf, seriesFor, summarize, type Karat, type MarketQuote,
  type Observation, type Range } from "@/lib/market";
import { cairoTime, currencyText, karatText, numberText, percentText, type Copy, type Format } from "@/lib/workspace";
import { Empty, Panel, SelectField } from "./Primitives";
import { useObservations } from "./useMarket";

type Dataset = { points: Observation[]; remote: "disabled" | "available" | "unavailable" };

export function useHistory(range: Range | null) {
  const [results, setResults] = useState<Partial<Record<Range, Dataset>>>({});
  const [attempt, setAttempt] = useState(0);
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
  }, [range, attempt]);
  return { data: range ? results[range] : undefined, retry: () => setAttempt((previous) => previous + 1) };
}

const WIDTH = 720;
const HEIGHT = 238;
const LEFT = 92;
const TOP = 15;
const BOTTOM = 201;
const RIGHT = WIDTH - 24;

function observationDate(point: { at: number; kind: Observation["kind"] }, format: Format) {
  return point.kind === "daily"
    ? new Intl.DateTimeFormat(format.locale, { dateStyle: "medium", timeZone: "UTC" }).format(point.at)
    : cairoTime(point.at, format, "short");
}

function machineDate(point: { at: number; kind: Observation["kind"] }) {
  const iso = new Date(point.at).toISOString();
  return point.kind === "daily" ? iso.slice(0, 10) : iso;
}

export function HistoryChart({ quote, copy, format, now, analytics = false }: {
  quote: MarketQuote | null; copy: Copy; format: Format; now: number; analytics?: boolean;
}) {
  const [range, setRange] = useState<Range>("7D");
  const [karat, setKarat] = useState<Karat>(21);
  const [comparison, setComparison] = useState<Karat | null>(null);
  const [cursor, setCursor] = useState<number | null>(null);
  const keyboardHelp = useId();
  const yearly = useHistory(analytics ? "1Y" : null);
  const selected = useHistory(analytics && range === "1Y" ? null : range);
  const { data: history, retry } = analytics && range === "1Y" ? yearly : selected;
  const local = useObservations();
  const points = mergeObservations(history?.points ?? [], yearly.data?.points ?? [], local, quote ? [observationOf(quote)] : []);
  const series = seriesFor(points, karat, range, now);
  const summary = summarize(series);
  const index = Math.min(cursor ?? series.length - 1, series.length - 1);
  const active = series[index];
  const first = series[0];
  const last = series[series.length - 1];
  const overlay = comparison === null || comparison === karat ? [] : seriesFor(points, comparison, range, now)
    .filter((point) => first && last && point.at >= first.at && point.at <= last.at);
  const activeComparison = active && overlay.find((point) => point.at === active.at);
  const low = summary ? Math.min(summary.low, ...overlay.map((p) => p.price)) : 0;
  const high = summary ? Math.max(summary.high, ...overlay.map((p) => p.price)) : 1;
  const span = Math.max(high - low, high * .002);
  const min = low - span * .12;
  const max = Math.max(high + span * .12, min + span);
  const x = (epoch: number) => LEFT + (epoch - first.at) / (last.at - first.at) * (RIGHT - LEFT);
  const y = (price: number) => BOTTOM - (price - min) / (max - min) * (BOTTOM - TOP);
  const gap = isIntraday(range) ? 30 * 60_000 : 4 * DAY;
  const line = (values: typeof series) => series.length < 2 ? "" : values.map((point, i) => {
    const command = i === 0 || point.at - values[i - 1].at > gap ? "M" : "L";
    return `${command}${x(point.at).toFixed(2)} ${y(point.price).toFixed(2)}`;
  }).join(" ");

  function pointAtPointer(event: PointerEvent<HTMLDivElement>) {
    const bounds = event.currentTarget.getBoundingClientRect();
    const offset = (event.clientX - bounds.left) / bounds.width * WIDTH;
    const at = first.at + ((offset - LEFT) / (RIGHT - LEFT)) * (last.at - first.at);
    let closest = 0;
    for (let i = 1; i < series.length; i++) if (Math.abs(series[i].at - at) < Math.abs(series[closest].at - at)) closest = i;
    setCursor(closest);
  }

  function download() {
    const csv = ["date_or_timestamp_utc,karat,price_egp_per_gram,observation,source",
      ...series.map((point) => `${machineDate(point)},${karat},${point.price},${point.kind},${MARKET_SOURCE}`)].join("\r\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF", csv], {type:"text/csv;charset=utf-8"}));
    const link = document.createElement("a");
    link.href = url;
    link.download = `aurum-${karat}k-${range.toLowerCase()}.csv`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 15_000);
  }

  return <Panel title={copy.history} id="history" className="aurum-form">
    <div className="aurum-chart-toolbar">
      <div className="aurum-pills" role="group" aria-label={copy.historyRange} dir="ltr">{RANGES.map((value) => (
        <button key={value} className="aurum-button" type="button" aria-pressed={value === range}
          onClick={() => {setRange(value); setCursor(null);}}>{value}</button>
      ))}</div>
      <SelectField label={copy.karat} value={karat} onChange={(event) => {
        const value = Number(event.target.value) as Karat;
        setKarat(value);
        if (value === comparison) setComparison(null);
        setCursor(null);
      }}>
        {KARATS.map((value) => <option key={value} value={value}>{karatText(value, copy, format)}</option>)}
      </SelectField>
      <SelectField label={copy.chartComparison} value={comparison ?? ""} onChange={(e) => setComparison(e.target.value ? Number(e.target.value) as Karat : null)}>
        <option value="">—</option>
        {KARATS.filter((k) => k !== karat).map((k) => <option key={k} value={k}>{karatText(k, copy, format)}</option>)}
      </SelectField>
    </div>
    {!summary ? history === undefined
      ? <div className="aurum-skeleton" role="status" aria-label={copy.loading} />
      : <Empty>{isIntraday(range) ? copy.noIntraday : copy.noHistory}</Empty>
      : <>
        <div className="aurum-chart-meta aurum-chart-tooltip">
          <time dateTime={machineDate(active)}>{observationDate(active, format)}</time>
          <span className="aurum-chart-legend" data-series="primary">
            {karatText(karat, copy, format)} <strong><bdi>{currencyText(active.price, format)}</bdi></strong>
          </span>
          {comparison !== null && <span className="aurum-chart-legend" data-series="comparison">
            {karatText(comparison, copy, format)} <strong><bdi>{activeComparison
              ? currencyText(activeComparison.price, format) : copy.unavailable}</bdi></strong>
          </span>}
          <span>{copy.observedChange} <strong><bdi>{percentText(summary.change, format)}</bdi></strong></span>
        </div>
        <div className="aurum-chart" dir="ltr" role="slider" tabIndex={0}
          aria-label={copy.chartPrice} aria-describedby={keyboardHelp}
          aria-valuemin={1} aria-valuemax={series.length} aria-valuenow={index + 1}
          aria-valuetext={`${observationDate(active, format)} · ${currencyText(active.price, format)}`}
          onKeyDown={(event) => {
            if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
            event.preventDefault();
            setCursor(event.key === "Home" ? 0 : event.key === "End" ? series.length - 1
              : Math.max(0, Math.min(series.length - 1, index + (event.key === "ArrowLeft" || event.key === "ArrowDown" ? -1 : 1))));
          }}
          onPointerDown={pointAtPointer} onPointerMove={pointAtPointer}>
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
            {activeComparison && <circle cx={x(activeComparison.at)} cy={y(activeComparison.price)} r="4" fill="var(--aurum-positive)" />}
            {[first.at, last.at].map((at, i) => <text key={at} x={x(at)} y={228} textAnchor={i === 0 ? "start" : "end"}
              fill="var(--aurum-muted)" fontSize="13">{new Intl.DateTimeFormat(format.locale, isIntraday(range)
                ? { timeStyle: "short", timeZone: MARKET_TIME_ZONE } : { dateStyle: "short", timeZone: MARKET_TIME_ZONE }).format(at)}</text>)}
          </svg>
        </div>
        <p id={keyboardHelp} className="aurum-disclaimer">{copy.chartNavigate}</p>
        {analytics && <dl className="aurum-grid">
          {[[copy.firstPrice, currencyText(summary.first, format)], [copy.lastPrice, currencyText(summary.last, format)],
            [copy.observedHigh, currencyText(summary.high, format)], [copy.observedLow, currencyText(summary.low, format)],
            [copy.observedChange, percentText(summary.change, format)]]
            .map(([label, value]) => <div className="aurum-stat" key={label}><dt>{label}</dt><dd><bdi>{value}</bdi></dd></div>)}
        </dl>}
        <p className="aurum-disclaimer">{copy.coverage} · {observationDate(first, format)} – {observationDate(last, format)} · {numberText(series.length, format)} {copy.observations}</p>
        <div><button className="aurum-button" type="button" onClick={download}>{copy.downloadCsv}</button></div>
      </>}
    <p className="aurum-disclaimer">{copy.monitorNote}</p>
    {!isIntraday(range) && history?.remote === "disabled" && <p className="aurum-disclaimer">{copy.historyObservedOnly}</p>}
    {history?.remote === "unavailable" && <div className="aurum-actions">
      <p className="aurum-disclaimer" role="status">{copy.historyUnavailable}</p>
      <button className="aurum-button" type="button" onClick={retry}>{copy.retry}</button>
    </div>}
    {range === "ALL" && <p className="aurum-disclaimer">{copy.historyLimit}</p>}
    {analytics && <div>
      <h3 className="mb-3 font-semibold">{copy.summaryRanges}</h3>
      <dl className="aurum-grid">{(["24H", "7D", "1M", "1Y"] as const).map((key) => {
        const movement = coveredPeriodChange(seriesFor(points, karat, key, now), key, now);
        return <div className="aurum-stat" key={key}><dt>{key}</dt><dd><bdi>{percentText(movement, format)}</bdi></dd></div>;
      })}</dl>
    </div>}
  </Panel>;
}
