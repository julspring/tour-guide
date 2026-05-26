import { Thermometer, Wind } from "lucide-react";
import { getWeatherIcon, getWeatherLabel } from "@/lib/weather-icons";
import type { WeatherData } from "@/types";

interface WeatherCardProps {
  weather: WeatherData;
  countryName: string;
}

export default function WeatherCard({ weather, countryName }: WeatherCardProps) {
  const Icon = getWeatherIcon(weather.weathercode);
  const label = getWeatherLabel(weather.weathercode);

  return (
    <section
      aria-label="Live weather"
      className="rounded-[2rem] border border-white/60 bg-gradient-to-br from-lime-100 via-emerald-50 to-white p-6 shadow-xl shadow-black/5"
    >
      <h2 className="text-sm font-semibold uppercase tracking-[0.15em] text-emerald-700">
        Live weather
      </h2>
      <p className="text-xs text-gray-600">Near {countryName}&apos;s center coordinates</p>

      <div className="mt-4 flex flex-wrap items-center gap-6">
        <div
          className="flex h-20 w-20 items-center justify-center rounded-full bg-white text-emerald-700 transition-transform hover:scale-105"
          title={label}
        >
          <Icon className="h-10 w-10" strokeWidth={1.5} aria-hidden />
          <span className="sr-only">{label}</span>
        </div>

        <div className="space-y-2">
          <p className="flex items-center gap-2 text-4xl font-bold text-gray-900">
            <Thermometer className="h-8 w-8 text-rose-500" aria-hidden />
            {Math.round(weather.temperature)}°C
          </p>
          <p className="text-sm font-medium text-gray-700">{label}</p>
          <p className="flex items-center gap-1.5 text-sm text-gray-600">
            <Wind className="h-4 w-4 text-gray-500" aria-hidden />
            Wind {weather.windspeed} km/h
          </p>
        </div>
      </div>
    </section>
  );
}
