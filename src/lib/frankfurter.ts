import type { FrankfurterLatestResponse } from "@/types";

const FRANKFURTER_BASE = "https://api.frankfurter.app";

/** Currencies shown first in the dashboard table (all Frankfurter-supported). */
export const PRIORITY_CURRENCIES = [
  "USD",
  "EUR",
  "GBP",
  "CAD",
  "CHF",
  "ZAR",
  "CNY",
  "JPY",
] as const;

export type PriorityCurrency = (typeof PRIORITY_CURRENCIES)[number];

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Frankfurter request failed (${res.status})`);
  }
  return res.json() as Promise<T>;
}

export async function fetchFrankfurterCurrencies(): Promise<
  Record<string, string>
> {
  return fetchJson<Record<string, string>>(`${FRANKFURTER_BASE}/currencies`);
}

export async function fetchExchangeRates(
  base: string,
  targets?: string[]
): Promise<FrankfurterLatestResponse> {
  const url = new URL(`${FRANKFURTER_BASE}/latest`);
  url.searchParams.set("from", base);
  if (targets?.length) {
    url.searchParams.set("to", targets.join(","));
  }
  return fetchJson<FrankfurterLatestResponse>(url.toString());
}

export function formatRate(value: number): string {
  if (value >= 1000) return value.toLocaleString("en-US", { maximumFractionDigits: 2 });
  if (value >= 1) return value.toFixed(4);
  return value.toFixed(6);
}
