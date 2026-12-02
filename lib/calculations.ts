import { KARATS, type Karat } from "./market.ts";

export const SCALE = 1_000_000n;
export type MakingMethod = "perGram" | "fixed" | "percent";
export const MAKING_METHODS = ["perGram", "fixed", "percent"] as const;
export const ITEM_TYPES = ["ring", "band", "necklace", "bracelet", "earrings", "coin", "bar", "other"] as const;
export type ItemType = (typeof ITEM_TYPES)[number];
export type Piece = {
  id: string; name: string; type: ItemType; karat: Karat; weight: string;
  method: MakingMethod; making: string; fees: string; deductions: string;
};

export function decimal(input: string): bigint | null {
  const text = input.trim()
    .replace(/[٠-٩۰-۹]/g, (digit) => String(digit.charCodeAt(0) & 15))
    .replace("٫", ".");
  if (!/^(?:\d{1,9}(?:\.\d{0,6})?|\.\d{1,6})$/.test(text)) return null;
  const [whole, fraction = ""] = text.split(".");
  return BigInt(whole || "0") * SCALE + BigInt(fraction.padEnd(6, "0"));
}

export function optionalDecimal(input: string) {
  return input.trim() === "" ? 0n : decimal(input);
}

export function divideRound(numerator: bigint, denominator: bigint) {
  return (numerator + denominator / 2n) / denominator;
}

export function toCents(value: bigint) {
  return divideRound(value * 100n, SCALE);
}

export function priceDecimal(price: number | null | undefined) {
  return typeof price === "number" && Number.isFinite(price) && price > 0
    ? decimal(price.toFixed(6)) : null;
}

export function goldValue(weight: bigint, rate: bigint) {
  return divideRound(weight * rate * 100n, SCALE * SCALE);
}

export function conversion(weight: bigint, from: Karat, to: Karat) {
  return {
    pure: divideRound(weight * BigInt(from), 24n),
    equivalent: divideRound(weight * BigInt(from), BigInt(to)),
  };
}

export function sellingValue(weight: bigint, rate: bigint, deductions: bigint) {
  const gross = goldValue(weight, rate);
  const less = toCents(deductions);
  return { gross, deductions: less, total: less > gross ? null : gross - less };
}

export function makingCost(method: MakingMethod, making: bigint, weight: bigint, raw: bigint | null) {
  if (method === "perGram") return goldValue(weight, making);
  if (method === "fixed") return toCents(making);
  return making === 0n ? 0n : raw === null ? null : divideRound(raw * making, SCALE * 100n);
}

export function calculatePiece(piece: Piece, rate: bigint | null) {
  const weight = decimal(piece.weight);
  const charge = optionalDecimal(piece.making);
  const extra = optionalDecimal(piece.fees);
  const deduction = optionalDecimal(piece.deductions);
  const invalid = (piece.weight.trim() !== "" && weight === null) || charge === null || extra === null || deduction === null;
  const raw = weight === null || rate === null ? null : goldValue(weight, rate);
  const making = weight === null || charge === null ? null : makingCost(piece.method, charge, weight, raw);
  const fees = extra === null ? null : toCents(extra);
  const deductions = deduction === null ? null : toCents(deduction);
  const subtotal = raw !== null && making !== null && fees !== null ? raw + making + fees : null;
  const exceeds = subtotal !== null && deductions !== null && deductions > subtotal;
  const total = subtotal !== null && deductions !== null && !exceeds ? subtotal - deductions : null;
  return { weight, raw, making, fees, deductions, total, invalid, exceeds };
}

export function calculateCollection(pieces: Piece[], rate: (karat: Karat) => bigint | null) {
  const rows = pieces.map((piece) => ({ piece, result: calculatePiece(piece, rate(piece.karat)) }));
  const included = rows.filter(({ piece, result }) => piece.weight.trim() !== "" || result.invalid);
  const byKarat = Object.fromEntries(KARATS.map((k) => [k, 0n])) as Record<Karat, bigint>;
  let weight = 0n;
  for (const {piece, result} of included) {
    const grams = result.weight ?? 0n;
    weight += grams;
    byKarat[piece.karat] += grams;
  }
  function sum(key: "raw" | "making" | "fees" | "deductions" | "total") {
    if (!included.length || included.some(({ result }) => result[key] === null || result.weight === null)) return null;
    return included.reduce((value, {result}) => value + (result[key] ?? 0n), 0n);
  }
  const total = sum("total");
  return {
    rows, byKarat, weight, total, average: total === null || weight === 0n ? null : divideRound(total * SCALE, weight),
    raw: sum("raw"), making: sum("making"), fees: sum("fees"), deductions: sum("deductions"),
  };
}

export function emptyPiece(id: string): Piece {
  return { id, name: "", type: "ring", karat: 21, weight: "", method: "perGram", making: "", fees: "", deductions: "" };
}
