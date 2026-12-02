import { MARKET_TIME_ZONE } from "./market";

export const NAV_ROUTES = ["overview", "market", "calculator", "jewelry", "engagement", "analytics", "settings"] as const;
export const ROUTES = [...NAV_ROUTES, "compare"] as const;
export type Section = (typeof ROUTES)[number];
export type Locale = "ar" | "en";
export const LOCALE_COOKIE = "aurum-language";

export function isLocale(value: unknown): value is Locale {
  return value === "ar" || value === "en";
}

export function sectionPath(locale: Locale, section: Section) {
  return section === "overview" ? `/${locale}` : `/${locale}/${section}`;
}

export type Copy = typeof import("../app/dictionaries/workspace-en.json");

export async function getCopy(locale: Locale): Promise<Copy> {
  return locale === "ar"
    ? (await import("../app/dictionaries/workspace-ar.json")).default
    : (await import("../app/dictionaries/workspace-en.json")).default;
}

export type Format = { locale: string; currencyDisplay: "symbol" | "code" };

export function formatFor(locale: Locale, numbers?: string, currency?: string): Format {
  return {
    locale: locale + "-EG" + (numbers === "latin" ? "-u-nu-latn" : ""),
    currencyDisplay: currency === "code" ? "code" : "symbol",
  };
}

export function currencyText(value: number | null, format: Format, currency = "EGP") {
  return value === null ? "—" : new Intl.NumberFormat(format.locale, {
    style: "currency", currency, currencyDisplay: currencyDisplay(format, currency),
  }).format(value);
}

function currencyDisplay(format: Format, currency: string) {
  return currency === "EGP" && format.locale.startsWith("en") && format.currencyDisplay === "symbol"
    ? "narrowSymbol" as const : format.currencyDisplay;
}

export function numberText(value: number | null, format: Format, digits = 2) {
  return value === null ? "—" : new Intl.NumberFormat(format.locale, { maximumFractionDigits: digits }).format(value);
}

export function piastreText(cents: bigint | null, format: Format) {
  if (cents === null) return "—";
  const abs = cents < 0n ? -cents : cents;
  const whole = abs / 100n;
  const signed = cents < 0n ? whole === 0n ? -0 : -whole : whole;
  const fraction = new Intl.NumberFormat(format.locale, { minimumIntegerDigits: 2, useGrouping: false }).format(abs % 100n);
  return new Intl.NumberFormat(format.locale, {
    style: "currency", currency: "EGP", currencyDisplay: currencyDisplay(format, "EGP"),
    minimumFractionDigits: 2, maximumFractionDigits: 2,
  }).formatToParts(signed).map((part) => part.type === "fraction" ? fraction : part.value).join("");
}

export function gramsText(weight: bigint | null, format: Format) {
  return weight === null ? "—" : new Intl.NumberFormat(format.locale, {
    style: "unit", unit: "gram", unitDisplay: "short", maximumFractionDigits: 6,
  }).format(Number(weight) / 1_000_000);
}

export function cairoTime(epoch: number, format: Format, dateStyle: "medium" | "short" = "medium") {
  return new Intl.DateTimeFormat(format.locale, { dateStyle, timeStyle: "short", timeZone: MARKET_TIME_ZONE }).format(epoch);
}
export function percentText(value: number | null, format: Format) {
  return value === null ? "—" : new Intl.NumberFormat(format.locale, {
    style: "percent", maximumFractionDigits: 2, signDisplay: "exceptZero",
  }).format(value / 100);
}

export function karatText(karat: number, copy: Copy, format: Format) {
  return format.locale.startsWith("ar") ? `${copy.karat} ${numberText(karat, format)}` : `${karat}K`;
}
