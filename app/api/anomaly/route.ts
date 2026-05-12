import { NextResponse } from "next/server";
import { getPrefecture } from "@/lib/prefectures";

export const revalidate = 1800;

// Anomaly detection: compare today's forecast vs the same calendar day across past 5 years
// Open-Meteo archive API (free, no key)
export async function GET(req: Request) {
  const url = new URL(req.url);
  const prefId = url.searchParams.get("prefecture") ?? "tokyo";
  const pref = getPrefecture(prefId);
  if (!pref) return NextResponse.json({ error: "unknown prefecture" }, { status: 400 });

  const now = new Date();
  const month = now.getMonth() + 1;
  const day = now.getDate();

  // Build 5 years of historical days
  const years = [now.getFullYear() - 1, now.getFullYear() - 2, now.getFullYear() - 3, now.getFullYear() - 4, now.getFullYear() - 5];

  const archive = "https://archive-api.open-meteo.com/v1/archive";

  try {
    const historicalResults = await Promise.allSettled(
      years.map(async (y) => {
        const date = `${y}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
        const params = new URLSearchParams({
          latitude: pref.lat.toString(),
          longitude: pref.lon.toString(),
          start_date: date,
          end_date: date,
          daily: "temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max",
          timezone: "Asia/Tokyo",
        });
        const res = await fetch(`${archive}?${params.toString()}`, { next: { revalidate: 86400 } });
        if (!res.ok) throw new Error(`archive ${res.status}`);
        const data = await res.json();
        return {
          year: y,
          tempMax: data.daily?.temperature_2m_max?.[0] ?? null,
          tempMin: data.daily?.temperature_2m_min?.[0] ?? null,
          precipitation: data.daily?.precipitation_sum?.[0] ?? null,
          windMax: data.daily?.wind_speed_10m_max?.[0] ?? null,
        };
      })
    );

    const past = historicalResults
      .filter((r): r is PromiseFulfilledResult<{ year: number; tempMax: number | null; tempMin: number | null; precipitation: number | null; windMax: number | null }> => r.status === "fulfilled")
      .map((r) => r.value);

    // Current forecast
    const fcParams = new URLSearchParams({
      latitude: pref.lat.toString(),
      longitude: pref.lon.toString(),
      daily: "temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max",
      timezone: "Asia/Tokyo",
      forecast_days: "1",
    });
    const fcRes = await fetch(`https://api.open-meteo.com/v1/forecast?${fcParams.toString()}`, { next: { revalidate: 600 } });
    const fcData = await fcRes.json();
    const today = {
      tempMax: fcData.daily?.temperature_2m_max?.[0] ?? null,
      tempMin: fcData.daily?.temperature_2m_min?.[0] ?? null,
      precipitation: fcData.daily?.precipitation_sum?.[0] ?? null,
      windMax: fcData.daily?.wind_speed_10m_max?.[0] ?? null,
    };

    const mean = (key: "tempMax" | "tempMin" | "precipitation" | "windMax") => {
      const vals = past.map((p) => p[key]).filter((v): v is number => v !== null);
      if (vals.length === 0) return null;
      return vals.reduce((a, b) => a + b, 0) / vals.length;
    };
    const std = (key: "tempMax" | "tempMin" | "precipitation" | "windMax") => {
      const vals = past.map((p) => p[key]).filter((v): v is number => v !== null);
      if (vals.length < 2) return null;
      const m = vals.reduce((a, b) => a + b, 0) / vals.length;
      const v = vals.reduce((a, b) => a + (b - m) ** 2, 0) / vals.length;
      return Math.sqrt(v);
    };

    const series = past.map((p) => ({
      year: String(p.year),
      tempMax: p.tempMax,
      precipitation: p.precipitation,
      windMax: p.windMax,
    }));
    series.push({
      year: "今日",
      tempMax: today.tempMax,
      precipitation: today.precipitation,
      windMax: today.windMax,
    });

    const meanTemp = mean("tempMax");
    const stdTemp = std("tempMax");
    const meanPrecip = mean("precipitation");
    const meanWind = mean("windMax");

    const zScoreTemp = stdTemp && meanTemp !== null && today.tempMax !== null && stdTemp > 0
      ? (today.tempMax - meanTemp) / stdTemp : 0;

    const anomalies: string[] = [];
    if (Math.abs(zScoreTemp) >= 2) anomalies.push(`最高気温が過去5年平均から ${zScoreTemp.toFixed(1)}σ 乖離`);
    if (meanPrecip !== null && today.precipitation !== null && today.precipitation > meanPrecip * 2 && today.precipitation > 5) {
      anomalies.push(`降水量が過去5年平均の${(today.precipitation / Math.max(meanPrecip, 0.1)).toFixed(1)}倍`);
    }
    if (meanWind !== null && today.windMax !== null && meanWind > 0 && today.windMax > meanWind * 1.6) {
      anomalies.push(`最大風速が過去5年平均の${(today.windMax / meanWind).toFixed(1)}倍`);
    }

    return NextResponse.json({
      prefectureId: pref.id,
      series,
      summary: {
        meanTempMax: meanTemp,
        stdTempMax: stdTemp,
        zScoreTemp,
        meanPrecipitation: meanPrecip,
        meanWindMax: meanWind,
        today,
      },
      anomalies,
    });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 502 });
  }
}
