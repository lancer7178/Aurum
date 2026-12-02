import test from "node:test";
import assert from "node:assert/strict";
import { DAY, marketState, mergeObservations, normalizeHistory, normalizeQuote, seriesFor, summarize } from "../lib/market.ts";

const now = Date.parse("2026-12-02T12:00:00Z");
const base = { timestamp: now / 1000, currency: "EGP", metal: "XAU", price: 155517.384, price_gram_21k: 4375 };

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
