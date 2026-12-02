"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { KARATS, marketState, mergeObservations, observationOf, type MarketQuote, type MarketState, type Observation } from "@/lib/market";

const QUOTE_KEY = "aurum:market-quote:v1";
const OBSERVATION_KEY = "aurum:market-observations:v1";
const OBSERVATION_EVENT = "aurum-observations";
const read = (key: string) => {
  try { return localStorage.getItem(key); } catch { return null; }
};
const serverSnapshot = () => null;
const readQuote = () => read(QUOTE_KEY);
const readHistory = () => read(OBSERVATION_KEY);

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(OBSERVATION_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(OBSERVATION_EVENT, callback);
  };
}

function decode<T>(raw: string | null): T | null {
  try { return raw ? JSON.parse(raw) as T : null; } catch { return null; }
}

function priorQuote(raw: string | null) {
  const quote = decode<MarketQuote>(raw);
  return quote && Number.isFinite(quote.at) && quote.at > 0 && quote.at <= Date.now() + 60_000 &&
    typeof quote.source === "string" && quote.spot && KARATS.every((k) => quote.spot[k] === null || Number.isFinite(quote.spot[k]))
    ? quote : null;
}

function observations(raw: string | null) {
  const rows = decode<Observation[]>(raw);
  return Array.isArray(rows) ? rows.filter((row) => row && row.kind === "quote" &&
    Number.isFinite(row.at) && row.at > 0 && row.prices &&
    KARATS.every((k) => row.prices[k] === null || Number.isFinite(row.prices[k]))) : [];
}

export function useObservations() {
  const raw = useSyncExternalStore(subscribe, readHistory, serverSnapshot);
  return useMemo(() => observations(raw), [raw]);
}

export function useMarket(initial: MarketState) {
  const [state, setState] = useState(initial);
  const stored = useSyncExternalStore(subscribe, readQuote, serverSnapshot);
  const fallback = useMemo(() => priorQuote(stored), [stored]);

  useEffect(() => {
    const abort = new AbortController();
    let pending = false;
    async function refresh() {
      if (pending || document.visibilityState === "hidden") return;
      pending = true;
      try {
        const result = await fetch("/api/market", { signal: abort.signal });
        if (!result.ok) throw new Error("Market unavailable");
        const next = await result.json() as MarketState;
        setState((previous) => marketState(next.quote && (!previous.quote || next.quote.at >= previous.quote.at)
          ? next.quote : previous.quote, next.connection, Math.max(previous.checkedAt, next.checkedAt)));
      } catch {
        if (!abort.signal.aborted) setState((previous) => marketState(previous.quote, navigator.onLine ? "unavailable" : "offline"));
      } finally { pending = false; }
    }
    const offline = () => setState((previous) => marketState(previous.quote, "offline"));
    const timer = window.setInterval(refresh, 60_000);
    window.addEventListener("online", refresh);
    window.addEventListener("offline", offline);
    document.addEventListener("visibilitychange", refresh);
    if (!navigator.onLine) queueMicrotask(offline);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("online", refresh);
      window.removeEventListener("offline", offline);
      document.removeEventListener("visibilitychange", refresh);
      abort.abort();
    };
  }, []);

  useEffect(() => {
    const { quote } = state;
    if (!quote) return;
    try {
      const previous = priorQuote(readQuote());
      if (!previous || previous.at <= quote.at) localStorage.setItem(QUOTE_KEY, JSON.stringify(quote));
      const rows = mergeObservations(observations(readHistory()), [observationOf(quote)]).slice(-1500);
      localStorage.setItem(OBSERVATION_KEY, JSON.stringify(rows));
      window.dispatchEvent(new Event(OBSERVATION_EVENT));
    } catch {
      // Market data remains available in this tab when storage is restricted.
    }
  }, [state]);

  return !fallback || (state.quote && state.quote.at >= fallback.at)
    ? state : marketState(fallback, state.connection, state.checkedAt);
}
