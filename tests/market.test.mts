import test from "node:test";
import assert from "node:assert/strict";
import { DAY, coveredPeriodChange, marketState, mergeObservations, normalizeHistory, normalizeQuote, seriesFor, summarize } from "../lib/market.ts";

const now = Date.parse("2026-12-02T12:00:00Z");
const base = { timestamp: now / 1000, currency: "EGP", metal: "XAU", price: 155517.384, price_gram_21k: 4375 };

test("uses the previous close for change and handles the legacy percentage", () => {
  const quote = normalizeQuote({ ...base, price: 990, prev_close_price: 1000, high_price: 1100, low_price: 950, chp: 98 }, "GoldAPI.io", now);
  assert.equal(quote?.change, -1);
  assert.equal(quote?.close, 1000);
  assert.equal(quote?.high, 1100);
  assert.equal(quote?.low, 950);
  assert.equal(normalizeQuote({ ...base, chp: -0.25 }, "GoldAPI.io", now)?.change, -0.25);
  assert.equal(normalizeQuote({ ...base, price: 1000, prev_close_price: 1000 }, "GoldAPI.io", now)?.change, 0);
});

test("does not publish the real provider's missing-session zero sentinels", () => {
  const quote = normalizeQuote({ ...base, prev_close_price: 0, low_price: 0, high_price: 0, change_percent: 0 }, "GoldAPI.io", now);
  assert.deepEqual([quote?.close, quote?.low, quote?.high, quote?.change], [null, null, null, null]);
  const inverted = normalizeQuote({ ...base, high_price: 100, low_price: 200 }, "GoldAPI.io", now);
  assert.deepEqual([inverted?.low, inverted?.high], [null, null]);
});

test("uses the provider observation rather than the session open or clock of the viewer", () => {
  const old = now - 60_000;
  const offset = "2026-12-02T13:59:00+02:00";
  assert.equal(normalizeQuote({ ...base, timestamp: undefined, datetime: offset }, "GoldAPI.io", now)?.at, old);
  assert.equal(normalizeQuote({ ...base, datetime: offset, open_time: 100 }, "GoldAPI.io", now)?.at, now);
  assert.equal(normalizeQuote({ ...base, timestamp: 0, datetime: "2026-12-02T12:00:00" }, "GoldAPI.io", now), null);
});

test("includes the boundary calendar date without using daily prices as intraday observations", () => {
  const points = normalizeHistory({ metal: "XAU", currency: "EGP", prices: [
    { date: "2026-11-25", price: 150000 },
    { date: "2026-12-02", price: 155000 },
  ] }) ?? [];
  assert.equal(seriesFor(points, 14, "7D", now).length, 2);
  assert.equal(seriesFor(points, 22, "24H", now).length, 0);
  const week = seriesFor(points, 24, "7D", now);
  assert.notEqual(coveredPeriodChange(week, "7D", now), null);
  assert.equal(coveredPeriodChange(week, "1Y", now), null);
});

test("normalizes both GoldAPI contracts and preserves unavailable metrics", () => {
  const quote = normalizeQuote({ ...base, melt_price_per_gram: { "22k": 4583.33, "24k": 5000 }, bid: 155517.384 }, "GoldAPI.io", now);
  assert.ok(quote);
  assert.equal(quote.spot[22], 4583.33);
  assert.equal(quote.spot[21], 4375);
  assert.equal(quote.spot[14], null);
  assert.equal(quote.bid[18], 3750);
  assert.equal(quote.ask[18], null);
  assert.equal(quote.high, null);
  assert.equal(normalizeQuote({ ...base, currency: "USD" }, "GoldAPI.io", now), null);
  assert.equal(normalizeQuote({ ...base, price_gram_21k: 0 }, "GoldAPI.io", now), null);
});

test("marks retained and outdated quotes stale", () => {
  const quote = normalizeQuote(base, "GoldAPI.io", now);
  assert.equal(marketState(quote, "ok", now).status, "current");
  assert.equal(marketState(quote, "limited", now).status, "stale");
  assert.equal(marketState(quote, "ok", now + DAY).status, "stale");
  assert.equal(marketState(null, "unavailable", now).status, "unavailable");
});

test("keeps only real historical dates and computes observed period statistics", () => {
  const observations = normalizeHistory({ metal: "XAU", currency: "EGP", prices: [
    { date: "2026-11-30", price: 124413.9072 },
    { date: "2026-12-01", price: 155517.384 },
    { date: "2026-11-31", price: 155517.384 },
  ] });
  assert.ok(observations);
  const points = mergeObservations(observations, observations);
  assert.equal(points.length, 2);
  assert.deepEqual(summarize(seriesFor(points, 18, "7D", now)), { first: 3000, last: 3750, high: 3750, low: 3000, change: 25 });
  assert.equal(summarize(seriesFor(points, 18, "1H", now)), null);
});
