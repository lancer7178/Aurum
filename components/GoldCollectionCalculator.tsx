"use client";

import { useEffect, useMemo, useState, useSyncExternalStore, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown, Info, Plus, RotateCcw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import {
  calculateGoldValue,
  getPricePerGram,
  GOLD_KARATS,
  type GoldKarat,
  type GoldPrices,
} from "@/lib/gold-pricing";

type CollectionItem = {
  id: string;
  karat: GoldKarat;
  weight: string;
  manufacturingRate: string;
};

type Collection = {
  items: CollectionItem[];
  includeManufacturing: boolean;
};

type Props = {
  prices: GoldPrices | null;
  timestamp: number | undefined;
  priceError: boolean;
  dict: Record<string, string>;
  locale: string;
};

const STORAGE_KEY = "aurum:gold-collection:v1";
const REFRESH_INTERVAL = 60_000;
const INPUT_LENGTH = 16;
const EMPTY_ITEM = { karat: "21k", weight: "", manufacturingRate: "" } as const;
const DEFAULT_COLLECTION: Collection = {
  items: [{ id: "initial", ...EMPTY_ITEM }],
  includeManufacturing: false,
};
const KARAT_LABELS = { "24k": "24_karat", "21k": "21_karat", "18k": "18_karat" };
const FIELD_CLASS =
  "h-11 w-full min-w-0 rounded-xl border border-input bg-background/60 px-3 text-base font-semibold text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-yellow-500 focus-visible:ring-2 focus-visible:ring-yellow-500/40";

function normalizeDecimal(value: string) {
  return value
    .replace(/[٠-٩۰-۹]/g, (digit) => String(digit.charCodeAt(0) & 0xf))
    .replace(/٫/g, ".");
}

function isDecimalInput(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.length <= INPUT_LENGTH &&
    /^\d*\.?\d*$/.test(normalizeDecimal(value))
  );
}

function decimalValue(value: string) {
  return Number(normalizeDecimal(value)) || 0;
}

function isKarat(value: unknown): value is GoldKarat {
  return GOLD_KARATS.some((karat) => value === karat);
}

