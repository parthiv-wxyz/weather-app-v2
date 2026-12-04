import { NextRequest, NextResponse } from "next/server";
import { DailyForecast, HourlyForecast, WeatherData } from "@/utils/types";

function formatAstroTime(isoString?: string): string {
  if (!isoString) return "";
  const timePart = isoString.split("T")[1];
  if (!timePart) return isoString;
  const [hourStr, minuteStr] = timePart.split(":");
  const hour = Number(hourStr);
  if (Number.isNaN(hour)) return timePart;
  const suffix = hour >= 12 ? "PM" : "AM";
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12}:${minuteStr} ${suffix}`;
}

function buildHourlySlice(
  hourly:
    | {
        time?: string[];
        temperature_2m?: number[];
        precipitation_probability?: number[];
        weathercode?: number[];
      }
    | undefined,
  localtime?: string,
): HourlyForecast[] {
  const times = hourly?.time ?? [];
  if (times.length === 0) return [];

  const localHourKey = localtime
    ? localtime.replace(" ", "T").slice(0, 13)
    : "";
  let startIndex = localHourKey
    ? times.findIndex((t) => t.slice(0, 13) >= localHourKey)
    : 0;
  if (startIndex < 0) startIndex = 0;

  return times.slice(startIndex, startIndex + 24).map((time, idx) => {
    const i = startIndex + idx;
    return {
      time,
      temp: hourly?.temperature_2m?.[i] ?? 0,
      precipitationProbability: hourly?.precipitation_probability?.[i] ?? 0,
      weatherCode: hourly?.weathercode?.[i],
    };
  });
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const city = searchParams.get("city")?.trim();
  if (!city) {
    return NextResponse.json({ error: "City required" }, { status: 400 });
  }

  try {
    const weatherApiKey = process.env.WEATHERAPI_KEY;
    if (!weatherApiKey) {
      return NextResponse.json(
        { error: "Weather service API key is not configured" },
        { status: 500 },
      );
    }

    const weatherRes = await fetch(
      `https://api.weatherapi.com/v1/current.json?key=${weatherApiKey}&q=${encodeURIComponent(city)}&aqi=yes`,
      { cache: "no-store" },
    );
    const weatherJson = await weatherRes.json();

    if (!weatherRes.ok || weatherJson?.error || !weatherJson?.location) {
      const message =
        weatherJson?.error?.message || `Could not find weather for "${city}"`;
      return NextResponse.json(
        { error: message },
        { status: weatherRes.status === 400 ? 404 : weatherRes.status || 404 },
      );
    }

    const lat: number = weatherJson.location.lat;
    const lon: number = weatherJson.location.lon;

    const forecastPromise = fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,uv_index_max,windspeed_10m_max,sunrise,sunset,weathercode&hourly=temperature_2m,precipitation_probability,weathercode&forecast_days=7&timezone=auto`,
      { cache: "no-store" },
    )
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null);

    const aqPromise = fetch(
      `https://api.openaq.org/v2/latest?coordinates=${lat},${lon}&limit=1`,
      { signal: AbortSignal.timeout(2500), cache: "no-store" },
    )
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null);

    const [forecastJson, aqJson] = await Promise.all([
      forecastPromise,
      aqPromise,
    ]);

    const openAqValue: number | null =
      aqJson?.results?.[0]?.measurements?.[0]?.value ?? null;
    const weatherApiPm25: number | null =
      typeof weatherJson.current?.air_quality?.pm2_5 === "number"
        ? Math.round(weatherJson.current.air_quality.pm2_5 * 10) / 10
        : null;
    const epaIndex: number | null =
      weatherJson.current?.air_quality?.["us-epa-index"] ?? null;

    const forecast: DailyForecast[] =
      forecastJson?.daily?.time?.map((date: string, i: number) => ({
        date,
        temp_max: forecastJson.daily.temperature_2m_max[i],
        temp_min: forecastJson.daily.temperature_2m_min[i],
        precipitation: forecastJson.daily.precipitation_sum[i],
        wind: forecastJson.daily.windspeed_10m_max[i],
        uv: forecastJson.daily.uv_index_max[i],
        weatherCode: forecastJson.daily.weathercode?.[i],
      })) ?? [];

    const hourly = buildHourlySlice(
      forecastJson?.hourly,
      weatherJson.location.localtime,
    );

    const weatherData: WeatherData = {
      city: weatherJson.location.name,
      region: weatherJson.location.region || undefined,
      country: weatherJson.location.country,
      localtime: weatherJson.location.localtime,
      temp: weatherJson.current.temp_c,
      feelsLike: weatherJson.current.feelslike_c,
      description: weatherJson.current.condition.text,
      conditionCode: weatherJson.current.condition.code,
      isDay: weatherJson.current.is_day === 1,
      sunrise: formatAstroTime(forecastJson?.daily?.sunrise?.[0]),
      sunset: formatAstroTime(forecastJson?.daily?.sunset?.[0]),
      wind: weatherJson.current.wind_kph,
      windDir: weatherJson.current.wind_dir,
      humidity: weatherJson.current.humidity,
      pressure: weatherJson.current.pressure_mb,
      visibility: weatherJson.current.vis_km,
      cloud: weatherJson.current.cloud,
      uv: forecastJson?.daily?.uv_index_max?.[0] ?? weatherJson.current.uv,
      airQuality: openAqValue ?? weatherApiPm25,
      epaIndex,
      hourly,
      forecast,
    };

    return NextResponse.json(weatherData);
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Failed to fetch weather" },
      { status: 500 },
    );
  }
}
