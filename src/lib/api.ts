import { getLocalCountryRecord } from "@/lib/country-db";
import type {
  CountryData,
  DashboardData,
  MealDbFilterResponse,
  MealDbRandomResponse,
  MealSummary,
  OpenMeteoResponse,
  RestCountry,
  WeatherData,
} from "@/types";

const MEAL_LIMIT = 6;

const REGION_AREA_FALLBACKS: Record<string, string[]> = {
  Europe: ["British", "French", "Italian", "Spanish", "Greek"],
  Asia: ["Chinese", "Japanese", "Indian", "Thai", "Vietnamese"],
  Africa: ["Moroccan", "Egyptian", "Kenyan", "Tunisian"],
  Americas: ["American", "Mexican", "Jamaican", "Canadian"],
  Oceania: ["Australian"],
  Antarctic: ["British"],
};

const COUNTRY_AREA_OVERRIDES: Record<string, string> = {
  "United States": "American",
  "United Kingdom": "British",
  "South Korea": "Korean",
  "North Korea": "Korean",
  "Czech Republic": "Czech",
  "Czechia": "Czech",
  Russia: "Russian",
  Turkey: "Turkish",
  Netherlands: "Dutch",
  Philippines: "Filipino",
  Vietnam: "Vietnamese",
  Tunisia: "Tunisian",
  Morocco: "Moroccan",
  Egypt: "Egyptian",
  Kenya: "Kenyan",
  Malaysia: "Malaysian",
  Poland: "Polish",
  Portugal: "Portuguese",
  Croatia: "Croatian",
  Ireland: "Irish",
  Jamaica: "Jamaican",
};

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Request failed: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

function parseCountry(raw: RestCountry): CountryData {
  const [latitude, longitude] = raw.latlng ?? [0, 0];
  const demonym =
    raw.demonyms?.eng?.m ??
    raw.demonyms?.eng?.f ??
    raw.name.common;

  const languages = raw.languages
    ? Object.values(raw.languages)
    : ["—"];

  const currencies = raw.currencies
    ? Object.entries(raw.currencies).map(([, value]) => ({
        name: value.name,
        symbol: value.symbol,
      }))
    : [{ name: "—", symbol: "" }];

  return {
    commonName: raw.name.common,
    officialName: raw.name.official,
    flagSvg: raw.flags.svg,
    capital: raw.capital?.[0] ?? "—",
    population: raw.population,
    region: raw.region,
    languages,
    currencies,
    latitude,
    longitude,
    demonym,
  };
}

export async function fetchCountry(
  countryName: string
): Promise<CountryData> {
  const encoded = encodeURIComponent(countryName.trim());
  const countries = await fetchJson<RestCountry[]>(
    `https://restcountries.com/v3.1/name/${encoded}?fullText=false`
  );

  if (!countries?.length) {
    throw new Error("No country found for that search.");
  }

  const exact = countries.find(
    (c) =>
      c.name.common.toLowerCase() === countryName.trim().toLowerCase() ||
      c.name.official.toLowerCase() === countryName.trim().toLowerCase()
  );

  return parseCountry(exact ?? countries[0]);
}

export async function fetchWeather(
  latitude: number,
  longitude: number
): Promise<WeatherData> {
  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", String(latitude));
  url.searchParams.set("longitude", String(longitude));
  url.searchParams.set("current_weather", "true");

  const data = await fetchJson<OpenMeteoResponse>(url.toString());
  const { temperature, windspeed, weathercode } = data.current_weather;

  return { temperature, windspeed, weathercode };
}

function mealAreaCandidates(country: CountryData): string[] {
  const areas: string[] = [];

  const override = COUNTRY_AREA_OVERRIDES[country.commonName];
  if (override) areas.push(override);

  areas.push(country.demonym);

  const regionAreas = REGION_AREA_FALLBACKS[country.region] ?? [];
  areas.push(...regionAreas);

  return [...new Set(areas.filter(Boolean))];
}

async function fetchMealsByArea(area: string): Promise<MealSummary[]> {
  const data = await fetchJson<MealDbFilterResponse>(
    `https://www.themealdb.com/api/json/v1/1/filter.php?a=${encodeURIComponent(area)}`
  );

  if (!data.meals?.length) return [];
  return data.meals.slice(0, MEAL_LIMIT);
}

async function fetchRandomMeals(count: number): Promise<MealSummary[]> {
  const requests = Array.from({ length: count }, () =>
    fetchJson<MealDbRandomResponse>(
      "https://www.themealdb.com/api/json/v1/1/random.php"
    )
  );

  const results = await Promise.allSettled(requests);
  const meals: MealSummary[] = [];
  const seen = new Set<string>();

  for (const result of results) {
    if (result.status !== "fulfilled") continue;
    const meal = result.value.meals?.[0];
    if (!meal || seen.has(meal.idMeal)) continue;
    seen.add(meal.idMeal);
    meals.push({
      idMeal: meal.idMeal,
      strMeal: meal.strMeal,
      strMealThumb: meal.strMealThumb,
    });
  }

  return meals.slice(0, MEAL_LIMIT);
}

export async function fetchMeals(
  country: CountryData
): Promise<{ meals: MealSummary[]; source: DashboardData["mealSource"] }> {
  const candidates = mealAreaCandidates(country);

  for (const area of candidates) {
    const meals = await fetchMealsByArea(area);
    if (meals.length > 0) {
      return {
        meals,
        source: area === country.demonym ? "demonym" : "region",
      };
    }
  }

  const globalMeals = await fetchRandomMeals(MEAL_LIMIT);
  return { meals: globalMeals, source: "global" };
}

export async function fetchDashboard(
  countryName: string
): Promise<DashboardData> {
  const local = getLocalCountryRecord(countryName);

  if (local) {
    const weatherResult = await Promise.allSettled([
      fetchWeather(local.country.latitude, local.country.longitude),
    ]).then(([w]) => w);

    return {
      country: local.country,
      weather:
        weatherResult.status === "fulfilled" ? weatherResult.value : null,
      meals: local.meals.slice(0, MEAL_LIMIT),
      mealSource: "local",
    };
  }

  const country = await fetchCountry(countryName);

  const [weatherResult, mealsResult] = await Promise.allSettled([
    fetchWeather(country.latitude, country.longitude),
    fetchMeals(country),
  ]);

  return {
    country,
    weather: weatherResult.status === "fulfilled" ? weatherResult.value : null,
    meals:
      mealsResult.status === "fulfilled" ? mealsResult.value.meals : [],
    mealSource:
      mealsResult.status === "fulfilled"
        ? mealsResult.value.source
        : "global",
  };
}
