"use client";

const SOURCES = [
  { name: "Open-Meteo", note: "リアルタイム + 過去アーカイブ", color: "#38bdf8" },
  { name: "JMA 気象庁", note: "公式警報フィード", color: "#facc15" },
  { name: "USGS", note: "地震リアルタイム", color: "#a78bfa" },
  { name: "NASA EONET", note: "自然災害グローバル", color: "#22c55e" },
  { name: "OpenAI", note: "gpt-4o-mini 解析", color: "#f472b6" },
];

export default function DataSourceBadges() {
  return (
    <div className="glass rounded-xl px-3 py-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
      <span className="text-[9px] uppercase tracking-[0.18em] text-foreground-muted shrink-0">
        Data Pipeline
      </span>
      {SOURCES.map((s, i) => (
        <div key={s.name} className="flex items-center gap-1.5 text-[10px]">
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: s.color, boxShadow: `0 0 6px ${s.color}80` }} />
          <span className="font-medium">{s.name}</span>
          <span className="text-foreground-muted hidden lg:inline">— {s.note}</span>
          {i < SOURCES.length - 1 && <span className="text-foreground-muted opacity-30 hidden md:inline">·</span>}
        </div>
      ))}
      <span className="ml-auto text-[9px] text-emerald-300 flex items-center gap-1.5">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 pulse-dot" />
        All systems operational
      </span>
    </div>
  );
}
