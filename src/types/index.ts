export interface CountryName {
  common: string;
  official: string;
}

export interface CountryCurrency {
  name: string;
  symbol: string;
}

export interface RestCountry {
  name: CountryName;
  capital?: string[];
  population: number;
  region: string;
  subregion?: string;
  flags: { svg: string; png: string };
  languages?: Record<string, string>;
  currencies?: Record<string, { name: string; symbol: string }>;
  latlng?: [number, number];
  demonyms?: Record<string, { f: string; m: string }>;
}

export interface CurrentWeather {
  temperature: number;
  windspeed: number;
  weathercode: number;
  time: string;
}

export interface OpenMeteoResponse {
  current_weather: CurrentWeather;
}

export interface MealSummary {
  idMeal: string;
  strMeal: string;
  strMealThumb: string;
  description?: string;
}

export interface MealDbFilterResponse {
  meals: MealSummary[] | null;
}

export interface MealDbRandomResponse {
  meals: MealSummary[];
}

export interface CountryData {
  commonName: string;
  officialName: string;
  flagSvg: string;
  capital: string;
  population: number;
  region: string;
  subregion?: string;
  languages: string[];
  currencies: CountryCurrency[];
  latitude: number;
  longitude: number;
  demonym: string;
}

export interface WeatherData {
  temperature: number;
  windspeed: number;
  weathercode: number;
}

export interface DashboardData {
  country: CountryData;
  weather: WeatherData | null;
  meals: MealSummary[];
  mealSource: "local" | "demonym" | "region" | "global";
}

export type FetchError = {
  type: "country" | "weather" | "meals";
  message: string;
};

export interface FrankfurterLatestResponse {
  amount: number;
  base: string;
  date: string;
  rates: Record<string, number>;
}
