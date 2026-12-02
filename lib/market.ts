export const KARATS = [24, 22, 21, 18, 14] as const;
export type Karat = (typeof KARATS)[number];
export type GramPrices = Record<Karat, number | null>;
export const RANGES = ["1H", "24H", "7D", "1M", "3M", "6M", "1Y", "ALL"] as const;
export type Range = (typeof RANGES)[number];
export const DAY = 86_400_000;
export const MARKET_TIME_ZONE = "Africa/Cairo";
export const MARKET_SOURCE = "GoldAPI.io";
const TROY_GRAMS = 31.1034768;
const RANGE_DAYS: Record<Range, number> = {
  "1H": 1 / 24, "24H": 1, "7D": 7, "1M": 30, "3M": 90, "6M": 182, "1Y": 365, ALL: Infinity,
};

export type MarketQuote = {
  source: string;
  at: number;
  spot: GramPrices;
  bid: GramPrices;
  ask: GramPrices;
  ounce: number | null;
  usdOunce: number | null;
  usdEgp: number | null;
  high: number | null;
  low: number | null;
  close: number | null;
  change: number | null;
};

export type Connection = "ok" | "unavailable" | "limited" | "offline";
export type MarketState = {
  quote: MarketQuote | null;
  connection: Connection;
  status: "current" | "stale" | "unavailable";
  checkedAt: number;
};
export type Observation = { at: number; prices: GramPrices; kind: "quote" | "daily" };

export function positive(value: unknown): number | null {
  const number = typeof value === "number" ? value : NaN;
  return Number.isFinite(number) && number > 0 ? number : null;
}

function signed(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

export function object(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown> : {};
}

function byKarat(value: (karat: Karat) => number | null): GramPrices {
  return Object.fromEntries(KARATS.map((karat) => [karat, value(karat)])) as GramPrices;
}

function ounceToGram(ounce: number | null, karat: Karat) {
  return ounce === null ? null : Number((ounce * karat / (24 * TROY_GRAMS)).toFixed(6));
}

function quoteTime(row: Record<string, unknown>, now: number) {
  const seconds = positive(row.timestamp);
  if (seconds !== null && Number.isInteger(seconds) && seconds * 1000 <= now + 60_000) {
    return seconds * 1000;
  }
  const iso = row.datetime;
  if (typeof iso !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/.test(iso)) return null;
  const at = Date.parse(iso);
  return Number.isFinite(at) && at > 0 && at <= now + 60_000 ? at : null;
}

export function changePercent(from: number, to: number) {
  const percent = (to - from) / from * 100;
  return Number.isFinite(percent) ? percent : null;
}

export function normalizeQuote(input: unknown, source: string, now = Date.now()): MarketQuote | null {
  const row = object(input);
  if (row.error || (row.currency && row.currency !== "EGP") || (row.metal && row.metal !== "XAU")) return null;
  const at = quoteTime(row, now);
  if (at === null) return null;
  const ounce = positive(row.price) ?? positive(object(row.price_per_unit).troy_ounce);
  const close = positive(row.prev_close_price);
  const high = positive(row.high_price);
  const low = positive(row.low_price);
  const invertedRange = high !== null && low !== null && high < low;
  // The normalized GoldAPI contract can emit zero for a missing session change.
  const legacyChange = signed(row.chp);
  const normalizedChange = signed(row.change_percent);
  const change = ounce !== null && close !== null ? changePercent(close, ounce)
    : legacyChange ?? (normalizedChange === 0 ? null : normalizedChange);
  const melt = object(row.melt_price_per_gram);
  const spot = byKarat((karat) => positive(melt[`${karat}k`]) ?? positive(row[`price_gram_${karat}k`]));
  if (!KARATS.some((karat) => spot[karat] !== null)) return null;
  return {
    source, at, spot,
    bid: byKarat((karat) => ounceToGram(positive(row.bid), karat)),
    ask: byKarat((karat) => ounceToGram(positive(row.ask), karat)),
    ounce, usdOunce: null, usdEgp: null,
    high: invertedRange ? null : high, low: invertedRange ? null : low, close, change,
  };
}

export function marketState(quote: MarketQuote | null, connection: Connection, now = Date.now()): MarketState {
  return {
    quote, connection, checkedAt: now,
    status: quote === null ? "unavailable" : connection !== "ok" || now - quote.at > 15 * 60_000 ? "stale" : "current",
  };
}

export function normalizeHistory(input: unknown): Observation[] | null {
  const row = object(input);
  if (row.metal !== "XAU" || row.currency !== "EGP" || !Array.isArray(row.prices)) return null;
  const points: Observation[] = [];
  for (const value of row.prices) {
    const point = object(value);
    if (typeof point.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(point.date)) continue;
    const at = Date.parse(point.date + "T00:00:00Z");
    const ounce = positive(point.price);
    if (!Number.isFinite(at) || ounce === null || new Date(at).toISOString().slice(0, 10) !== point.date) continue;
    points.push({ at, prices: byKarat((karat) => ounceToGram(ounce, karat)), kind: "daily" });
  }
  return points;
}

export function observationOf(quote: MarketQuote): Observation {
  return { at: quote.at, prices: quote.spot, kind: "quote" };
}

export function mergeObservations(...groups: Observation[][]) {
  const distinct = new Map<number, Observation>();
  for (const group of groups) {
    for (const point of group) {
      if (distinct.get(point.at)?.kind !== "quote") distinct.set(point.at, point);
    }
  }
  return [...distinct.values()].sort((a, b) => a.at - b.at);
}

export function isRange(value: unknown): value is Range {
  return RANGES.some((range) => range === value);
}

export function rangeStart(range: Range, at: number) {
  return at - RANGE_DAYS[range] * DAY;
}

export function isIntraday(range: Range) {
  return range === "1H" || range === "24H";
}

export function inRange(point: Observation, range: Range, now: number) {
  const start = rangeStart(range, now);
  if (point.kind === "daily") return !isIntraday(range) && point.at >= Math.floor(start / DAY) * DAY && point.at <= now;
  return point.at >= start && point.at <= now;
}

export function seriesFor(points: Observation[], karat: Karat, range: Range, now: number) {
  return points.flatMap((point) => {
    const price = positive(point.prices[karat]);
    return inRange(point, range, now) && price !== null ? [{ at: point.at, price, kind: point.kind }] : [];
  });
}

export function summarize(points: ReturnType<typeof seriesFor>) {
  if (points.length < 2) return null;
  const first = points[0].price;
  const last = points[points.length - 1].price;
  const values = points.map(({ price }) => price);
  return { first, last, high: Math.max(...values), low: Math.min(...values), change: changePercent(first, last) };
}

export function coveredPeriodChange(points: ReturnType<typeof seriesFor>, range: Exclude<Range, "ALL">, now: number) {
  if (points.length < 2) return null;
  const first = points[0];
  const last = points[points.length - 1];
  const window = now - rangeStart(range, now);
  const tolerance = Math.min(window / 6, 3 * DAY);
  if (first.at > now - window + tolerance || last.at < now - tolerance) return null;
  return changePercent(first.price, last.price);
}
