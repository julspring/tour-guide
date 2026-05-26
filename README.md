# TouristGuide

A Next.js travel research dashboard that aggregates country facts, live weather, and regional cuisine from public APIs.

## Features

- Unified country search (REST Countries API)
- Country information card with flag, capital, population, languages, and currencies
- Live weather at country center coordinates (Open-Meteo)
- Regional culinary explorer with demonym, region, and global fallbacks (TheMealDB)
- Loading skeletons and responsive layout

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Sierra Leone database

Country facts and curated cuisine for Sierra Leone live in `src/data/countries/sierra-leone.json`. The app loads this file first when you search for Sierra Leone (or `SL` / `SLE`), then fetches live weather from Open-Meteo.

Refresh country facts from REST Countries (meals are kept):

```bash
npm run seed:sierra-leone
```

Edit `meals` in that JSON file to add or update dishes, names, images, and descriptions.

## Currency exchange (Frankfurter)

Live ECB reference rates from [Frankfurter](https://www.frankfurter.app) appear on the dashboard after a country search. Choose a base currency, enter an amount, and view converted values. Sierra Leone Leone (SLE) is not on Frankfurter; USD/EUR/GBP and other listed currencies are supported.

## Sierra Leone map

When Sierra Leone is selected, an interactive Leaflet map shows all **16 districts** and **15 major cities**. Click a district to filter cities; use the sidebar list for quick navigation. Geography data lives in `src/data/sierra-leone-geography.json`.

## Deploy on Vercel

Push to GitHub and import the repository in [Vercel](https://vercel.com). No environment variables are required for the public APIs used in v1.

## Tech stack

- Next.js (App Router)
- TypeScript
- Tailwind CSS
- Lucide React
