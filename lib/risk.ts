import type { RiskAssessment, RiskLevel, WeatherSnapshot, Prefecture } from "./types";

// Heuristic risk scoring — combines precipitation, wind, gusts, anomaly factors
export function assessRisk(snap: WeatherSnapshot, pref: Prefecture): RiskAssessment {
  const triggers: string[] = [];
  let score = 0;

  // Precipitation now / forecast
  const max1hPrecip = Math.max(snap.precipitation, ...snap.forecast.map((f) => f.precipitation));
  if (max1hPrecip >= 50) {
    score += 55;
    triggers.push(`線状降水帯級の降水 (${max1hPrecip.toFixed(0)}mm/h)`);
  } else if (max1hPrecip >= 30) {
    score += 38;
    triggers.push(`非常に激しい雨 (${max1hPrecip.toFixed(0)}mm/h)`);
  } else if (max1hPrecip >= 15) {
    score += 22;
    triggers.push(`強い雨 (${max1hPrecip.toFixed(0)}mm/h)`);
  } else if (max1hPrecip >= 5) {
    score += 8;
    triggers.push(`まとまった雨 (${max1hPrecip.toFixed(0)}mm/h)`);
  }

  // Precipitation probability
  if (snap.precipitationProbabilityMax >= 85) {
    score += 10;
    triggers.push(`降水確率 ${snap.precipitationProbabilityMax}%`);
  }

  // Daily rainfall accumulation
  const todayPrecip = snap.daily[0]?.precipitationSum ?? 0;
  if (todayPrecip >= 100) {
    score += 25;
    triggers.push(`24時間累積雨量 ${todayPrecip.toFixed(0)}mm (大雨警報級)`);
  } else if (todayPrecip >= 50) {
    score += 15;
    triggers.push(`24時間累積雨量 ${todayPrecip.toFixed(0)}mm`);
  }

  // Wind
  const maxGust = Math.max(snap.windGusts, ...snap.forecast.map((f) => f.windSpeed * 1.5));
  if (maxGust >= 120) {
    score += 45;
    triggers.push(`猛烈な風 (突風 ${maxGust.toFixed(0)} km/h)`);
  } else if (maxGust >= 80) {
    score += 28;
    triggers.push(`非常に強い風 (突風 ${maxGust.toFixed(0)} km/h)`);
  } else if (maxGust >= 50) {
    score += 14;
    triggers.push(`強風 (突風 ${maxGust.toFixed(0)} km/h)`);
  }

  // Thunderstorm codes 95-99
  if (snap.weatherCode >= 95) {
    score += 18;
    triggers.push("雷雨発生中");
  }

  // Heavy snow
  if ([75, 86].includes(snap.weatherCode)) {
    score += 18;
    triggers.push("大雪");
  }

  // Heat index / humidity (heatstroke proxy)
  if (snap.apparentTemperature >= 35 && snap.humidity >= 60) {
    score += 12;
    triggers.push(`熱中症リスク (体感 ${snap.apparentTemperature.toFixed(1)}°C / 湿度 ${snap.humidity}%)`);
  }
  if (snap.apparentTemperature <= -10) {
    score += 10;
    triggers.push(`厳寒 (体感 ${snap.apparentTemperature.toFixed(1)}°C)`);
  }

  // Pressure deviation (rough proxy for storms)
  if (snap.pressure > 0 && snap.pressure < 990) {
    score += 8;
    triggers.push(`低気圧 (${snap.pressure.toFixed(0)} hPa)`);
  }

  // Okinawa / typhoon belt boost
  if (pref.id === "okinawa" && maxGust >= 60) {
    score += 6;
  }

  const level = scoreToLevel(score);
  const headline = buildHeadline(level, pref, triggers);

  return {
    prefectureId: pref.id,
    level,
    score: Math.min(100, Math.round(score)),
    triggers,
    headline,
  };
}

export function scoreToLevel(score: number): RiskLevel {
  if (score >= 75) return "emergency";
  if (score >= 50) return "warning";
  if (score >= 28) return "advisory";
  if (score >= 12) return "watch";
  return "calm";
}

export function levelMeta(level: RiskLevel): {
  ja: string;
  color: string;
  ringColor: string;
  bgClass: string;
  textClass: string;
  borderClass: string;
} {
  switch (level) {
    case "emergency":
      return {
        ja: "特別警報級",
        color: "#dc2626",
        ringColor: "rgba(220, 38, 38, 0.35)",
        bgClass: "bg-red-500/15",
        textClass: "text-red-400",
        borderClass: "border-red-500/40",
      };
    case "warning":
      return {
        ja: "警報級",
        color: "#f97316",
        ringColor: "rgba(249, 115, 22, 0.3)",
        bgClass: "bg-orange-500/15",
        textClass: "text-orange-400",
        borderClass: "border-orange-500/40",
      };
    case "advisory":
      return {
        ja: "注意報級",
        color: "#facc15",
        ringColor: "rgba(250, 204, 21, 0.3)",
        bgClass: "bg-yellow-500/12",
        textClass: "text-yellow-300",
        borderClass: "border-yellow-500/40",
      };
    case "watch":
      return {
        ja: "監視中",
        color: "#38bdf8",
        ringColor: "rgba(56, 189, 248, 0.3)",
        bgClass: "bg-sky-500/12",
        textClass: "text-sky-300",
        borderClass: "border-sky-500/40",
      };
    case "calm":
    default:
      return {
        ja: "平穏",
        color: "#22c55e",
        ringColor: "rgba(34, 197, 94, 0.25)",
        bgClass: "bg-emerald-500/10",
        textClass: "text-emerald-300",
        borderClass: "border-emerald-500/30",
      };
  }
}

function buildHeadline(level: RiskLevel, pref: Prefecture, triggers: string[]): string {
  if (level === "calm") return `${pref.nameJa}は概ね平穏`;
  if (triggers.length === 0) return `${pref.nameJa}で気象状況を監視中`;
  const top = triggers[0];
  switch (level) {
    case "emergency":
      return `${pref.nameJa}: ${top} — 重大な危険`;
    case "warning":
      return `${pref.nameJa}: ${top} を観測`;
    case "advisory":
      return `${pref.nameJa}: ${top}`;
    case "watch":
    default:
      return `${pref.nameJa}: ${top}`;
  }
}
