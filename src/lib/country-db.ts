import sierraLeone from "@/data/countries/sierra-leone.json";
import type { CountryData, MealSummary } from "@/types";

export interface LocalCountryRecord {
  countryCode: string;
  aliases: string[];
  country: CountryData;
  meals: MealSummary[];
  sources: string[];
  updatedAt: string;
}

const LOCAL_COUNTRIES: LocalCountryRecord[] = [sierraLeone as LocalCountryRecord];

function normalizeQuery(query: string): string {
  return query.trim().toLowerCase();
}

export function getLocalCountryRecord(
  countryName: string
): LocalCountryRecord | null {
  const normalized = normalizeQuery(countryName);

  return (
    LOCAL_COUNTRIES.find(
      (record) =>
        record.aliases.some((alias) => alias === normalized) ||
        normalizeQuery(record.country.commonName) === normalized ||
        normalizeQuery(record.country.officialName) === normalized ||
        record.countryCode.toLowerCase() === normalized
    ) ?? null
  );
}

export function listLocalCountries(): Pick<
  LocalCountryRecord,
  "countryCode" | "country"
>[] {
  return LOCAL_COUNTRIES.map(({ countryCode, country }) => ({
    countryCode,
    country,
  }));
}
