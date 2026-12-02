import test from "node:test";
import assert from "node:assert/strict";
import { calculateCollection, calculatePiece, conversion, decimal, emptyPiece, goldValue, makingCost, sellingValue } from "../lib/calculations.ts";
import { restoreDraft } from "../lib/engagement-draft.ts";

const d = (input: string) => {
  const result = decimal(input);
  assert.notEqual(result, null);
  return result as bigint;
};

test("validates and normalizes localized decimals", () => {
  assert.equal(decimal("٢٫٦٥"), d("2.65"));
  assert.equal(decimal(".5"), d("0.5"));
  for (const input of ["", "-", "-1", "Infinity", "1e3", "1.2345678", ".", "1,000", "1.2.3"]) assert.equal(decimal(input), null);
});

test("calculates raw, buying and selling amounts with deterministic piastre rounding", () => {
  assert.equal(goldValue(d("0.1"), d("0.15")), 2n);
  assert.equal(goldValue(d("2.5"), d("4150.123456")), 1037531n);
  assert.deepEqual(sellingValue(d("2"), d("4000"), d("500")), { gross: 800000n, deductions: 50000n, total: 750000n });
  assert.equal(sellingValue(d("2"), d("4000"), d("8000.01")).total, null);
});

test("converts nominal karat fractions without double rounding", () => {
  assert.deepEqual(conversion(d("8"), 18, 24), { pure: d("6"), equivalent: d("6") });
  assert.equal(conversion(d("1"), 22, 21).equivalent, d("1.047619"));
});

test("values 22K and 14K pieces using actual rates and applies each making method independently", () => {
  assert.equal(conversion(d("12"), 22, 14).pure, d("11"));
  assert.equal(conversion(d("12"), 14, 22).pure, d("7"));
  const pieces = [
    { ...emptyPiece("a"), karat: 22 as const, weight: "2", making: "100", fees: "25" },
    { ...emptyPiece("b"), karat: 14 as const, weight: "3", method: "fixed" as const, making: "150", fees: "10" },
  ];
  const estimate = calculateCollection(pieces, (karat) => karat === 22 ? d("4600") : d("3000"));
  assert.equal(estimate.weight, d("5"));
  assert.equal(estimate.raw, 1820000n);
  assert.equal(estimate.making, 35000n);
  assert.equal(estimate.fees, 3500n);
  assert.equal(estimate.total, 1858500n);
  assert.equal(calculateCollection(pieces, (karat) => karat === 22 ? d("4600") : null).total, null);
});

test("supports all manufacturing charge methods", () => {
  assert.equal(makingCost("perGram", d("100"), d("2"), 800000n), 20000n);
  assert.equal(makingCost("fixed", d("130.25"), d("2"), 800000n), 13025n);
  assert.equal(makingCost("percent", d("2.5"), d("2"), 800000n), 20000n);
  assert.equal(makingCost("percent", d("2.5"), d("2"), null), null);
});

test("adds wedding items, charges and fees without masking missing quotes", () => {
  const pieces = [
    { ...emptyPiece("a"), weight: "2", making: "100", fees: "30" },
    { ...emptyPiece("b"), weight: "8", karat: 18 as const, making: "50", deductions: "10" },
  ];
  const group = calculateCollection(pieces, (karat) => d(karat === 21 ? "4000" : "3000"));
  assert.equal(group.weight, d("10"));
  assert.equal(group.byKarat[18], d("8"));
  assert.equal(group.raw, 3200000n);
  assert.equal(group.making, 60000n);
  assert.equal(group.total, 3262000n);
  assert.equal(group.average, 326200n);
  assert.equal(calculateCollection(pieces, (karat) => karat === 21 ? d("4000") : null).total, null);
  assert.equal(calculatePiece({ ...pieces[0], deductions: "10000" }, d("4000")).exceeds, true);
});

test("imports legacy rows and respects previously disabled manufacturing charges", () => {
  const old = [{ id: "legacy", karat: "21k", weight: "٢", manufacturingRate: "100" }];
  const enabled = restoreDraft(JSON.stringify({ items: old, includeManufacturing: true }));
  assert.equal(enabled[0].karat, 21);
  assert.equal(enabled[0].weight, "٢");
  assert.equal(enabled[0].making, "100");
  assert.equal(restoreDraft(JSON.stringify({ items: old }))[0].making, "");
  assert.deepEqual(restoreDraft("[]"), []);
});
