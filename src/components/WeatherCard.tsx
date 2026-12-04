"use client";

import { TemperatureUnit, WeatherData } from "@/utils/types";
import {
  convertTemp,
  formatHourLabel,
  formatSpeed,
  getAirQualityMeta,
  getAtmosphereTheme,
  getUvMeta,
  getWeatherKind,
} from "@/utils/api";
import WeatherIcon from "./WeatherIcon";

interface WeatherCardProps {
  data: WeatherData;
  unit?: TemperatureUnit;
}

function formatLocalTime(localtime?: string): string {
  if (!localtime) return "";
  const parts = localtime.split(" ");
  if (parts.length < 2) return localtime;
  const dateObj = new Date(`${parts[0]}T${parts[1]}`);
  if (Number.isNaN(dateObj.getTime())) return localtime;
  return dateObj.toLocaleString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function WeatherCard({ data, unit = "C" }: WeatherCardProps) {
  const kind = getWeatherKind(data.description, undefined, data.isDay ?? true);
  const theme = getAtmosphereTheme(kind);
  const uvMeta = getUvMeta(data.uv);
  const aqMeta = getAirQualityMeta(data.epaIndex, data.airQuality);

  const todayForecast = data.forecast?.[0];
  const highTemp = todayForecast
    ? convertTemp(todayForecast.temp_max, unit)
    : null;
  const lowTemp = todayForecast
    ? convertTemp(todayForecast.temp_min, unit)
    : null;

  return (
    <section className="space-y-5">
      {/* Main Hero Card */}
      <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-white/[0.06] p-6 sm:p-7 backdrop-blur-2xl shadow-[0_20px_60px_rgba(0,0,0,0.35)]">
        <div
          className={`pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-gradient-to-br ${theme.primaryGlow} blur-3xl`}
        />

        <div className="relative flex flex-col gap-6">
          {/* Header Row */}
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
                <span className="text-xs font-medium uppercase tracking-widest text-slate-400">
                  Live Conditions
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
                {data.city}
                <span className="font-normal text-slate-400">
                  {data.region && data.region !== data.city
                    ? `, ${data.region}`
                    : ""}
                  {data.country ? ` · ${data.country}` : ""}
                </span>
              </h2>
              {data.localtime && (
                <p className="text-xs text-slate-400">
                  {formatLocalTime(data.localtime)}
                </p>
              )}
            </div>

            <div
              className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium ${theme.pillBg}`}
            >
              <span>{data.description}</span>
            </div>
          </div>

          {/* Temperature & Visual */}
          <div className="flex flex-wrap items-center justify-between gap-6 py-1">
            <div className="flex items-center gap-5">
              <div className="relative flex h-24 w-24 items-center justify-center rounded-3xl border border-white/10 bg-white/[0.05] shadow-inner">
                <WeatherIcon
                  kind={kind}
                  className="h-20 w-20 drop-shadow-[0_8px_16px_rgba(0,0,0,0.3)]"
                />
              </div>

              <div>
                <div className="flex items-start">
                  <span className="text-6xl sm:text-7xl font-semibold tracking-tighter text-white tabular-nums leading-none">
                    {convertTemp(data.temp, unit)}
                  </span>
                  <span className="mt-1 text-2xl font-medium text-slate-400">
                    °{unit}
                  </span>
                </div>

                <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-slate-300">
                  {data.feelsLike !== undefined && (
                    <span>
                      Feels like{" "}
                      <strong className="font-semibold text-white tabular-nums">
                        {convertTemp(data.feelsLike, unit)}°
                      </strong>
                    </span>
                  )}
                  {highTemp !== null && lowTemp !== null && (
                    <span className="text-slate-400 tabular-nums">
                      H: <strong className="text-slate-200">{highTemp}°</strong>{" "}
                      · L:{" "}
                      <strong className="text-slate-200">{lowTemp}°</strong>
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Sunrise / Sunset Pill Card */}
            {(data.sunrise || data.sunset) && (
              <div className="flex items-center gap-5 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-slate-400">
                    <span className="text-amber-300">↑</span> Sunrise
                  </div>
                  <p className="text-sm font-medium text-white tabular-nums">
                    {data.sunrise || "—"}
                  </p>
                </div>
                <div className="h-8 w-px bg-white/10" />
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-slate-400">
                    <span className="text-orange-400">↓</span> Sunset
                  </div>
                  <p className="text-sm font-medium text-white tabular-nums">
                    {data.sunset || "—"}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* 24-Hour Forecast Strip */}
          {data.hourly && data.hourly.length > 0 && (
            <div className="space-y-2.5 pt-2">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Next 24 Hours
                </h3>
                <span className="text-[11px] text-slate-500">Scroll →</span>
              </div>
              <div className="flex gap-2.5 overflow-x-auto pb-1.5 scrollbar-thin">
                {data.hourly.map((hour, idx) => {
                  const hourNum = Number(
                    hour.time.split("T")[1]?.split(":")[0] ?? 12,
                  );
                  const hourIsDay = hourNum >= 6 && hourNum < 19;
                  const hourKind = getWeatherKind(
                    "",
                    hour.weatherCode,
                    hourIsDay,
                  );
                  return (
                    <div
                      key={hour.time}
                      className={`flex min-w-[74px] flex-col items-center gap-1.5 rounded-2xl border px-3 py-2.5 transition-colors ${
                        idx === 0
                          ? "border-sky-400/40 bg-sky-400/15"
                          : "border-white/10 bg-white/[0.04] hover:bg-white/[0.08]"
                      }`}
                    >
                      <span className="text-[11px] font-medium text-slate-300 tabular-nums">
                        {formatHourLabel(hour.time, idx)}
                      </span>
                      <WeatherIcon kind={hourKind} className="h-8 w-8" />
                      <span className="text-sm font-semibold text-white tabular-nums">
                        {convertTemp(hour.temp, unit)}°
                      </span>
                      <span className="text-[10px] font-medium text-sky-300/90 tabular-nums min-h-[14px]">
                        {hour.precipitationProbability > 0
                          ? `${hour.precipitationProbability}%`
                          : ""}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bento Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
        <MetricTile
          label="Wind"
          value={formatSpeed(data.wind, unit)}
          sublabel={
            data.windDir ? `Direction ${data.windDir}` : "Surface speed"
          }
          icon={
            <svg
              className="h-4 w-4 text-sky-300"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path
                d="M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2"
                strokeLinecap="round"
              />
              <path d="M9.6 4.6A2 2 0 1 1 11 8H2" strokeLinecap="round" />
              <path d="M12.6 19.4A2 2 0 1 0 14 16H2" strokeLinecap="round" />
            </svg>
          }
        />

        <MetricTile
          label="Humidity"
          value={`${data.humidity}%`}
          sublabel={
            data.humidity > 75
              ? "Humid air"
              : data.humidity < 35
                ? "Dry air"
                : "Comfortable"
          }
          icon={
            <svg
              className="h-4 w-4 text-cyan-300"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
            </svg>
          }
        />

        <MetricTile
          label="UV Index"
          value={data.uv !== undefined ? data.uv.toFixed(1) : "—"}
          badge={uvMeta.label}
          badgeClass={uvMeta.badgeClass}
          icon={
            <svg
              className="h-4 w-4 text-amber-300"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="12" cy="12" r="4" />
              <path
                d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32l1.41-1.41"
                strokeLinecap="round"
              />
            </svg>
          }
        />

        <MetricTile
          label="Air Quality"
          value={aqMeta.valueText}
          badge={aqMeta.label}
          badgeClass={aqMeta.badgeClass}
          icon={
            <svg
              className="h-4 w-4 text-emerald-300"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M3 15a4 4 0 0 0 4 4h9a5 5 0 1 0-.1-9.999 5.002 5.002 0 1 0-9.78 2.096A4.001 4.001 0 0 0 3 15z" />
            </svg>
          }
        />

        <MetricTile
          label="Visibility"
          value={data.visibility !== undefined ? `${data.visibility} km` : "—"}
          sublabel={
            data.cloud !== undefined
              ? `${data.cloud}% cloud cover`
              : "Clear view"
          }
          icon={
            <svg
              className="h-4 w-4 text-indigo-300"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          }
        />

        <MetricTile
          label="Pressure"
          value={
            data.pressure !== undefined
              ? `${Math.round(data.pressure)} hPa`
              : "—"
          }
          sublabel="Barometric"
          icon={
            <svg
              className="h-4 w-4 text-violet-300"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M12 12l4-3" strokeLinecap="round" />
            </svg>
          }
        />
      </div>
    </section>
  );
}

function MetricTile({
  label,
  value,
  sublabel,
  badge,
  badgeClass,
  icon,
}: {
  label: string;
  value: string;
  sublabel?: string;
  badge?: string;
  badgeClass?: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-4 backdrop-blur-xl transition-colors hover:bg-white/[0.08]">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-slate-400">{label}</span>
        <div className="rounded-lg bg-white/[0.06] p-1.5">{icon}</div>
      </div>
      <div className="mt-2.5 flex items-baseline justify-between gap-2">
        <span className="text-xl font-semibold text-white tabular-nums">
          {value}
        </span>
        {badge && (
          <span
            className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${badgeClass ?? ""}`}
          >
            {badge}
          </span>
        )}
      </div>
      {sublabel && (
        <p className="mt-1 text-[11px] text-slate-400 truncate">{sublabel}</p>
      )}
    </div>
  );
}
