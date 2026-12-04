"use client";

import { useState, useEffect } from "react";
import CityInput from "@/components/CityInput";
import WeatherCard from "@/components/WeatherCard";
import ForecastChart from "@/components/ForecastChart";
import Spinner from "@/components/Spinner";
import UnitToggle from "@/components/UnitToggle";
import { useWeather } from "@/hooks/useWeather";
import { TemperatureUnit } from "@/utils/types";
import { getAtmosphereTheme, getWeatherKind } from "@/utils/api";

const DEFAULT_CITIES = [
  "San Francisco",
  "London",
  "Tokyo",
  "New York",
  "Sydney",
];

export default function HomePage() {
  const [city, setCity] = useState("");
  const [resolvingLocation, setResolvingLocation] = useState(true);
  const [unit, setUnit] = useState<TemperatureUnit>("C");
  const [recentCities, setRecentCities] = useState<string[]>(DEFAULT_CITIES);
  const { data, loading, error, refetch } = useWeather(city);

  useEffect(() => {
    let cancelled = false;
    let fallbackCity = "San Francisco";

    try {
      const savedUnit = localStorage.getItem("atmos_unit");
      if (savedUnit === "C" || savedUnit === "F") {
        setUnit(savedUnit);
      }
      const savedCity = localStorage.getItem("atmos_last_city");
      if (savedCity) {
        fallbackCity = savedCity;
      }
      const savedRecent = localStorage.getItem("atmos_recent_cities");
      if (savedRecent) {
        const parsed = JSON.parse(savedRecent);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setRecentCities(parsed);
        }
      }
    } catch {
      // Ignore storage access errors
    }

    if (typeof navigator !== "undefined" && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          if (cancelled) return;
          const coords = `${pos.coords.latitude.toFixed(4)},${pos.coords.longitude.toFixed(4)}`;
          setCity((prev) => prev || coords);
          setResolvingLocation(false);
        },
        () => {
          if (cancelled) return;
          setCity((prev) => prev || fallbackCity);
          setResolvingLocation(false);
        },
        { enableHighAccuracy: true, timeout: 8000, maximumAge: 300000 },
      );
    } else {
      setCity(fallbackCity);
      setResolvingLocation(false);
    }

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("atmos_unit", unit);
    } catch {
      // Ignore storage access errors
    }
  }, [unit]);

  useEffect(() => {
    if (!data?.city) return;
    try {
      localStorage.setItem("atmos_last_city", data.city);
      setRecentCities((prev) => {
        const next = [
          data.city,
          ...prev.filter((c) => c.toLowerCase() !== data.city.toLowerCase()),
        ].slice(0, 6);
        localStorage.setItem("atmos_recent_cities", JSON.stringify(next));
        return next;
      });
    } catch {
      // Ignore storage access errors
    }
  }, [data?.city]);

  const weatherKind = data
    ? getWeatherKind(data.description, undefined, data.isDay ?? true)
    : "partly-cloudy";
  const atmosphere = getAtmosphereTheme(weatherKind);

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#060a14]">
      {/* Dynamic Ambient Background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div
          className={`absolute -top-48 left-1/4 h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-gradient-to-br ${atmosphere.primaryGlow} blur-[120px] transition-all duration-700`}
        />
        <div
          className={`absolute -bottom-48 right-1/4 h-[480px] w-[480px] translate-x-1/2 rounded-full bg-gradient-to-tl ${atmosphere.secondaryGlow} blur-[120px] transition-all duration-700`}
        />
        <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.03)_1px,transparent_1px)] [background-size:28px_28px]" />
      </div>

      <main className="relative mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 space-y-6">
        {/* Top Navigation & Controls */}
        <header className="flex flex-col gap-5">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/15 bg-gradient-to-br from-sky-400/25 to-indigo-500/25 shadow-inner">
                <svg
                  className="h-5 w-5 text-sky-300"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path
                    d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <div>
                <h1 className="text-lg font-semibold tracking-tight text-white">
                  Atmos
                </h1>
                <p className="text-xs text-slate-400">
                  Real-time atmospheric intelligence
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={refetch}
                disabled={loading}
                title="Refresh weather"
                aria-label="Refresh weather"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] text-slate-300 hover:bg-white/10 hover:text-white disabled:opacity-50 transition-colors cursor-pointer"
              >
                <svg
                  className={`h-4 w-4 ${loading ? "animate-spin text-sky-300" : ""}`}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M21 12a9 9 0 1 1-2.64-6.36" strokeLinecap="round" />
                  <path
                    d="M21 3v6h-6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
              <UnitToggle unit={unit} onChange={setUnit} />
            </div>
          </div>

          <CityInput
            city={city}
            activeCity={data?.city ?? city}
            setCity={(nextCity) => {
              setResolvingLocation(false);
              setCity(nextCity);
            }}
            quickCities={recentCities}
            loading={loading || resolvingLocation}
          />
        </header>

        {/* Error Banner */}
        {error && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200 backdrop-blur-xl"
          >
            <div className="flex items-center gap-2.5">
              <svg
                className="h-4 w-4 shrink-0 text-rose-300"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M12 8v4m0 4h.01" strokeLinecap="round" />
              </svg>
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={refetch}
              className="rounded-lg border border-rose-300/25 bg-rose-400/15 px-3 py-1 text-xs font-medium text-rose-100 hover:bg-rose-400/25 transition-colors cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {/* Main Content */}
        {(loading || resolvingLocation) && !data ? (
          <Spinner />
        ) : data ? (
          <div
            className={`grid grid-cols-1 gap-6 lg:grid-cols-12 transition-opacity duration-300 ${
              loading ? "opacity-70" : "opacity-100"
            }`}
          >
            <div className="lg:col-span-7">
              <WeatherCard data={data} unit={unit} />
            </div>
            <div className="lg:col-span-5">
              <ForecastChart forecast={data.forecast} unit={unit} />
            </div>
          </div>
        ) : null}
      </main>
    </div>
  );
}
