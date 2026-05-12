"use client";
import { levelMeta } from "@/lib/risk";
import type { RiskAssessment, ActiveAlert, WeatherSnapshot, Prefecture } from "@/lib/types";

export default function KPIStrip({
  monitored,
  alerts,
  earthquakeCount,
  loading,
}: {
  monitored: { prefecture: Prefecture; snapshot: WeatherSnapshot; risk: RiskAssessment }[];
  alerts: ActiveAlert[];
  earthquakeCount: number;
  loading: boolean;
}) {
  const emergency = monitored.filter((m) => m.risk.level === "emergency").length;
  const warning = monitored.filter((m) => m.risk.level === "warning").length;
  const advisory = monitored.filter((m) => m.risk.level === "advisory").length;
  const highest = [...monitored].sort((a, b) => b.risk.score - a.risk.score)[0];
  const avgScore = monitored.length
    ? Math.round(monitored.reduce((s, m) => s + m.risk.score, 0) / monitored.length)
    : 0;
  const maxPrecip = Math.max(
    0,
    ...monitored.map((m) => Math.max(...m.snapshot.forecast.map((f) => f.precipitation)))
  );

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
      <KPICard
        label="特別警報"
        value={emergency}
        accent="text-red-400"
        glow="from-red-500/30 to-transparent"
        icon="⛔"
        loading={loading}
      />
      <KPICard
        label="警報"
        value={warning}
        accent="text-orange-400"
        glow="from-orange-500/30 to-transparent"
        icon="⚠️"
        loading={loading}
      />
      <KPICard
        label="注意報"
        value={advisory}
        accent="text-yellow-300"
        glow="from-yellow-500/25 to-transparent"
        icon="🔔"
        loading={loading}
      />
      <KPICard
        label="アクティブ通知"
        value={alerts.length}
        accent="text-sky-300"
        glow="from-sky-500/30 to-transparent"
        icon="📡"
        loading={loading}
      />
      <KPICard
        label="地震 (24h)"
        value={earthquakeCount}
        accent="text-violet-300"
        glow="from-violet-500/30 to-transparent"
        icon="🌐"
        loading={loading}
      />
      <KPICard
        label="平均リスク"
        value={avgScore}
        suffix="/100"
        accent={levelMetaColor(avgScore)}
        glow="from-fuchsia-500/30 to-transparent"
        icon="🎯"
        loading={loading}
        hint={highest ? `最高: ${highest.prefecture.nameJa} ${highest.risk.score}` : undefined}
        secondary={maxPrecip > 0 ? `最大雨量予測 ${maxPrecip.toFixed(0)}mm/h` : undefined}
      />
    </div>
  );
}

function KPICard({
  label,
  value,
  suffix,
  accent,
  glow,
  icon,
  loading,
  hint,
  secondary,
}: {
  label: string;
  value: number | string;
  suffix?: string;
  accent: string;
  glow: string;
  icon: string;
  loading: boolean;
  hint?: string;
  secondary?: string;
}) {
  return (
    <div className="relative overflow-hidden rounded-2xl glass p-4 group hover:border-sky-400/30 transition-all">
      <div className={`absolute -top-12 -right-12 h-32 w-32 rounded-full blur-3xl opacity-60 bg-gradient-to-br ${glow}`} />
      <div className="relative">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-foreground-muted">
            {label}
          </span>
          <span className="text-[16px] opacity-70">{icon}</span>
        </div>
        <div className="mt-1.5 flex items-baseline gap-1">
          {loading ? (
            <span className="inline-block h-7 w-12 rounded shimmer-bg bg-white/5" />
          ) : (
            <>
              <span className={`text-[26px] font-bold tabular-nums leading-none ${accent}`}>
                {value}
              </span>
              {suffix && <span className="text-[11px] text-foreground-muted">{suffix}</span>}
            </>
          )}
        </div>
        {(hint || secondary) && (
          <div className="mt-2 space-y-0.5">
            {hint && <div className="text-[10px] text-foreground-muted truncate">{hint}</div>}
            {secondary && <div className="text-[10px] text-foreground-muted truncate">{secondary}</div>}
          </div>
        )}
      </div>
    </div>
  );
}

function levelMetaColor(score: number): string {
  if (score >= 60) return "text-red-400";
  if (score >= 40) return "text-orange-400";
  if (score >= 20) return "text-yellow-300";
  return "text-emerald-300";
}

// silence unused import warning when tree-shaking
export { levelMeta };
