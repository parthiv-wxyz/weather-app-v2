import { TemperatureUnit } from "./types";

export type WeatherKind =
  | "clear"
  | "night"
  | "partly-cloudy"
  | "partly-cloudy-night"
  | "cloudy"
  | "rain"
  | "storm"
  | "snow"
  | "fog";

export function convertTemp(tempC: number, unit: TemperatureUnit): number {
  if (unit === "F") {
    return Math.round((tempC * 9) / 5 + 32);
  }
  return Math.round(tempC);
}

export function formatSpeed(kph: number, unit: TemperatureUnit): string {
  if (unit === "F") {
    return `${Math.round(kph * 0.621371)} mph`;
  }
  return `${Math.round(kph)} km/h`;
}

export function getWeatherKind(
  description = "",
  wmoCode?: number,
  isDay = true,
): WeatherKind {
  if (typeof wmoCode === "number") {
    if (wmoCode === 0) return isDay ? "clear" : "night";
    if (wmoCode <= 2) return isDay ? "partly-cloudy" : "partly-cloudy-night";
    if (wmoCode === 3) return "cloudy";
    if (wmoCode === 45 || wmoCode === 48) return "fog";
    if ((wmoCode >= 51 && wmoCode <= 67) || (wmoCode >= 80 && wmoCode <= 82)) {
      return "rain";
    }
    if ((wmoCode >= 71 && wmoCode <= 77) || wmoCode === 85 || wmoCode === 86) {
      return "snow";
    }
    if (wmoCode >= 95) return "storm";
  }

  const text = description.toLowerCase();
  if (text.includes("thunder") || text.includes("storm")) return "storm";
  if (
    text.includes("snow") ||
    text.includes("sleet") ||
    text.includes("blizzard") ||
    text.includes("ice")
  ) {
    return "snow";
  }
  if (
    text.includes("rain") ||
    text.includes("drizzle") ||
    text.includes("shower")
  ) {
    return "rain";
  }
  if (text.includes("fog") || text.includes("mist") || text.includes("haze")) {
    return "fog";
  }
  if (text.includes("partly") || text.includes("scattered")) {
    return isDay ? "partly-cloudy" : "partly-cloudy-night";
  }
  if (text.includes("cloud") || text.includes("overcast")) {
    return "cloudy";
  }
  return isDay ? "clear" : "night";
}

export function getAtmosphereTheme(kind: WeatherKind) {
  switch (kind) {
    case "clear":
      return {
        primaryGlow: "from-amber-400/25 via-sky-500/20 to-transparent",
        secondaryGlow: "from-cyan-400/20 via-blue-600/15 to-transparent",
        accentText: "text-amber-300",
        pillBg: "bg-amber-400/15 border-amber-300/25 text-amber-200",
      };
    case "night":
    case "partly-cloudy-night":
      return {
        primaryGlow: "from-indigo-500/25 via-violet-600/15 to-transparent",
        secondaryGlow: "from-sky-500/15 via-slate-800/20 to-transparent",
        accentText: "text-indigo-300",
        pillBg: "bg-indigo-400/15 border-indigo-300/25 text-indigo-200",
      };
    case "rain":
      return {
        primaryGlow: "from-cyan-500/20 via-blue-600/20 to-transparent",
        secondaryGlow: "from-teal-500/15 via-slate-700/20 to-transparent",
        accentText: "text-cyan-300",
        pillBg: "bg-cyan-400/15 border-cyan-300/25 text-cyan-200",
      };
    case "storm":
      return {
        primaryGlow: "from-violet-500/25 via-slate-700/25 to-transparent",
        secondaryGlow: "from-amber-400/15 via-indigo-900/20 to-transparent",
        accentText: "text-violet-300",
        pillBg: "bg-violet-400/15 border-violet-300/25 text-violet-200",
      };
    case "snow":
      return {
        primaryGlow: "from-sky-300/25 via-indigo-400/15 to-transparent",
        secondaryGlow: "from-slate-300/15 via-cyan-500/15 to-transparent",
        accentText: "text-sky-200",
        pillBg: "bg-sky-300/15 border-sky-200/25 text-sky-100",
      };
    case "partly-cloudy":
    case "cloudy":
    case "fog":
    default:
      return {
        primaryGlow: "from-sky-400/20 via-slate-500/20 to-transparent",
        secondaryGlow: "from-blue-500/15 via-indigo-500/15 to-transparent",
        accentText: "text-sky-300",
        pillBg: "bg-sky-400/15 border-sky-300/25 text-sky-200",
      };
  }
}

