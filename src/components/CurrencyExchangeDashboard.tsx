"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowRightLeft,
  ExternalLink,
  Loader2,
  RefreshCw,
  TrendingUp,
} from "lucide-react";
import {
  fetchExchangeRates,
  fetchFrankfurterCurrencies,
  formatRate,
  PRIORITY_CURRENCIES,
} from "@/lib/frankfurter";
import type { FrankfurterLatestResponse } from "@/types";

interface CurrencyExchangeDashboardProps {
  localCurrencyName?: string;
  localCurrencySymbol?: string;
}

const DEFAULT_BASE_OPTIONS = ["USD", "EUR", "GBP"] as const;

export default function CurrencyExchangeDashboard({
  localCurrencyName = "Leone",
  localCurrencySymbol = "Le",
}: CurrencyExchangeDashboardProps) {
  const [base, setBase] = useState("USD");
  const [amount, setAmount] = useState("100");
  const [data, setData] = useState<FrankfurterLatestResponse | null>(null);
  const [currencyNames, setCurrencyNames] = useState<Record<string, string>>(
    {}
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchFrankfurterCurrencies()
      .then(setCurrencyNames)
      .catch(() => setCurrencyNames({}));
  }, []);

  const loadRates = useCallback(async (selectedBase: string) => {
    setLoading(true);
    setError(null);
    try {
      const rates = await fetchExchangeRates(selectedBase);
      setData(rates);
    } catch {
      setError("Could not load exchange rates from Frankfurter.");
      setData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRates(base);
  }, [base, loadRates]);

  const parsedAmount = useMemo(() => {
    const n = parseFloat(amount);
    return Number.isFinite(n) && n >= 0 ? n : 0;
  }, [amount]);

  const sortedRates = useMemo(() => {
    if (!data?.rates) return [];
    const entries = Object.entries(data.rates);
    const priority = new Set<string>(PRIORITY_CURRENCIES);
    return entries.sort(([a], [b]) => {
      const aP = priority.has(a) ? 0 : 1;
      const bP = priority.has(b) ? 0 : 1;
      if (aP !== bP) return aP - bP;
      return a.localeCompare(b);
    });
  }, [data]);

  const baseOptions = useMemo(() => {
    const keys = Object.keys(currencyNames);
    if (keys.length === 0) return [...DEFAULT_BASE_OPTIONS];
    return keys.sort((a, b) => a.localeCompare(b));
  }, [currencyNames]);

  const highlightCodes = new Set<string>(PRIORITY_CURRENCIES);

  return (
    <section
      aria-label="Currency exchange rates"
      className="glass-panel rounded-[2rem] p-6 shadow-xl shadow-black/5"
    >
      <header className="mb-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="flex items-center gap-2 text-2xl font-semibold tracking-tight text-gray-900">
            <TrendingUp className="h-5 w-5 text-emerald-600" aria-hidden />
            Currency exchange dashboard
          </h2>
          <p className="mt-1 text-sm text-gray-600">
            Live ECB reference rates via{" "}
            <a
              href="https://www.frankfurter.app"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-0.5 font-medium text-emerald-700 hover:underline"
            >
              Frankfurter
              <ExternalLink className="h-3 w-3" aria-hidden />
            </a>
          </p>
        </div>
        <button
          type="button"
          onClick={() => loadRates(base)}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-full border border-white bg-white/80 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-white disabled:opacity-50"
        >
          <RefreshCw
            className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
            aria-hidden
          />
          Refresh
        </button>
      </header>

      <div className="mb-4 rounded-2xl border border-amber-100 bg-amber-50 px-4 py-3 text-sm text-amber-900">
        <strong>
          {localCurrencyName} ({localCurrencySymbol})
        </strong>{" "}
        is not listed on Frankfurter. Use this board to compare major currencies
        before your trip to Sierra Leone.
      </div>

      <div className="mb-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <label className="block text-sm">
          <span className="mb-1 block font-medium text-gray-700">
            Base currency
          </span>
          <select
            value={base}
            onChange={(e) => setBase(e.target.value)}
            className="w-full rounded-xl border border-white/70 bg-white/85 px-3 py-2 text-sm text-gray-900 outline-none focus:border-lime-300 focus:ring-2 focus:ring-lime-100"
          >
            {baseOptions.map((code) => (
              <option key={code} value={code}>
                {code} — {currencyNames[code] ?? code}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-sm sm:col-span-2 lg:col-span-1">
          <span className="mb-1 block font-medium text-gray-700">
            Amount to convert
          </span>
          <input
            type="number"
            min={0}
            step="any"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full rounded-xl border border-white/70 bg-white/85 px-3 py-2 text-sm text-gray-900 outline-none focus:border-lime-300 focus:ring-2 focus:ring-lime-100"
          />
        </label>

        <div className="flex items-end sm:col-span-2 lg:col-span-2">
          <p className="flex items-center gap-2 text-sm text-gray-600">
            <ArrowRightLeft
              className="h-4 w-4 shrink-0 text-gray-500"
              aria-hidden
            />
            {data?.date
              ? `Rates as of ${data.date} (Frankfurter / ECB)`
              : "Loading rate date…"}
          </p>
        </div>
      </div>

      {error && (
        <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
          {error}
        </p>
      )}

      {loading && !data && (
        <div className="flex items-center justify-center gap-2 py-12 text-sm text-slate-500">
          <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
          Fetching exchange rates…
        </div>
      )}

      {data && (
        <div className="overflow-x-auto rounded-2xl border border-white/70 bg-white/70">
          <table className="w-full min-w-[480px] text-left text-sm">
            <thead className="bg-gray-50/80 text-xs font-semibold uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-4 py-3">Currency</th>
                <th className="px-4 py-3">Rate (1 {base})</th>
                <th className="px-4 py-3">
                  {parsedAmount} {base} equals
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {sortedRates.map(([code, rate]) => {
                const converted = parsedAmount * rate;
                const highlighted = highlightCodes.has(code);
                return (
                  <tr
                    key={code}
                    className={
                      highlighted ? "bg-lime-50/90" : "hover:bg-gray-50/90"
                    }
                  >
                    <td className="px-4 py-3 font-medium text-gray-900">
                      {code}
                      <span className="ml-2 font-normal text-gray-500">
                        {currencyNames[code] ?? ""}
                      </span>
                    </td>
                    <td className="px-4 py-3 tabular-nums text-gray-700">
                      {formatRate(rate)}
                    </td>
                    <td className="px-4 py-3 tabular-nums font-semibold text-gray-900">
                      {converted.toLocaleString("en-US", {
                        maximumFractionDigits: 2,
                      })}{" "}
                      {code}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
