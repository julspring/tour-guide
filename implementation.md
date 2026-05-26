'use client';

import { useState, useEffect } from 'react';

// ============================================================================
// 1. TYPE DEFINITIONS
// ============================================================================

interface Country {
  name: { common: string; official: string };
  flags: { svg: string; png: string };
  capital?: string[];
  population: number;
  region: string;
  subregion: string;
  languages?: Record<string, string>;
  currencies?: Record<string, { name: string; symbol: string }>;
  latlng: [number, number];
  demonyms?: { eng?: { m: string } };
}

interface Weather {
  temperature: number;
  windspeed: number;
  weathercode: number;
}

interface Meal {
  strMeal: string;
  strMealThumb: string;
  idMeal: string;
}

// ============================================================================
// 2. API INTEGRATIONS WITH CUISINE FALLBACKS
// ============================================================================

async function fetchCountry(countryName: string): Promise<Country> {
  const res = await fetch(`https://restcountries.com/v3.1/name/${encodeURIComponent(countryName)}`);
  if (!res.ok) throw new Error('Country data could not be retrieved.');
  const data = await res.json();
  return data[0];
}

async function fetchWeather(lat: number, lng: number): Promise<Weather> {
  const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current_weather=true`);
  if (!res.ok) throw new Error('Weather data unavailable');
  const data = await res.json();
  return data.current_weather;
}

async function fetchMeals(demonym: string): Promise<Meal[]> {
  if (!demonym) return [];
  
  // Attempt 1: Fetch by Demonym area category
  try {
    const res = await fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?a=${encodeURIComponent(demonym)}`);
    const data = await res.json();
    if (data.meals && data.meals.length > 0) return data.meals;
  } catch (e) {
    console.log("Demonym fetch failed, trying fallback...");
  }

  // Attempt 2: PRD Requirement - Graceful Fallback to global/staple meals 
  // (Using "Rice" as an excellent cultural match for Sierra Leonean staples like Jollof or Plasas bases)
  const fallbackRes = await fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?i=rice`);
  const fallbackData = await fallbackRes.json();
  return fallbackData.meals || [];
}

// Helper to map Open-Meteo codes to descriptive text and weather icons
function getWeatherDetails(code: number) {
  if (code === 0) return { text: 'Clear Sky', icon: '☀️' };
  if (code <= 3) return { text: 'Partly Cloudy', icon: '⛅' };
  if (code <= 48) return { text: 'Foggy', icon: '🌫️' };
  if (code <= 67) return { text: 'Rainy', icon: '🌧️' };
  if (code <= 77) return { text: 'Snowy', icon: '❄️' };
  return { text: 'Thunderstorm', icon: '⛈️' };
}

// ============================================================================
// 3. UI COMPONENTS (SKELETONS & CARDS)
// ============================================================================

function SkeletonCard() {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 animate-pulse space-y-4">
      <div className="bg-gray-200 h-40 w-full rounded-lg"></div>
      <div className="h-6 bg-gray-200 rounded w-2/3"></div>
      <div className="space-y-2">
        <div className="h-4 bg-gray-200 rounded w-full"></div>
        <div className="h-4 bg-gray-200 rounded w-5/6"></div>
        <div className="h-4 bg-gray-200 rounded w-4/5"></div>
      </div>
    </div>
  );
}

function CountryCard({ country }: { country: Country }) {
  const languages = country.languages ? Object.values(country.languages).join(', ') : 'N/A';
  const currencies = country.currencies 
    ? Object.values(country.currencies).map(c => `${c.name} (${c.symbol})`).join(', ')
    : 'N/A';

  return (
    <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100 flex flex-col justify-between transform transition hover:scale-[1.01]">
      <div>
        <div className="w-full h-44 overflow-hidden rounded-lg mb-5 shadow-inner border border-gray-100">
          <img src={country.flags.svg} alt={`Flag of ${country.name.common}`} className="w-full h-full object-cover" />
        </div>
        <h2 className="text-2xl font-bold mb-1 text-gray-800 flex items-center gap-2">
          {country.name.common}
        </h2>
        <p className="text-xs text-gray-400 mb-4 font-mono">{country.subregion}</p>
        <div className="space-y-2.5 text-sm text-gray-600">
          <p><strong>Official Name:</strong> {country.name.official}</p>
          <p><strong>Capital:</strong> {country.capital?.[0] || 'N/A'}</p>
          <p><strong>Region:</strong> {country.region}</p>
          <p><strong>Population:</strong> {country.population.toLocaleString()}</p>
          <p><strong>Languages Spoken:</strong> {languages}</p>
          <p><strong>Currency:</strong> {currencies}</p>
        </div>
      </div>
    </div>
  );
}

function WeatherCard({ weather }: { weather: Weather }) {
  const details = getWeatherDetails(weather.weathercode);
  return (
    <div className="bg-gradient-to-br from-emerald-50 via-teal-50 to-blue-50 p-6 rounded-xl shadow-md border border-teal-100 flex flex-col items-center justify-center text-center">
      <span className="text-xs uppercase tracking-widest text-teal-700 font-bold mb-2">Live Forecast</span>
      <div className="text-6xl mb-2">{details.icon}</div>
      <div className="text-5xl font-black text-slate-800 tracking-tight mb-1">{weather.temperature}°C</div>
      <p className="text-sm font-semibold text-teal-800 mb-4">{details.text}</p>
      
      <div className="w-full bg-white/70 backdrop-blur-sm rounded-lg p-3 text-xs md:text-sm text-slate-700 flex justify-around shadow-sm border border-white">
        <div>
          <span className="block text-gray-400 text-[10px] uppercase font-bold">Wind Speed</span>
          <span className="font-semibold">💨 {weather.windspeed} km/h</span>
        </div>
      </div>
    </div>
  );
}

function MealCard({ meal }: { meal: Meal }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-all flex flex-col h-full group">
      <div className="w-full h-40 overflow-hidden bg-gray-100 relative">
        <img src={meal.strMealThumb} alt={meal.strMeal} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
      </div>
      <div className="p-4 flex-1 flex items-center bg-gradient-to-t from-gray-50/50">
        <h4 className="font-medium text-gray-800 text-sm line-clamp-2" title={meal.strMeal}>
          {meal.strMeal}
        </h4>
      </div>
    </div>
  );
}

// ============================================================================
// 4. MAIN APPLICATION CONTROLLER
// ============================================================================

export default function TouristGuide() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [country, setCountry] = useState<Country | null>(null);
  const [weather, setWeather] = useState<Weather | null>(null);
  const [meals, setMeals] = useState<Meal[]>([]);
  const [searchQuery, setSearchQuery] = useState('Sierra Leone');

  const executeSearch = async (targetCountry: string) => {
    setLoading(true);
    setError(null);

    try {
      // 1. Fetch Geopolitical base
      const countryData = await fetchCountry(targetCountry);
      setCountry(countryData);

      // 2. Extract telemetry coordinates & demonym
      const [lat, lng] = countryData.latlng;
      const demonym = countryData.demonyms?.eng?.m || '';

      // 3. Trigger secondary APIs asynchronously
      const [weatherData, mealsData] = await Promise.all([
        fetchWeather(lat, lng).catch(() => null),
        fetchMeals(demonym).catch(() => [])
      ]);

      if (weatherData) setWeather(weatherData);
      if (mealsData) setMeals(mealsData.slice(0, 6));

    } catch (err: any) {
      setError(err.message || 'An error occurred while finding the country.');
    } finally {
      setLoading(false);
    }
  };

  // Run automatically on load targeting Sierra Leone
  useEffect(() => {
    executeSearch('Sierra Leone');
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      executeSearch(searchQuery.trim());
    }
  };

  return (
    <main className="min-h-screen bg-slate-50/50 text-slate-800 antialiased p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        
        {/* Header Hero Section */}
        <header className="text-center mt-4 mb-8">
          <h1 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight mb-2 flex items-center justify-center gap-2">
            🇸🇱 TouristGuide
          </h1>
          <p className="text-xs md:text-sm text-slate-500 max-w-md mx-auto">
            Discover real-time climate tracking, geographic benchmarks, and regional recipes for world travel.
          </p>
        </header>

        {/* Dynamic Search Controller */}
        <form onSubmit={handleSearchSubmit} className="flex gap-2 w-full max-w-md mx-auto mb-8">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Explore another country..."
            className="flex-1 px-4 py-2 border border-slate-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white text-sm text-slate-900"
          />
          <button 
            type="submit"
            className="px-4 py-2 text-white bg-teal-600 font-semibold rounded-lg hover:bg-teal-700 transition shadow-sm text-sm"
          >
            Explore
          </button>
        </form>

        {/* Error Handling State */}
        {error && (
          <div className="bg-red-50 border border-red-100 text-red-700 text-sm font-medium px-4 py-3 rounded-lg max-w-md mx-auto text-center shadow-sm">
            ⚠️ {error}
          </div>
        )}

        {/* Main Content Layout Grid */}
        <div className="space-y-8">
          
          {/* Top Panel: Country Profile + Local Weather */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            {loading ? (
              <>
                <SkeletonCard />
                <SkeletonCard />
              </>
            ) : (
              <>
                {country && <CountryCard country={country} />}
                {weather && <WeatherCard weather={weather} />}
              </>
            )}
          </div>

          {/* Bottom Panel: Culinary Recipes Map */}
          <section className="pt-2">
            <h3 className="text-lg md:text-xl font-bold text-slate-900 mb-4 border-b border-slate-200/60 pb-2 flex items-center gap-2">
              🥣 Popular Regional Staple Dishes
            </h3>
            
            {loading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {[...Array(6)].map((_, idx) => (
                  <div key={idx} className="bg-white h-52 rounded-xl animate-pulse border border-slate-100 p-4 space-y-3">
                    <div className="bg-gray-200 h-32 rounded-lg"></div>
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  </div>
                ))}
              </div>
            ) : meals.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
                {meals.map((meal) => (
                  <MealCard key={meal.idMeal} meal={meal} />
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-400 italic text-center py-6">
                No recipes matched this geographical profile.
              </p>
            )}
          </section>

        </div>
      </div>
    </main>
  );
}