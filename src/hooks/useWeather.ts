"use client";

import { useState, useEffect, useCallback } from "react";
import { WeatherData } from "@/utils/types";

export const useWeather = (city: string) => {
  const [data, setData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const refetch = useCallback(() => {
    setRefreshTick((t) => t + 1);
  }, []);

  useEffect(() => {
    const trimmed = city.trim();
    if (!trimmed) return;

    const controller = new AbortController();
    setLoading(true);
    setError(null);

    fetch(`/api/weather?city=${encodeURIComponent(trimmed)}`, {
      signal: controller.signal,
    })
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok || json.error) {
          throw new Error(json.error || "Unable to load weather data");
        }
        return json as WeatherData;
      })
      .then((res) => {
        setData(res);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(
          err instanceof Error ? err.message : "Failed to fetch weather",
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [city, refreshTick]);

  return { data, loading, error, refetch };
};
