import { Globe2, Languages, MapPin, Users } from "lucide-react";
import type { CountryData } from "@/types";

interface CountryCardProps {
  country: CountryData;
}

function formatPopulation(value: number): string {
  return new Intl.NumberFormat("en-US", { notation: "compact" }).format(value);
}

export default function CountryCard({ country }: CountryCardProps) {
  const currencyText = country.currencies
    .map((c) => (c.symbol ? `${c.name} (${c.symbol})` : c.name))
    .join(", ");

  return (
    <section
      aria-label="Country information"
      className="glass-panel rounded-[2rem] p-6 shadow-xl shadow-black/5"
    >
      <div className="flex flex-col gap-6 sm:flex-row">
        <div className="flex shrink-0 flex-col items-center gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={country.flagSvg}
            alt={`Flag of ${country.commonName}`}
            className="h-auto w-40 rounded-2xl border border-white shadow-sm"
          />
          <span className="text-xs font-medium uppercase tracking-[0.15em] text-gray-500">
            {country.subregion
              ? `${country.subregion}, ${country.region}`
              : country.region}
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="text-3xl font-semibold tracking-tight text-gray-900">{country.commonName}</h2>
          <p className="mt-1 text-sm text-gray-600">{country.officialName}</p>

          <dl className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-2xl bg-white/70 p-3">
              <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.15em] text-gray-500">
                <MapPin className="h-3.5 w-3.5" aria-hidden />
                Capital
              </dt>
              <dd className="mt-1 font-medium text-gray-900">{country.capital}</dd>
            </div>

            <div className="rounded-2xl bg-white/70 p-3">
              <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.15em] text-gray-500">
                <Users className="h-3.5 w-3.5" aria-hidden />
                Population
              </dt>
              <dd className="mt-1 font-medium text-gray-900">
                {formatPopulation(country.population)}
              </dd>
            </div>

            <div className="rounded-2xl bg-white/70 p-3">
              <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.15em] text-gray-500">
                <Globe2 className="h-3.5 w-3.5" aria-hidden />
                Currencies
              </dt>
              <dd className="mt-1 text-sm font-medium text-gray-900">{currencyText}</dd>
            </div>

            <div className="rounded-2xl bg-white/70 p-3 sm:col-span-2 lg:col-span-3">
              <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.15em] text-gray-500">
                <Languages className="h-3.5 w-3.5" aria-hidden />
                Languages
              </dt>
              <dd className="mt-1 text-sm font-medium text-gray-900">
                {country.languages.join(", ")}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
