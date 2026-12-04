export type TemperatureUnit = "C" | "F";

export interface HourlyForecast {
  time: string;
  temp: number;
  precipitationProbability: number;
  weatherCode?: number;
}

export interface DailyForecast {
  date: string;
  temp_max: number;
  temp_min: number;
  precipitation: number;
  wind: number;
  uv?: number;
  weatherCode?: number;
}

export interface WeatherData {
  city: string;
  region?: string;
  country: string;
  localtime?: string;
  temp: number;
  feelsLike?: number;
  description: string;
  conditionCode?: number;
  isDay?: boolean;
  sunrise: string;
  sunset: string;
  wind: number;
  windDir?: string;
  humidity: number;
  pressure?: number;
  visibility?: number;
  cloud?: number;
  uv?: number;
  airQuality?: number | null;
  epaIndex?: number | null;
  hourly?: HourlyForecast[];
  forecast?: DailyForecast[];
}
