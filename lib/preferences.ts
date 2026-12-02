import "server-only";
import { cookies } from "next/headers";
import { formatFor, type Locale } from "./workspace";

export async function readPreferences(locale: Locale) {
  const store = await cookies();
  return formatFor(locale, store.get("aurum-numbers")?.value, store.get("aurum-currency")?.value);
}
