export const GOLD_KARATS = ["24k", "21k", "18k"] as const;

export type GoldKarat = (typeof GOLD_KARATS)[number];

export type GoldPrices = Partial<Record<`price_gram_${GoldKarat}`, number>>;

export function getPricePerGram(prices: GoldPrices | null, karat: GoldKarat) {
  return prices?.[`price_gram_${karat}`];
}

export function calculateGoldValue(weight: number, pricePerGram: number) {
  return weight * pricePerGram;
}
