/**
 * Refreshes country facts in src/data/countries/sierra-leone.json from REST Countries.
 * Curated meals are preserved. Run: node scripts/seed-sierra-leone.mjs
 */
import { readFileSync, writeFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const dataPath = join(__dirname, "../src/data/countries/sierra-leone.json");

const existing = JSON.parse(readFileSync(dataPath, "utf-8"));

const res = await fetch(
  "https://restcountries.com/v3.1/name/Sierra%20Leone?fullText=false"
);
if (!res.ok) throw new Error(`REST Countries failed: ${res.status}`);
const [raw] = await res.json();

const [latitude, longitude] = raw.latlng ?? [8.5, -11.5];

const updated = {
  ...existing,
  country: {
    commonName: raw.name.common,
    officialName: raw.name.official,
    flagSvg: raw.flags.svg,
    capital: raw.capital?.[0] ?? "Freetown",
    population: raw.population,
    region: raw.region,
    subregion: raw.subregion ?? "Western Africa",
    languages: raw.languages ? Object.values(raw.languages) : ["English"],
    currencies: raw.currencies
      ? Object.values(raw.currencies).map((c) => ({
          name: c.name,
          symbol: c.symbol,
        }))
      : [{ name: "Leone", symbol: "Le" }],
    latitude,
    longitude,
    demonym: raw.demonyms?.eng?.m ?? "Sierra Leonean",
  },
  updatedAt: new Date().toISOString().slice(0, 10),
};

writeFileSync(dataPath, JSON.stringify(updated, null, 2) + "\n");
console.log("Updated", dataPath);