export function getUvMeta(uv?: number) {
  if (uv === undefined || uv === null) {
    return { label: "N/A", badgeClass: "bg-white/10 text-slate-300" };
  }
  if (uv <= 2) {
    return {
      label: "Low",
      badgeClass: "bg-emerald-500/20 text-emerald-300 border-emerald-400/25",
    };
  }
  if (uv <= 5) {
    return {
      label: "Moderate",
      badgeClass: "bg-amber-500/20 text-amber-300 border-amber-400/25",
    };
  }
  if (uv <= 7) {
    return {
      label: "High",
      badgeClass: "bg-orange-500/20 text-orange-300 border-orange-400/25",
    };
  }
  if (uv <= 10) {
    return {
      label: "Very High",
      badgeClass: "bg-rose-500/20 text-rose-300 border-rose-400/25",
    };
  }
  return {
    label: "Extreme",
    badgeClass: "bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-400/25",
  };
}

export function getAirQualityMeta(
  epaIndex?: number | null,
  pm25?: number | null,
) {
  if (epaIndex) {
    const map: Record<number, { label: string; badgeClass: string }> = {
      1: {
        label: "Good",
        badgeClass: "bg-emerald-500/20 text-emerald-300 border-emerald-400/25",
      },
      2: {
        label: "Moderate",
        badgeClass: "bg-amber-500/20 text-amber-300 border-amber-400/25",
      },
      3: {
        label: "Sensitive",
        badgeClass: "bg-orange-500/20 text-orange-300 border-orange-400/25",
      },
      4: {
        label: "Unhealthy",
        badgeClass: "bg-rose-500/20 text-rose-300 border-rose-400/25",
      },
      5: {
        label: "Very Unhealthy",
        badgeClass: "bg-purple-500/20 text-purple-300 border-purple-400/25",
      },
      6: {
        label: "Hazardous",
        badgeClass: "bg-red-500/25 text-red-200 border-red-400/30",
      },
    };
    const meta = map[epaIndex] ?? {
      label: "Moderate",
      badgeClass: "bg-white/10 text-slate-300",
    };
    return {
      ...meta,
      valueText:
        pm25 !== null && pm25 !== undefined
          ? `${pm25} µg/m³`
          : `EPA ${epaIndex}`,
    };
  }
  if (pm25 !== null && pm25 !== undefined) {
    const label = pm25 <= 12 ? "Good" : pm25 <= 35 ? "Moderate" : "Elevated";
    const badgeClass =
      pm25 <= 12
        ? "bg-emerald-500/20 text-emerald-300 border-emerald-400/25"
        : pm25 <= 35
          ? "bg-amber-500/20 text-amber-300 border-amber-400/25"
          : "bg-rose-500/20 text-rose-300 border-rose-400/25";
    return { label, valueText: `${pm25} µg/m³`, badgeClass };
  }
  return {
    label: "Unavailable",
    valueText: "—",
    badgeClass: "bg-white/10 text-slate-400 border-white/10",
  };
}

export function formatDayLabel(
  dateStr: string,
  index: number,
): { day: string; shortDate: string } {
  const parsed = new Date(`${dateStr}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return { day: dateStr, shortDate: "" };
  }
  const shortDate = parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
  if (index === 0) return { day: "Today", shortDate };
  if (index === 1) return { day: "Tomorrow", shortDate };
  return {
    day: parsed.toLocaleDateString("en-US", { weekday: "short" }),
    shortDate,
  };
}

export function formatHourLabel(isoTime: string, index: number): string {
  if (index === 0) return "Now";
  const timePart = isoTime.split("T")[1];
  if (!timePart) return isoTime;
  const hour = Number(timePart.split(":")[0]);
  if (Number.isNaN(hour)) return timePart;
  const suffix = hour >= 12 ? "PM" : "AM";
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12} ${suffix}`;
}
