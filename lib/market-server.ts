import "server-only";
import { unstable_cache } from "next/cache";
import {
  DAY, marketState, mergeObservations, normalizeHistory, normalizeQuote, object, observationOf,
  positive, rangeStart, type Connection, type MarketQuote, type Observation, type Range,
} from "./market";

const GOLDAPI = "https://www.goldapi.io";
const SOURCE = "GoldAPI.io";
const revalidate = 60;
const auxiliaryRevalidate = 900;
const errorDelay = 45_000;
let nextAttempt = 0;
let lastQuote: MarketQuote | null = null;
let connection: Connection = "unavailable";
let observers: Observation[] = [];
let active: Promise<void> | null = null;

class ProviderError extends Error {
  constructor(public status: number, public retryMs = errorDelay) {
    super("Gold price provider request failed");
  }
}

function retryAfter(value: string | null) {
  const ms = value && /^\d+$/.test(value) ? Number(value) * 1000 : value ? Date.parse(value) - Date.now() : NaN;
  return Number.isFinite(ms) ? Math.max(ms, errorDelay) : 15 * 60_000;
}

async function request(url: string) {
  const key = process.env.GOLD_API_KEY;
  if (!key) throw new ProviderError(503);
  const res = await fetch(url, {
    headers: { "x-access-token": key, Accept: "application/json" },
    cache: "no-store", redirect: "error", signal: AbortSignal.timeout(7_000),
  });
  if (!res.ok) throw new ProviderError(res.status, res.status === 429 ? retryAfter(res.headers.get("retry-after")) : errorDelay);
  return res.json() as Promise<unknown>;
}

async function fetchCurrentQuote(url: string) {
  const quote = normalizeQuote(await request(url), SOURCE);
  if (!quote) throw new ProviderError(502);
  return quote;
}

const currentQuote = unstable_cache(fetchCurrentQuote, ["aurum-egp-v2"], { revalidate });

const optionalMarkets = unstable_cache(async () => {
  const [usd, fx] = await Promise.allSettled([
    request(GOLDAPI + "/api/price/XAU/USD?melt_price=false"),
    request(GOLDAPI + "/api/rates/USD/EGP"),
  ]);
  const gold = usd.status === "fulfilled" ? object(usd.value) : {};
  const rate = fx.status === "fulfilled" ? object(fx.value) : {};
  return { usdOunce: positive(gold.price), usdEgp: positive(rate.price) };
}, ["aurum-auxiliary-v1"], { revalidate: auxiliaryRevalidate });

async function update() {
  try {
    const url = process.env.GOLD_API_URL || GOLDAPI + "/api/XAU/EGP";
    const quote = await (lastQuote ? fetchCurrentQuote(url) : currentQuote(url));
    const aux = process.env.GOLD_API_AUXILIARY === "true" && Date.now() - quote.at <= 15 * 60_000
      ? await optionalMarkets().catch(() => null) : null;
    const latest = aux ? { ...quote, ...aux } : quote;
    if (!lastQuote || latest.at >= lastQuote.at) lastQuote = latest;
    observers = mergeObservations(observers, [observationOf(latest)]).slice(-1500);
    connection = "ok";
    nextAttempt = Date.now() + revalidate * 1000;
  } catch (error) {
    connection = error instanceof ProviderError && error.status === 429 ? "limited" : "unavailable";
    nextAttempt = Date.now() + (error instanceof ProviderError ? error.retryMs : errorDelay);
  }
}

export async function readMarket() {
  if (Date.now() >= nextAttempt) {
    active ??= update().finally(() => { active = null; });
    await active;
  }
  return marketState(lastQuote, connection);
}

const historyChunk = unstable_cache(async (from: string, to: string) => {
  const url = new URL(GOLDAPI + "/api/history/XAU/EGP");
  url.searchParams.set("from", from);
  url.searchParams.set("to", to);
  const points = normalizeHistory(await request(url.toString()));
  if (points === null) throw new ProviderError(502);
  return points;
}, ["aurum-history-v1"], { revalidate: 43_200 });

const dayString = (ms: number) => new Date(ms).toISOString().slice(0, 10);

export async function readHistory(range: Range, now = Date.now()) {
  const start = rangeStart(range, now);
  const records = observers.filter((observation) => observation.at >= start);
  if (range === "1H" || range === "24H" || process.env.GOLD_API_HISTORY !== "true") {
    return { points: records, remote: "disabled" as const };
  }
  if (connection === "limited" && Date.now() < nextAttempt) return { points: records, remote: "unavailable" as const };
  const today = Math.floor(now / DAY) * DAY;
  const since = Number.isFinite(start) ? Math.floor(start / DAY) * DAY : today - 729 * DAY;
  let to = today - DAY;
  let remote: "available" | "unavailable" = "available";
  const groups = [records];
  while (to >= since) {
    const from = Math.max(to - 89 * DAY, since);
    try {
      groups.push(await historyChunk(dayString(from), dayString(to)));
    } catch (error) {
      if (error instanceof ProviderError && error.status === 429) {
        connection = "limited";
        nextAttempt = Date.now() + error.retryMs;
      }
      remote = "unavailable";
      break;
    }
    to = from - DAY;
  }
  return { points: mergeObservations(...groups).filter((p) => p.at >= start), remote };
}
