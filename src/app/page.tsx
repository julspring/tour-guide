"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertCircle, Compass, Mountain, Sparkles } from "lucide-react";
import CountryCard from "@/components/CountryCard";
import CuisineExplorer from "@/components/CuisineExplorer";
import SearchBar from "@/components/SearchBar";
import SkeletonGrid from "@/components/SkeletonGrid";
import WeatherCard from "@/components/WeatherCard";
import CurrencyExchangeDashboard from "@/components/CurrencyExchangeDashboard";
import SierraLeoneMapPanel from "@/components/SierraLeoneMapPanel";
import { fetchDashboard } from "@/lib/api";
import type { DashboardData } from "@/types";

function isSierraLeone(name: string): boolean {
  return name.trim().toLowerCase() === "sierra leone";
}

export default function Home() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [weatherError, setWeatherError] = useState<string | null>(null);
  const [mealsError, setMealsError] = useState<string | null>(null);

  const handleSearch = useCallback(async (query: string) => {
    setIsLoading(true);
    setSearchError(null);
    setWeatherError(null);
    setMealsError(null);
    setData(null);

    try {
      const result = await fetchDashboard(query);
      setData(result);

      if (!result.weather) {
        setWeatherError("Weather data is temporarily unavailable.");
      }
      if (result.meals.length === 0) {
        setMealsError("Could not load meal suggestions.");
      }
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Something went wrong. Try another country name.";
      setSearchError(message);
      setData(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    handleSearch("Sierra Leone");
  }, [handleSearch]);

  return (
    <main className="mx-auto min-h-screen max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="glass-panel sticky top-4 z-20 mb-8 rounded-full px-5 py-3 shadow-lg shadow-black/5">
        <div className="flex items-center justify-between gap-4">
          <div className="inline-flex items-center gap-2">
            <div className="rounded-full bg-lime-300 p-2 text-gray-900">
              <Mountain className="h-4 w-4" aria-hidden />
            </div>
            <div>
              <p className="text-sm font-bold tracking-tight text-gray-900">
                TouristGuide
              </p>
              <p className="text-[11px] uppercase tracking-[0.18em] text-gray-500">
                Expedition Planner
              </p>
            </div>
          </div>
          <div className="hidden items-center gap-2 rounded-full bg-gray-900 px-4 py-2 text-xs font-semibold text-white md:inline-flex">
            <Compass className="h-3.5 w-3.5" aria-hidden />
            Research Faster
          </div>
        </div>
      </header>

      <section className="mb-8 grid gap-6 lg:grid-cols-12">
        <div className="relative overflow-hidden rounded-[2rem] bg-lime-300 p-8 text-gray-900 shadow-xl shadow-lime-300/30 lg:col-span-5">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/55 px-3 py-1 text-xs font-bold uppercase tracking-widest">
            <Sparkles className="h-3.5 w-3.5" aria-hidden />
            Premium Travel Intel
          </div>
          <h1 className="text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
            Explore smarter,
            <br />
            book with confidence.
          </h1>
          <p className="mt-4 max-w-md text-sm font-medium text-gray-700">
            Get country facts, live weather and cuisine inspiration in one
            elegant dashboard built for modern travelers.
          </p>
          <div className="mt-6 rounded-2xl bg-white/45 p-4 text-xs font-semibold text-gray-700">
            Search any country to instantly refresh every panel.
          </div>
        </div>

        <div className="glass-panel rounded-[2rem] p-6 shadow-xl shadow-black/5 lg:col-span-7">
          <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-gray-900 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-white">
            <Compass className="h-3.5 w-3.5" aria-hidden />
            Destination Search
          </div>
          <SearchBar onSearch={handleSearch} isLoading={isLoading} />
        </div>
      </section>

      {searchError && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 shadow-sm"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <span>{searchError}</span>
        </div>
      )}

      {!data && !isLoading && !searchError && (
        <p className="glass-panel rounded-2xl p-6 text-center text-sm text-slate-600">
          Search for a country to load your travel snapshot.
        </p>
      )}

      {isLoading && (
        <div className="space-y-6">
          <SkeletonGrid variant="country" />
          <div className="grid gap-6 lg:grid-cols-2">
            <SkeletonGrid variant="weather" />
            <div className="lg:col-span-1" />
          </div>
          <SkeletonGrid variant="meals" />
        </div>
      )}

      {data && !isLoading && (
        <div className="space-y-6">
          <CountryCard country={data.country} />

          <div className="grid gap-6 lg:grid-cols-2">
            {data.weather ? (
              <WeatherCard
                weather={data.weather}
                countryName={data.country.commonName}
              />
            ) : (
              <div
                role="status"
                className="rounded-[2rem] border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900"
              >
                {weatherError ?? "Weather unavailable."}
              </div>
            )}

            <CurrencyExchangeDashboard
              localCurrencyName={data.country.currencies[0]?.name}
              localCurrencySymbol={data.country.currencies[0]?.symbol}
            />
          </div>

          {isSierraLeone(data.country.commonName) && <SierraLeoneMapPanel />}

          <CuisineExplorer
            meals={data.meals}
            mealSource={data.mealSource}
            countryName={data.country.commonName}
            error={mealsError}
          />
        </div>
      )}
    </main>
  );
}
