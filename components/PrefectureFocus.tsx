"use client";
import { useMemo } from "react";
import { Area, AreaChart, ResponsiveContainer, XAxis, YAxis, Tooltip as RTooltip, CartesianGrid } from "recharts";
import { levelMeta } from "@/lib/risk";
import { describeWeather } from "@/lib/weatherCodes";
import type { Prefecture, WeatherSnapshot, RiskAssessment } from "@/lib/types";

export default function PrefectureFocus({
  prefecture,
  snapshot,
  risk,
  loading,
}: {
  prefecture: Prefecture | null;
  snapshot: WeatherSnapshot | null;
  risk: RiskAssessment | null;
  loading: boolean;
}) {
  const chartData = useMemo(() => {
    if (!snapshot) return [];
    return snapshot.forecast.map((h) => ({
      time: new Date(h.time).toLocaleTimeString("ja-JP", { hour: "2-digit", hour12: false, timeZone: "Asia/Tokyo" }),
      temp: h.temperature,
      precip: h.precipitation,
      precipProb: h.precipitationProbability,
    }));
  }, [snapshot]);

  if (!prefecture) {
    return (
      <div className="glass rounded-2xl p-4 h-full flex items-center justify-center text-foreground-muted text-[11px]">
        地域を選択してください
      </div>
    );
  }

  const meta = risk ? levelMeta(risk.level) : levelMeta("calm");
  const cond = snapshot ? describeWeather(snapshot.weatherCode) : null;

  return (
    <div className="glass rounded-2xl p-4 h-full flex flex-col overflow-hidden">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <div className="text-[34px] leading-none">{cond?.emoji ?? "🌐"}</div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-[16px] font-bold truncate">{prefecture.nameJa}</h3>
              <span className="text-[10px] text-foreground-muted">{prefecture.region}</span>
              {risk && (
                <span className={`text-[10px] px-1.5 py-0.5 rounded ${meta.bgClass} ${meta.textClass} border ${meta.borderClass}`}>
                  {meta.ja} {risk.score}/100
                </span>
              )}
            </div>
            <p className="text-[11px] text-foreground-muted mt-0.5">
              {snapshot?.conditionJa ?? (loading ? "データ取得中…" : "—")}
            </p>
          </div>
        </div>
        {snapshot && (
          <div className="text-right shrink-0">
            <div className="text-[28px] font-bold leading-none tabular-nums">
              {snapshot.temperature.toFixed(1)}<span className="text-[14px] text-foreground-muted">°C</span>
            </div>
            <div className="text-[10px] text-foreground-muted mt-1">
              体感 {snapshot.apparentTemperature.toFixed(1)}°C
            </div>
          </div>
        )}
      </div>

      {snapshot && (
        <div className="mt-3 grid grid-cols-4 gap-2">
          <MicroStat label="湿度" value={`${snapshot.humidity}%`} icon="💧" />
          <MicroStat label="風速" value={`${snapshot.windSpeed.toFixed(0)}km/h`} icon="🌬️" warn={snapshot.windSpeed >= 30} />
          <MicroStat label="気圧" value={`${snapshot.pressure.toFixed(0)}hPa`} icon="📉" warn={snapshot.pressure < 1000} />
          <MicroStat label="降水" value={`${snapshot.precipitation.toFixed(1)}mm`} icon="🌧️" warn={snapshot.precipitation >= 5} />
        </div>
      )}

      {risk && risk.triggers.length > 0 && (
        <div className={`mt-3 rounded-lg p-2 ${meta.bgClass} border ${meta.borderClass}`}>
          <div className={`text-[9px] uppercase tracking-[0.18em] ${meta.textClass}`}>
            検出トリガー
          </div>
          <ul className="mt-1 space-y-0.5">
            {risk.triggers.slice(0, 3).map((t, i) => (
              <li key={i} className="text-[10.5px] flex items-start gap-1.5">
                <span className={meta.textClass}>▸</span>
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-3 flex-1 min-h-[120px] -ml-2">
        <div className="text-[9px] uppercase tracking-[0.18em] text-foreground-muted mb-1 ml-2">
          24時間予測 (気温 / 降水)
        </div>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 5, right: 8, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="tempGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fb923c" stopOpacity={0.6} />
                <stop offset="100%" stopColor="#fb923c" stopOpacity={0.05} />
              </linearGradient>
              <linearGradient id="precipGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity={0.5} />
                <stop offset="100%" stopColor="#38bdf8" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="rgba(255,255,255,0.04)" vertical={false} />
            <XAxis dataKey="time" stroke="#6b73a3" fontSize={9} tickLine={false} axisLine={{ stroke: "#1f2750" }} interval={3} />
            <YAxis yAxisId="t" stroke="#fb923c" fontSize={9} tickLine={false} axisLine={false} width={26} />
            <YAxis yAxisId="p" orientation="right" stroke="#38bdf8" fontSize={9} tickLine={false} axisLine={false} width={26} />
            <RTooltip
              contentStyle={{
                background: "rgba(11,16,36,0.95)",
                border: "1px solid rgba(56,189,248,0.25)",
                borderRadius: "10px",
                fontSize: "11px",
              }}
            />
            <Area yAxisId="t" type="monotone" dataKey="temp" stroke="#fb923c" strokeWidth={1.6} fill="url(#tempGrad)" name="気温(°C)" />
            <Area yAxisId="p" type="monotone" dataKey="precip" stroke="#38bdf8" strokeWidth={1.6} fill="url(#precipGrad)" name="降水(mm)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function MicroStat({ label, value, icon, warn }: { label: string; value: string; icon: string; warn?: boolean }) {
  return (
    <div className={`rounded-lg p-2 border ${warn ? "border-orange-500/30 bg-orange-500/10" : "border-white/5 bg-white/[0.02]"}`}>
      <div className="flex items-center gap-1.5">
        <span className="text-[12px] opacity-80">{icon}</span>
        <span className="text-[9px] text-foreground-muted">{label}</span>
      </div>
      <div className={`text-[12.5px] font-mono tabular-nums mt-0.5 ${warn ? "text-orange-300" : ""}`}>{value}</div>
    </div>
  );
}
