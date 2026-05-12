import type { WeatherSnapshot, HourlyPoint, DailyPoint } from "./types";
import { describeWeather } from "./weatherCodes";

const BASE = "https://api.open-meteo.com/v1/forecast";

export async function fetchWeather(opts: {
  lat: number;
  lon: number;
  prefectureId: string;
}): Promise<WeatherSnapshot> {
  const params = new URLSearchParams({
    latitude: opts.lat.toString(),
    longitude: opts.lon.toString(),
    timezone: "Asia/Tokyo",
    current:
      "temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,weather_code,cloud_cover,pressure_msl,wind_speed_10m,wind_gusts_10m,uv_index",
    hourly:
      "temperature_2m,precipitation,precipitation_probability,wind_speed_10m,weather_code",
    daily:
      "temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max,weather_code,precipitation_probability_max",
    forecast_days: "7",
    forecast_hours: "24",
  });

  const url = `${BASE}?${params.toString()}`;
  const res = await fetch(url, { next: { revalidate: 300 } });
  if (!res.ok) {
    throw new Error(`Open-Meteo error ${res.status}`);
  }
  const data = await res.json();

  const current = data.current ?? {};
  const hourly = data.hourly ?? {};
  const daily = data.daily ?? {};

  const forecast: HourlyPoint[] = (hourly.time ?? []).slice(0, 24).map((t: string, i: number) => ({
    time: t,
    temperature: hourly.temperature_2m?.[i] ?? 0,
    precipitation: hourly.precipitation?.[i] ?? 0,
    precipitationProbability: hourly.precipitation_probability?.[i] ?? 0,
    windSpeed: hourly.wind_speed_10m?.[i] ?? 0,
    weatherCode: hourly.weather_code?.[i] ?? 0,
  }));

  const dailyPoints: DailyPoint[] = (daily.time ?? []).slice(0, 7).map((d: string, i: number) => ({
    date: d,
    tempMax: daily.temperature_2m_max?.[i] ?? 0,
    tempMin: daily.temperature_2m_min?.[i] ?? 0,
    precipitationSum: daily.precipitation_sum?.[i] ?? 0,
    windSpeedMax: daily.wind_speed_10m_max?.[i] ?? 0,
    weatherCode: daily.weather_code?.[i] ?? 0,
  }));

  const code = current.weather_code ?? 0;
  const precipProbMax = daily.precipitation_probability_max?.[0] ?? 0;

  return {
    prefectureId: opts.prefectureId,
    fetchedAt: new Date().toISOString(),
    temperature: current.temperature_2m ?? 0,
    apparentTemperature: current.apparent_temperature ?? 0,
    humidity: current.relative_humidity_2m ?? 0,
    precipitation: current.precipitation ?? 0,
    precipitationProbabilityMax: precipProbMax,
    windSpeed: current.wind_speed_10m ?? 0,
    windGusts: current.wind_gusts_10m ?? 0,
    weatherCode: code,
    conditionJa: describeWeather(code).ja,
    cloudCover: current.cloud_cover ?? 0,
    pressure: current.pressure_msl ?? 0,
    uvIndex: current.uv_index ?? 0,
    forecast,
    daily: dailyPoints,
  };
}
