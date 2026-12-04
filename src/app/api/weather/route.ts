import { NextRequest, NextResponse } from 'next/server';
import { DailyForecast, HourlyForecast, WeatherData } from '@/utils/types';

function formatAstroTime(isoString?: string): string {
  if (!isoString) return '';
  const timePart = isoString.split('T')[1];
  if (!timePart) return isoString;
  const [hourStr, minuteStr] = timePart.split(':');
  const hour = Number(hourStr);
  if (Number.isNaN(hour)) return timePart;
  const suffix = hour >= 12 ? 'PM' : 'AM';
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
  localtime?: string
): HourlyForecast[] {
  const times = hourly?.time ?? [];
  if (times.length === 0) return [];

  const localHourKey = localtime
    ? localtime.replace(' ', 'T').slice(0, 13)
    : '';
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

function usAqiToEpaIndex(usAqi?: number | null): number | null {
  if (typeof usAqi !== 'number') return null;
  if (usAqi <= 50) return 1;
  if (usAqi <= 100) return 2;
  if (usAqi <= 150) return 3;
  if (usAqi <= 200) return 4;
  if (usAqi <= 300) return 5;
  return 6;
}

function inferIsDay(isDayValue: unknown, localtime?: string): boolean {
  if (typeof isDayValue === 'string') {
    return isDayValue.toLowerCase() === 'yes';
  }
  if (typeof isDayValue === 'number') {
    return isDayValue === 1;
  }
  const timePart = localtime?.split(' ')[1];
  const hour = timePart ? Number(timePart.split(':')[0]) : NaN;
  if (!Number.isNaN(hour)) {
    return hour >= 6 && hour < 19;
  }
  return true;
}

interface WeatherstackResponse {
  success?: boolean;
  error?: {
    code?: number;
    type?: string;
    info?: string;
  };
  location?: {
    name: string;
    region?: string;
    country: string;
    lat: string | number;
    lon: string | number;
    localtime?: string;
  };
  current?: {
    temperature: number;
    feelslike?: number;
    weather_descriptions?: string[];
    weather_code?: number;
    is_day?: string | number;
    wind_speed: number;
    wind_dir?: string;
    humidity: number;
    pressure?: number;
    visibility?: number;
    cloudcover?: number;
    uv_index?: number;
  };
}

async function fetchWeatherstackCurrent(accessKey: string, city: string) {
  const query = `access_key=${encodeURIComponent(accessKey)}&query=${encodeURIComponent(city)}&units=m`;
  const endpoints = [
    `https://api.apilayer.net/weatherstack/current?${query}`,
    `https://api.weatherstack.com/current?${query}`,
    `http://api.weatherstack.com/current?${query}`,
  ];

  let lastRes: Response | null = null;
  let lastJson: WeatherstackResponse | null = null;

  for (const url of endpoints) {
    const res = await fetch(url, { cache: 'no-store' });
    const json = (await res.json()) as WeatherstackResponse;
    lastRes = res;
    lastJson = json;

    const errCode = json?.error?.code;
    // Retry next host only when the key belongs to the other Weatherstack host (101)
    // or HTTPS is restricted on a legacy free plan (105).
    if (errCode !== 101 && errCode !== 105) {
      return { res, json };
    }
  }

  return { res: lastRes!, json: lastJson };
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const city = searchParams.get('city')?.trim();
  if (!city) {
    return NextResponse.json({ error: 'City required' }, { status: 400 });
  }

  try {
    const accessKey =
      process.env.WEATHERSTACK_API_KEY || process.env.WEATHERAPI_KEY;
    if (!accessKey) {
      return NextResponse.json(
        { error: 'Weatherstack API key is not configured' },
        { status: 500 }
      );
    }

    const { res: weatherRes, json: weatherJson } =
      await fetchWeatherstackCurrent(accessKey, city);

    if (
      !weatherRes.ok ||
      weatherJson?.success === false ||
      weatherJson?.error ||
      !weatherJson?.location ||
      !weatherJson?.current
    ) {
      const message =
        weatherJson?.error?.info ||
        `Could not find weather for "${city}"`;
      const status =
        weatherJson?.error?.code === 615
          ? 404
          : weatherRes.status >= 400
            ? weatherRes.status
            : 400;
      return NextResponse.json({ error: message }, { status });
    }

    const lat = Number(weatherJson.location.lat);
    const lon = Number(weatherJson.location.lon);

    const forecastPromise =
      Number.isFinite(lat) && Number.isFinite(lon)
        ? fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,uv_index_max,windspeed_10m_max,sunrise,sunset,weathercode&hourly=temperature_2m,precipitation_probability,weathercode&forecast_days=7&timezone=auto`,
            { cache: 'no-store' }
          )
            .then((r) => (r.ok ? r.json() : null))
            .catch(() => null)
        : Promise.resolve(null);

    const aqPromise =
      Number.isFinite(lat) && Number.isFinite(lon)
        ? fetch(
            `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=pm2_5,us_aqi`,
            { signal: AbortSignal.timeout(3000), cache: 'no-store' }
          )
            .then((r) => (r.ok ? r.json() : null))
            .catch(() => null)
        : Promise.resolve(null);

    const [forecastJson, aqJson] = await Promise.all([
      forecastPromise,
      aqPromise,
    ]);

    const pm25: number | null =
      typeof aqJson?.current?.pm2_5 === 'number'
        ? Math.round(aqJson.current.pm2_5 * 10) / 10
        : null;
    const epaIndex = usAqiToEpaIndex(aqJson?.current?.us_aqi);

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
      weatherJson.location.localtime
    );

    const description =
      Array.isArray(weatherJson.current.weather_descriptions) &&
      weatherJson.current.weather_descriptions.length > 0
        ? weatherJson.current.weather_descriptions[0]
        : 'Clear';

    const weatherData: WeatherData = {
      city: weatherJson.location.name,
      region: weatherJson.location.region || undefined,
      country: weatherJson.location.country,
      localtime: weatherJson.location.localtime,
      temp: weatherJson.current.temperature,
      feelsLike: weatherJson.current.feelslike,
      description,
      conditionCode: weatherJson.current.weather_code,
      isDay: inferIsDay(
        weatherJson.current.is_day,
        weatherJson.location.localtime
      ),
      sunrise: formatAstroTime(forecastJson?.daily?.sunrise?.[0]),
      sunset: formatAstroTime(forecastJson?.daily?.sunset?.[0]),
      wind: weatherJson.current.wind_speed,
      windDir: weatherJson.current.wind_dir,
      humidity: weatherJson.current.humidity,
      pressure: weatherJson.current.pressure,
      visibility: weatherJson.current.visibility,
      cloud: weatherJson.current.cloudcover,
      uv: forecastJson?.daily?.uv_index_max?.[0] ?? weatherJson.current.uv_index,
      airQuality: pm25,
      epaIndex,
      hourly,
      forecast,
    };

    return NextResponse.json(weatherData);
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: 'Failed to fetch weather' },
      { status: 500 }
    );
  }
}
