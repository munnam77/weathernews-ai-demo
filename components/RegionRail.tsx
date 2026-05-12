"use client";
import { levelMeta } from "@/lib/risk";
import { describeWeather } from "@/lib/weatherCodes";
import type { RiskAssessment, WeatherSnapshot, Prefecture } from "@/lib/types";

export default function RegionRail({
  monitored,
  selectedId,
  onSelect,
}: {
  monitored: { prefecture: Prefecture; snapshot: WeatherSnapshot; risk: RiskAssessment }[];
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  const sorted = [...monitored].sort((a, b) => b.risk.score - a.risk.score);

  return (
    <div className="glass rounded-2xl p-4 h-full flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="text-[13px] font-bold flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-sky-400" />
            監視対象 地域
          </h3>
          <p className="text-[10px] text-foreground-muted mt-0.5">
            リスクスコア順 ({monitored.length}拠点)
          </p>
        </div>
        <div className="text-[9px] text-foreground-muted">スコア順</div>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin -mr-2 pr-2 space-y-1.5">
        {sorted.map((m) => {
          const meta = levelMeta(m.risk.level);
          const cond = describeWeather(m.snapshot.weatherCode);
          const active = selectedId === m.prefecture.id;
          return (
            <button
              key={m.prefecture.id}
              onClick={() => onSelect(m.prefecture.id)}
              className={`w-full text-left rounded-xl p-2.5 border transition-all ${
                active
                  ? "bg-sky-500/10 border-sky-400/40 ring-1 ring-sky-400/20"
                  : "bg-white/[0.02] border-white/5 hover:bg-white/[0.05]"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <div className="text-[18px] leading-none">{cond.emoji}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[11.5px] font-medium truncate">{m.prefecture.nameJa}</span>
                    <span className="text-[10px] font-mono tabular-nums shrink-0" style={{ color: meta.color }}>
                      {m.risk.score}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[9.5px] text-foreground-muted truncate">
                      {m.snapshot.temperature.toFixed(0)}°C · {m.snapshot.conditionJa}
                    </span>
                    <span className={`text-[9px] ${meta.textClass} shrink-0`}>{meta.ja}</span>
                  </div>
                  <RiskBar score={m.risk.score} color={meta.color} />
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function RiskBar({ score, color }: { score: number; color: string }) {
  return (
    <div className="mt-1.5 h-1 rounded-full bg-white/5 overflow-hidden">
      <div
        className="h-full rounded-full transition-all"
        style={{
          width: `${Math.min(100, score)}%`,
          background: `linear-gradient(90deg, ${color}80, ${color})`,
        }}
      />
    </div>
  );
}
