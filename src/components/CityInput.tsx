"use client";

import { FormEvent, useState, useEffect } from "react";

interface CityInputProps {
  city: string;
  activeCity?: string;
  setCity: (city: string) => void;
  quickCities: string[];
  loading?: boolean;
}

export default function CityInput({
  city,
  activeCity,
  setCity,
  quickCities,
  loading = false,
}: CityInputProps) {
  const [query, setQuery] = useState(city);
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);

  useEffect(() => {
    // Keep text input synced when a quick chip updates the selected city,
    // unless it's raw lat,lon coordinates from geolocation.
    if (!/^-?\d+(\.\d+)?,-?\d+(\.\d+)?$/.test(city)) {
      setQuery(city);
    }
  }, [city]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setGeoError(null);
    setCity(trimmed);
  };

  const handleUseLocation = () => {
    if (!navigator.geolocation) {
      setGeoError("Geolocation is not supported by your browser.");
      return;
    }
    setLocating(true);
    setGeoError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = `${pos.coords.latitude.toFixed(4)},${pos.coords.longitude.toFixed(4)}`;
        setCity(coords);
        setLocating(false);
      },
      () => {
        setGeoError("Location permission denied.");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 },
    );
  };

  return (
    <div className="w-full space-y-2.5">
      <form
        onSubmit={handleSubmit}
        className="group relative flex items-center gap-2 rounded-2xl border border-white/15 bg-white/[0.06] p-1.5 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.28)] transition-all focus-within:border-sky-400/50 focus-within:bg-white/[0.09] focus-within:shadow-[0_8px_36px_rgba(56,189,248,0.16)]"
      >
        <div className="pointer-events-none pl-3 text-slate-400 group-focus-within:text-sky-300 transition-colors">
          <svg
            className="h-4 w-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" strokeLinecap="round" />
          </svg>
        </div>

        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search city, region, or postal code..."
          aria-label="Search city"
          className="w-full bg-transparent py-2 text-sm text-white placeholder:text-slate-400 focus:outline-none"
        />

        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Clear search"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white transition-colors"
          >
            <svg
              className="h-3.5 w-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M18 6 6 18M6 6l12 12" strokeLinecap="round" />
            </svg>
          </button>
        )}

        <button
          type="button"
          onClick={handleUseLocation}
          disabled={locating || loading}
          title="Use current location"
          aria-label="Use current location"
          className="flex items-center justify-center rounded-xl border border-white/10 bg-white/[0.06] p-2 text-slate-300 hover:bg-white/15 hover:text-white disabled:opacity-50 transition-colors"
        >
          <svg
            className={`h-4 w-4 ${locating ? "animate-pulse text-sky-400" : ""}`}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M12 2v3m0 14v3M2 12h3m14 0h3" strokeLinecap="round" />
            <circle cx="12" cy="12" r="5" />
            <circle cx="12" cy="12" r="1.5" fill="currentColor" />
          </svg>
        </button>

        <button
          type="submit"
          disabled={loading || !query.trim()}
          className="rounded-xl bg-gradient-to-r from-sky-400 to-blue-500 px-4 py-2 text-xs font-semibold tracking-wide text-slate-950 shadow-sm hover:from-sky-300 hover:to-blue-400 disabled:opacity-50 transition-all cursor-pointer"
        >
          {loading ? "Loading" : "Search"}
        </button>
      </form>

      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-1 text-[11px] font-medium uppercase tracking-wider text-slate-400">
          Quick jump
        </span>
        {quickCities.map((item) => {
          const isActive =
            item.toLowerCase() === (activeCity ?? city).toLowerCase();
          return (
            <button
              key={item}
              type="button"
              onClick={() => {
                setGeoError(null);
                setQuery(item);
                setCity(item);
              }}
              className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-all cursor-pointer ${
                isActive
                  ? "border-sky-400/50 bg-sky-400/20 text-sky-200 shadow-[0_0_16px_rgba(56,189,248,0.2)]"
                  : "border-white/10 bg-white/[0.04] text-slate-300 hover:border-white/20 hover:bg-white/10 hover:text-white"
              }`}
            >
              {item}
            </button>
          );
        })}
        {geoError && (
          <span className="ml-auto text-xs text-rose-300">{geoError}</span>
        )}
      </div>
    </div>
  );
}
