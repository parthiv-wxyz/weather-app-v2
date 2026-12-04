"use client";

import { useState, useMemo } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Filler,
  Tooltip,
  Legend,
  ChartOptions,
  ScriptableContext,
} from "chart.js";
import { Line, Bar } from "react-chartjs-2";
import { DailyForecast, TemperatureUnit } from "@/utils/types";
import { convertTemp, formatDayLabel, getWeatherKind } from "@/utils/api";
import WeatherIcon from "./WeatherIcon";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Filler,
  Tooltip,
  Legend,
);

interface ForecastChartProps {
  forecast?: DailyForecast[];
  unit?: TemperatureUnit;
}

type ChartMetric = "temp" | "precipitation" | "wind" | "uv";

const METRIC_TABS: { id: ChartMetric; label: string }[] = [
  { id: "temp", label: "Temp" },
  { id: "precipitation", label: "Rain" },
  { id: "wind", label: "Wind" },
  { id: "uv", label: "UV" },
];

export default function ForecastChart({
  forecast,
  unit = "C",
}: ForecastChartProps) {
  const [metric, setMetric] = useState<ChartMetric>("temp");

  const days = useMemo(() => forecast ?? [], [forecast]);

  const { weekMin, weekMax } = useMemo(() => {
    if (days.length === 0) return { weekMin: 0, weekMax: 1 };
    const mins = days.map((d) => convertTemp(d.temp_min, unit));
    const maxs = days.map((d) => convertTemp(d.temp_max, unit));
    return {
      weekMin: Math.min(...mins),
      weekMax: Math.max(...maxs),
    };
  }, [days, unit]);

  if (days.length === 0) {
    return null;
  }

  const labels = days.map((d, i) => formatDayLabel(d.date, i).day);

  const lineOptions: ChartOptions<"line"> = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: "index",
      intersect: false,
    },
    plugins: {
      legend: {
        display: metric === "temp",
        position: "top",
        align: "end",
        labels: {
          color: "#cbd5e1",
          boxWidth: 8,
          boxHeight: 8,
          usePointStyle: true,
          pointStyle: "circle",
          font: { size: 11 },
        },
      },
      tooltip: {
        backgroundColor: "rgba(15, 23, 42, 0.92)",
        titleColor: "#f8fafc",
        bodyColor: "#cbd5e1",
        borderColor: "rgba(255, 255, 255, 0.14)",
        borderWidth: 1,
        padding: 10,
        cornerRadius: 10,
        displayColors: true,
      },
    },
    scales: {
      x: {
        grid: { display: false },
        border: { display: false },
        ticks: { color: "#94a3b8", font: { size: 11 } },
      },
      y: {
        grid: {
          color: "rgba(255, 255, 255, 0.06)",
        },
        border: { display: false },
        ticks: {
          color: "#94a3b8",
          font: { size: 11 },
          callback: (val) => {
            if (metric === "temp") return `${val}°`;
            if (metric === "wind") return `${val}`;
            return `${val}`;
          },
        },
      },
    },
  };

  const barOptions: ChartOptions<"bar"> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: "rgba(15, 23, 42, 0.92)",
        titleColor: "#f8fafc",
        bodyColor: "#cbd5e1",
        borderColor: "rgba(255, 255, 255, 0.14)",
        borderWidth: 1,
        padding: 10,
        cornerRadius: 10,
      },
    },
    scales: {
      x: {
        grid: { display: false },
        border: { display: false },
        ticks: { color: "#94a3b8", font: { size: 11 } },
      },
      y: {
        beginAtZero: true,
        grid: { color: "rgba(255, 255, 255, 0.06)" },
        border: { display: false },
        ticks: { color: "#94a3b8", font: { size: 11 } },
      },
    },
  };

  const tempData = {
    labels,
    datasets: [
      {
        label: `High (°${unit})`,
        data: days.map((d) => convertTemp(d.temp_max, unit)),
        borderColor: "#fb923c",
        backgroundColor: (context: ScriptableContext<"line">) => {
          const chart = context.chart;
          const { ctx, chartArea } = chart;
          if (!chartArea) return "rgba(251, 146, 60, 0.2)";
          const gradient = ctx.createLinearGradient(
            0,
            chartArea.top,
            0,
            chartArea.bottom,
          );
          gradient.addColorStop(0, "rgba(251, 146, 60, 0.35)");
          gradient.addColorStop(1, "rgba(251, 146, 60, 0.0)");
          return gradient;
        },
        fill: true,
        tension: 0.4,
        borderWidth: 2.5,
        pointRadius: 3,
        pointHoverRadius: 5,
        pointBackgroundColor: "#fb923c",
      },
      {
        label: `Low (°${unit})`,
        data: days.map((d) => convertTemp(d.temp_min, unit)),
        borderColor: "#38bdf8",
        backgroundColor: (context: ScriptableContext<"line">) => {
          const chart = context.chart;
          const { ctx, chartArea } = chart;
          if (!chartArea) return "rgba(56, 189, 248, 0.15)";
          const gradient = ctx.createLinearGradient(
            0,
            chartArea.top,
            0,
            chartArea.bottom,
          );
          gradient.addColorStop(0, "rgba(56, 189, 248, 0.24)");
          gradient.addColorStop(1, "rgba(56, 189, 248, 0.0)");
          return gradient;
        },
        fill: true,
        tension: 0.4,
        borderWidth: 2.5,
        pointRadius: 3,
        pointHoverRadius: 5,
        pointBackgroundColor: "#38bdf8",
      },
    ],
  };

  const windData = {
    labels,
    datasets: [
      {
        label: unit === "F" ? "Max Wind (mph)" : "Max Wind (km/h)",
        data: days.map((d) =>
          unit === "F" ? Math.round(d.wind * 0.621371) : Math.round(d.wind),
        ),
        borderColor: "#22d3ee",
        backgroundColor: "rgba(34, 211, 238, 0.18)",
        fill: true,
        tension: 0.4,
        borderWidth: 2.5,
        pointRadius: 3,
        pointBackgroundColor: "#22d3ee",
      },
    ],
  };

  const precipData = {
    labels,
    datasets: [
      {
        label: "Precipitation (mm)",
        data: days.map((d) => Number(d.precipitation.toFixed(1))),
        backgroundColor: "rgba(56, 189, 248, 0.65)",
        hoverBackgroundColor: "rgba(56, 189, 248, 0.9)",
        borderRadius: 8,
        borderSkipped: false,
      },
    ],
  };

  const uvData = {
    labels,
    datasets: [
      {
        label: "Max UV Index",
        data: days.map((d) => Number((d.uv ?? 0).toFixed(1))),
        backgroundColor: "rgba(251, 191, 36, 0.65)",
        hoverBackgroundColor: "rgba(251, 191, 36, 0.9)",
        borderRadius: 8,
        borderSkipped: false,
      },
    ],
  };

  const rangeSpan = Math.max(weekMax - weekMin, 1);

  return (
    <section className="rounded-3xl border border-white/15 bg-white/[0.06] p-6 backdrop-blur-2xl shadow-[0_20px_60px_rgba(0,0,0,0.35)] space-y-6">
      {/* Header + Metric Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-white">7-Day Outlook</h3>
          <p className="text-xs text-slate-400">
            Extended forecast trends &amp; daily range
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-white/10 bg-white/[0.04] p-1">
          {METRIC_TABS.map((tab) => {
            const active = metric === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMetric(tab.id)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-all cursor-pointer ${
                  active
                    ? "bg-white/15 text-white shadow-sm"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Chart Container */}
      <div className="h-52 w-full">
        {metric === "temp" && <Line data={tempData} options={lineOptions} />}
        {metric === "wind" && <Line data={windData} options={lineOptions} />}
        {metric === "precipitation" && (
          <Bar data={precipData} options={barOptions} />
        )}
        {metric === "uv" && <Bar data={uvData} options={barOptions} />}
      </div>

      {/* Daily Rows */}
      <div className="divide-y divide-white/[0.07] border-t border-white/10 pt-2">
        {days.map((day, i) => {
          const { day: dayName, shortDate } = formatDayLabel(day.date, i);
          const minT = convertTemp(day.temp_min, unit);
          const maxT = convertTemp(day.temp_max, unit);
          const leftPct = ((minT - weekMin) / rangeSpan) * 100;
          const widthPct = Math.max(((maxT - minT) / rangeSpan) * 100, 8);
          const iconKind = getWeatherKind("", day.weatherCode, true);

          return (
            <div
              key={day.date}
              className="grid grid-cols-[minmax(82px,1fr)_auto_auto_minmax(80px,1.2fr)_auto] items-center gap-3 py-2.5 text-sm"
            >
              <div className="min-w-0">
                <p className="font-medium text-white truncate">{dayName}</p>
                <p className="text-[11px] text-slate-400">{shortDate}</p>
              </div>

              <WeatherIcon kind={iconKind} className="h-7 w-7" />

              <span className="w-12 text-right text-[11px] font-medium text-sky-300/90 tabular-nums">
                {day.precipitation > 0.1
                  ? `${day.precipitation.toFixed(1)}mm`
                  : "—"}
              </span>

              {/* Normalized Range Bar */}
              <div className="flex items-center gap-2">
                <span className="w-7 text-right text-xs text-slate-400 tabular-nums">
                  {minT}°
                </span>
                <div className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="absolute top-0 h-full rounded-full bg-gradient-to-r from-sky-400 via-amber-300 to-orange-400"
                    style={{
                      left: `${Math.min(leftPct, 92)}%`,
                      width: `${Math.min(widthPct, 100 - Math.min(leftPct, 92))}%`,
                    }}
                  />
                </div>
                <span className="w-7 text-xs font-semibold text-white tabular-nums">
                  {maxT}°
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
