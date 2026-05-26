"use client";

import { useEffect, useMemo, useState } from "react";
import type { LatLngBoundsExpression } from "leaflet";
import L from "leaflet";
import {
  MapContainer,
  Marker,
  Polygon,
  Popup,
  TileLayer,
  useMap,
} from "react-leaflet";
import { MapPin } from "lucide-react";
import geography from "@/data/sierra-leone-geography.json";
import "leaflet/dist/leaflet.css";

interface District {
  id: string;
  name: string;
  region: string;
  capital: string;
  summary: string;
  color: string;
  polygon: [number, number][];
}

interface City {
  id: string;
  name: string;
  districtId: string;
  type: string;
  population: number;
  coordinates: [number, number];
  description: string;
}

const districts = geography.districts as District[];
const cities = geography.cities as City[];

const defaultIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const capitalIcon = L.divIcon({
  className: "",
  html: `<div style="background:#dc2626;width:14px;height:14px;border-radius:50%;border:2px solid white;box-shadow:0 1px 4px rgba(0,0,0,.35)"></div>`,
  iconSize: [14, 14],
  iconAnchor: [7, 7],
});

function MapFocus({ bounds }: { bounds: LatLngBoundsExpression }) {
  const map = useMap();

  useEffect(() => {
    map.fitBounds(bounds, { padding: [24, 24], maxZoom: 9 });
  }, [map, bounds]);

  return null;
}

export default function SierraLeoneMap() {
  const [selectedDistrictId, setSelectedDistrictId] = useState<string | null>(
    null
  );
  const [hoveredDistrictId, setHoveredDistrictId] = useState<string | null>(
    null
  );

  const activeDistrictId = selectedDistrictId ?? hoveredDistrictId;

  const visibleCities = useMemo(() => {
    if (!selectedDistrictId) return cities;
    return cities.filter((c) => c.districtId === selectedDistrictId);
  }, [selectedDistrictId]);

  const selectedDistrict = districts.find((d) => d.id === selectedDistrictId);

  const bounds = useMemo((): L.LatLngBoundsExpression => {
    const allCoords = districts.flatMap((d) =>
      d.polygon.map(([lng, lat]) => [lat, lng] as [number, number])
    );
    return allCoords as L.LatLngBoundsExpression;
  }, []);

  return (
    <section
      aria-label="Sierra Leone interactive map"
      className="glass-panel rounded-[2rem] p-6 shadow-xl shadow-black/5"
    >
      <header className="mb-4">
        <h2 className="flex items-center gap-2 text-2xl font-semibold tracking-tight text-gray-900">
          <MapPin className="h-5 w-5 text-rose-600" aria-hidden />
          Sierra Leone — districts &amp; cities
        </h2>
        <p className="mt-1 text-sm text-gray-600">
          Click a district to highlight it and filter cities. Hover for a quick
          preview. Data covers all 16 districts and major urban centers.
        </p>
      </header>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="relative z-0 h-[420px] overflow-hidden rounded-2xl border border-white/80 lg:col-span-2">
          <MapContainer
            center={geography.center as [number, number]}
            zoom={geography.defaultZoom}
            className="h-full w-full"
            scrollWheelZoom
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <MapFocus bounds={bounds} />

            {districts.map((district) => {
              const positions = district.polygon.map(
                ([lng, lat]) => [lat, lng] as [number, number]
              );
              const isActive =
                activeDistrictId === null || activeDistrictId === district.id;

              return (
                <Polygon
                  key={district.id}
                  positions={positions}
                  pathOptions={{
                    color: district.color,
                    weight: selectedDistrictId === district.id ? 3 : 1.5,
                    fillColor: district.color,
                    fillOpacity: isActive ? 0.45 : 0.08,
                  }}
                  eventHandlers={{
                    mouseover: () => setHoveredDistrictId(district.id),
                    mouseout: () => setHoveredDistrictId(null),
                    click: () =>
                      setSelectedDistrictId((prev) =>
                        prev === district.id ? null : district.id
                      ),
                  }}
                >
                  <Popup>
                    <strong>{district.name}</strong>
                    <br />
                    <span className="text-xs text-slate-600">
                      {district.region} · Capital: {district.capital}
                    </span>
                    <p className="mt-1 text-xs">{district.summary}</p>
                  </Popup>
                </Polygon>
              );
            })}

            {visibleCities.map((city) => (
              <Marker
                key={city.id}
                position={city.coordinates}
                icon={city.type === "capital" ? capitalIcon : defaultIcon}
              >
                <Popup>
                  <strong>{city.name}</strong>
                  {city.type === "capital" && " ★ Capital"}
                  <br />
                  <span className="text-xs text-slate-600">
                    Pop. ~{city.population.toLocaleString()}
                  </span>
                  <p className="mt-1 text-xs">{city.description}</p>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>

        <aside className="flex flex-col gap-3">
          {selectedDistrict ? (
            <div
              className="rounded-xl border p-4"
              style={{
                borderColor: selectedDistrict.color,
                backgroundColor: `${selectedDistrict.color}14`,
              }}
            >
              <h3 className="font-bold text-gray-900">{selectedDistrict.name}</h3>
              <p className="text-xs font-medium text-gray-500">
                {selectedDistrict.region}
              </p>
              <p className="mt-2 text-sm text-gray-700">
                {selectedDistrict.summary}
              </p>
              <p className="mt-2 text-xs text-gray-600">
                District capital: <strong>{selectedDistrict.capital}</strong>
              </p>
              <button
                type="button"
                onClick={() => setSelectedDistrictId(null)}
                className="mt-3 text-xs font-medium text-emerald-700 hover:underline"
              >
                Show all districts
              </button>
            </div>
          ) : (
            <div className="rounded-2xl border border-white/80 bg-white/70 p-4 text-sm text-gray-600">
              Select a colored district on the map to see details and filter
              city markers.
            </div>
          )}

          <div className="max-h-56 overflow-y-auto rounded-2xl border border-white/80 bg-white/75">
            <p className="sticky top-0 bg-white px-3 py-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
              Cities {selectedDistrict ? `in ${selectedDistrict.name}` : ""} (
              {visibleCities.length})
            </p>
            <ul className="divide-y divide-gray-100">
              {visibleCities.map((city) => (
                <li key={city.id} className="px-3 py-2 text-sm">
                  <span className="font-medium text-gray-900">{city.name}</span>
                  <span className="ml-1 text-xs text-gray-500">
                    {city.type === "capital" ? "· Capital" : ""}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="max-h-40 overflow-y-auto rounded-2xl border border-white/80 bg-white/75">
            <p className="sticky top-0 bg-white px-3 py-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
              All districts ({districts.length})
            </p>
            <ul className="divide-y divide-gray-100">
              {districts.map((d) => (
                <li key={d.id}>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedDistrictId((prev) =>
                        prev === d.id ? null : d.id
                      )
                    }
                    className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-gray-50"
                  >
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: d.color }}
                      aria-hidden
                    />
                    {d.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </section>
  );
}