function readStorage() {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function subscribeToStorage(callback: () => void) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

function readServerStorage() {
  return null;
}

function restoreCollection(saved: string | null): Collection {
  if (!saved) return DEFAULT_COLLECTION;

  try {
    const { items, includeManufacturing } = JSON.parse(saved);
    if (!Array.isArray(items)) return DEFAULT_COLLECTION;

    const ids = new Set<string>();
    const validItems = items.filter((item): item is CollectionItem => {
      if (
        !item ||
        typeof item.id !== "string" ||
        ids.has(item.id) ||
        !isKarat(item.karat) ||
        !isDecimalInput(item.weight) ||
        !isDecimalInput(item.manufacturingRate)
      ) {
        return false;
      }
      ids.add(item.id);
      return true;
    });

    return { items: validItems, includeManufacturing: includeManufacturing === true };
  } catch {
    return DEFAULT_COLLECTION;
  }
}

export default function GoldCollectionCalculator({
  prices,
  timestamp,
  priceError,
  dict,
  locale,
}: Props) {
  const router = useRouter();
  const [isRefreshing, startRefresh] = useTransition();
  const reduceMotion = useReducedMotion();
  const saved = useSyncExternalStore(subscribeToStorage, readStorage, readServerStorage);
  const restoredCollection = useMemo(() => restoreCollection(saved), [saved]);
  const [editedCollection, setEditedCollection] = useState<Collection | null>(null);
  const collection = editedCollection ?? restoredCollection;
  const { items, includeManufacturing } = collection;

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        startRefresh(() => router.refresh());
      }
    }, REFRESH_INTERVAL);
    return () => window.clearInterval(timer);
  }, [router, startRefresh]);

  function saveCollection(next: Collection) {
    setEditedCollection(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // The calculator remains usable when storage is disabled.
    }
  }

  function updateItem(id: string, update: Partial<Omit<CollectionItem, "id">>) {
    saveCollection({
      ...collection,
      items: items.map((item) => (item.id === id ? { ...item, ...update } : item)),
    });
  }

  function updateDecimal(
    item: CollectionItem,
    field: "weight" | "manufacturingRate",
    input: HTMLInputElement,
  ) {
    if (!isDecimalInput(input.value)) {
      input.value = item[field];
      return;
    }
    updateItem(item.id, { [field]: input.value });
  }

  const weightsByKarat = { "24k": 0, "21k": 0, "18k": 0 };
  let totalWeight = 0;
  let rawGoldValue = 0;
  let manufacturingCost = 0;
  let hasUnpricedWeight = false;
  let hasUnavailablePrice = false;
  const rows = items.map((item) => {
    const weight = decimalValue(item.weight);
    const livePrice = getPricePerGram(prices, item.karat);
    const price = typeof livePrice === "number" && Number.isFinite(livePrice) && livePrice > 0
      ? livePrice
      : null;
    const goldValue = price === null ? null : calculateGoldValue(weight, price);
    const cost = includeManufacturing
      ? calculateGoldValue(weight, decimalValue(item.manufacturingRate))
      : 0;

    weightsByKarat[item.karat] += weight;
    totalWeight += weight;
    rawGoldValue += goldValue ?? 0;
    manufacturingCost += cost;
    hasUnpricedWeight ||= weight > 0 && price === null;
    hasUnavailablePrice ||= price === null;

    return { ...item, price, total: goldValue === null ? null : goldValue + cost };
  });

  const money = new Intl.NumberFormat(locale, { style: "currency", currency: "EGP" });
  const number = new Intl.NumberFormat(locale);
  const weightFormat = new Intl.NumberFormat(locale, {
    style: "unit",
    unit: "gram",
    unitDisplay: "short",
    maximumFractionDigits: 6,
  });
  const updated = typeof timestamp === "number" && timestamp > 0
    ? new Date(timestamp * 1000)
    : null;
  const updatedAt = updated && Number.isFinite(updated.getTime()) ? updated : null;
  const rawEstimate = hasUnpricedWeight ? null : rawGoldValue;
  const finalEstimate = rawEstimate === null ? null : rawEstimate + manufacturingCost;
  const missingPrices = !prices || priceError || hasUnavailablePrice;
  const priceStatus = missingPrices
    ? isRefreshing ? dict.collection_loading_prices : dict.collection_unavailable_prices
    : null;

  function formatMoney(value: number | null) {
    return value === null || !Number.isFinite(value) ? "—" : money.format(value);
  }

  return (
    <section
      id="collection-calculator"
      aria-labelledby="collection-heading"
      className="relative z-10 w-full max-w-6xl px-4 pb-24 sm:px-6 lg:px-12 lg:pb-32"
    >
      <header className="mb-7 sm:mb-10">
        <h3
          id="collection-heading"
          className="text-3xl font-black tracking-tight text-yellow-800 dark:bg-linear-to-r dark:from-yellow-300 dark:to-yellow-600 dark:bg-clip-text dark:text-transparent lg:text-4xl"
        >
          {dict.collection_calculator}
        </h3>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
          {dict.collection_description}
        </p>
      </header>

      <div className="grid min-w-0 items-start gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-6">
        <div className="min-w-0 rounded-3xl border bg-card/90 p-4 text-card-foreground shadow-xl backdrop-blur-xl sm:p-6 dark:bg-zinc-900/60">
          <label className="flex min-h-11 w-fit cursor-pointer items-center gap-3 text-sm font-semibold">
            <Checkbox
              checked={includeManufacturing}
              onCheckedChange={(checked) =>
                saveCollection({ ...collection, includeManufacturing: checked === true })
              }
              className="size-5 rounded-md border-yellow-600/50 data-checked:border-yellow-500 data-checked:bg-yellow-400 data-checked:text-zinc-950 dark:data-checked:bg-yellow-400"
            />
            {dict.collection_include_manufacturing}
          </label>

          <div className="mt-3 space-y-3">
            <AnimatePresence initial={false}>
              {rows.map((item, index) => (
                <motion.fieldset
                  key={item.id}
                  initial={reduceMotion ? false : { opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.16 }}
                  className="min-w-0 rounded-2xl border bg-muted/30 p-3 sm:p-4"
                >
                  <legend className="sr-only">
                    {dict.collection_item} {number.format(index + 1)}
                  </legend>
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <p aria-hidden="true" className="text-sm font-bold">
                      {dict.collection_item} {number.format(index + 1)}
                    </p>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-11 rounded-xl text-muted-foreground hover:text-destructive"
                      aria-label={`${dict.collection_remove_item} ${number.format(index + 1)}`}
                      onClick={() =>
                        saveCollection({ ...collection, items: items.filter(({ id }) => id !== item.id) })
                      }
                    >
                      <Trash2 aria-hidden="true" />
                    </Button>
                  </div>

                  <div className={cn("grid grid-cols-2 gap-3", includeManufacturing && "sm:grid-cols-3")}>
                    <label className="flex min-w-0 flex-col justify-between gap-1.5 text-sm font-medium text-muted-foreground">
                      <span className="block">{dict.select_karat}</span>
                      <span className="relative block">
                        <select
                          value={item.karat}
                          onChange={(event) => {
                            if (isKarat(event.target.value)) {
                              updateItem(item.id, { karat: event.target.value });
                            }
                          }}
                          className={cn(FIELD_CLASS, "appearance-none pe-8 dark:scheme-dark")}
                        >
                          {GOLD_KARATS.map((karat) => (
                            <option key={karat} value={karat}>{dict[KARAT_LABELS[karat]]}</option>
                          ))}
                        </select>
                        <ChevronDown aria-hidden="true" className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2" />
                      </span>
                    </label>
                    <label className="flex min-w-0 flex-col justify-between gap-1.5 text-sm font-medium text-muted-foreground">
                      <span className="block">{dict.collection_weight}</span>
                      <input
                        type="text"
                        inputMode="decimal"
                        maxLength={INPUT_LENGTH}
                        value={item.weight}
                        placeholder={number.format(0)}
                        onInput={(event) => updateDecimal(item, "weight", event.currentTarget)}
                        className={FIELD_CLASS}
                      />
                    </label>
                    {includeManufacturing && (
                      <label className="col-span-2 flex min-w-0 flex-col justify-between gap-1.5 text-sm font-medium text-muted-foreground sm:col-span-1">
                        <span className="block">{dict.collection_manufacturing_rate}</span>
                        <input
                          type="text"
                          inputMode="decimal"
                          maxLength={INPUT_LENGTH}
                          value={item.manufacturingRate}
                          placeholder={number.format(0)}
                          onInput={(event) =>
                            updateDecimal(item, "manufacturingRate", event.currentTarget)
                          }
                          className={FIELD_CLASS}
                        />
                      </label>
                    )}
                  </div>

                  <dl className="mt-4 grid grid-cols-2 gap-3 border-t pt-3 text-sm">
                    <div className="min-w-0">
                      <dt className="text-muted-foreground">{dict.price_per_gram_calc}</dt>
                      <dd className="mt-1 font-semibold tabular-nums wrap-anywhere">
                        <bdi>{formatMoney(item.price)}</bdi>
                      </dd>
                    </div>
                    <div className="min-w-0 text-end">
                      <dt className="text-muted-foreground">{dict.collection_item_value}</dt>
                      <dd className="mt-1 font-bold text-yellow-800 tabular-nums wrap-anywhere dark:text-yellow-300">
                        <bdi>{formatMoney(item.total)}</bdi>
                      </dd>
                    </div>
                  </dl>
                </motion.fieldset>
              ))}
            </AnimatePresence>
            {items.length === 0 && (
              <p className="rounded-2xl border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
                {dict.collection_empty}
              </p>
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Button
              type="button"
              className="min-h-11 rounded-xl bg-yellow-400 px-4 font-bold text-zinc-950 hover:bg-yellow-300"
              onClick={() =>
                saveCollection({
                  ...collection,
                  items: [...items, { id: crypto.randomUUID(), ...EMPTY_ITEM }],
                })
              }
            >
              <Plus aria-hidden="true" /> {dict.collection_add_item}
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="min-h-11 rounded-xl px-3 text-muted-foreground"
              onClick={() => saveCollection(DEFAULT_COLLECTION)}
            >
              <RotateCcw aria-hidden="true" /> {dict.collection_reset}
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="min-h-11 rounded-xl px-3 text-muted-foreground hover:text-destructive"
              disabled={items.length === 0}
              onClick={() => saveCollection({ ...collection, items: [] })}
            >
              {dict.collection_clear}
            </Button>
          </div>
          <p role="status" className="empty:hidden mt-4 text-sm text-muted-foreground">
            {priceStatus}
          </p>
        </div>

        <div className="min-w-0 overflow-hidden rounded-3xl border border-yellow-500/30 bg-card text-card-foreground shadow-xl dark:bg-zinc-900/80">
          <div className="border-b border-yellow-500/25 bg-linear-to-br from-yellow-500/20 to-transparent p-5 sm:p-6">
            <h4 className="text-sm font-bold text-yellow-800 dark:text-yellow-200">
              {includeManufacturing ? dict.collection_purchase_cost : dict.collection_estimated_value}
            </h4>
            <div aria-live="polite" aria-atomic="true" className="mt-2 text-3xl font-black tracking-tight text-yellow-800 tabular-nums wrap-anywhere dark:text-yellow-300 sm:text-4xl">
              <bdi>{formatMoney(finalEstimate)}</bdi>
            </div>
          </div>

          <div className="space-y-5 p-5 sm:p-6">
            {includeManufacturing && (
              <dl className="space-y-2 border-b pb-4 text-sm">
                <div className="flex flex-wrap justify-between gap-x-3 gap-y-1">
                  <dt className="text-muted-foreground">{dict.collection_raw_value}</dt>
                  <dd className="font-semibold tabular-nums wrap-anywhere"><bdi>{formatMoney(rawEstimate)}</bdi></dd>
                </div>
                <div className="flex flex-wrap justify-between gap-x-3 gap-y-1">
                  <dt className="text-muted-foreground">{dict.collection_manufacturing_cost}</dt>
                  <dd className="font-semibold tabular-nums wrap-anywhere"><bdi>{formatMoney(manufacturingCost)}</bdi></dd>
                </div>
              </dl>
            )}

            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div className="min-w-0">
                <dt className="text-muted-foreground">{dict.collection_total_weight}</dt>
                <dd className="mt-1 text-lg font-bold tabular-nums wrap-anywhere"><bdi>{weightFormat.format(totalWeight)}</bdi></dd>
              </div>
              <div className="min-w-0">
                <dt className="text-muted-foreground">{dict.collection_total_items}</dt>
                <dd className="mt-1 text-lg font-bold tabular-nums">{number.format(items.length)}</dd>
              </div>
            </dl>

            <div className="border-t pt-4">
              <h5 className="mb-2.5 text-sm font-semibold text-muted-foreground">{dict.collection_weight_breakdown}</h5>
              <dl className="grid grid-cols-3 gap-2 text-sm">
                {GOLD_KARATS.map((karat) => (
                  <div key={karat} className="min-w-0 rounded-xl border bg-muted/30 px-2 py-2.5 text-center">
                    <dt className="text-muted-foreground">{dict[KARAT_LABELS[karat]]}</dt>
                    <dd className="mt-1 font-semibold tabular-nums wrap-anywhere">
                      <bdi>{weightFormat.format(weightsByKarat[karat])}</bdi>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <p className="flex flex-wrap justify-between gap-x-3 gap-y-1 border-t pt-4 text-sm text-muted-foreground">
              <span>{dict.collection_price_updated}</span>
              {updatedAt ? (
                <time dateTime={updatedAt.toISOString()} className="font-medium text-foreground">
                  <bdi>{updatedAt.toLocaleString(locale, {
                    dateStyle: "medium",
                    timeStyle: "short",
                    timeZone: "Africa/Cairo",
                  })}</bdi>
                </time>
              ) : <span aria-label={dict.collection_no_update}>—</span>}
            </p>
          </div>
        </div>
      </div>

      <p className="mt-4 flex items-start gap-2.5 text-sm leading-relaxed text-muted-foreground">
        <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-yellow-600 dark:text-yellow-400" />
        {dict.collection_disclaimer}
      </p>
    </section>
  );
}
