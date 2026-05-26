"use client";

import { Search } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

interface SearchBarProps {
  onSearch: (query: string) => void;
  isLoading?: boolean;
}

const DEBOUNCE_MS = 400;

export default function SearchBar({ onSearch, isLoading }: SearchBarProps) {
  const [value, setValue] = useState("");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const scheduleSearch = useCallback(
    (query: string) => {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        const trimmed = query.trim();
        if (trimmed.length >= 2) onSearch(trimmed);
      }, DEBOUNCE_MS);
    },
    [onSearch]
  );

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (timerRef.current) clearTimeout(timerRef.current);
    const trimmed = value.trim();
    if (trimmed) onSearch(trimmed);
  };

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <label htmlFor="country-search" className="sr-only">
        Search for a country
      </label>
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-500"
          aria-hidden
        />
        <input
          id="country-search"
          type="search"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            scheduleSearch(e.target.value);
          }}
          placeholder="Search a destination (e.g. France, Japan, Zambia)"
          disabled={isLoading}
          className="w-full rounded-full border border-white/70 bg-white/80 py-4 pl-13 pr-4 text-base text-gray-900 shadow-sm outline-none transition focus:border-lime-300 focus:ring-2 focus:ring-lime-200 disabled:opacity-60"
          autoComplete="off"
        />
      </div>
      <p className="mt-3 text-sm text-gray-600">
        Type at least 2 characters or press Enter to explore.
      </p>
    </form>
  );
}
