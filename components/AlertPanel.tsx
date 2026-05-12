"use client";
import { useState } from "react";
import type { ActiveAlert } from "@/lib/types";

const CATEGORY_ICON: Record<ActiveAlert["category"], string> = {
  豪雨: "🌧️",
  台風: "🌀",
  強風: "💨",
  雷: "⛈️",
  高潮: "🌊",
  波浪: "🌊",
  大雪: "❄️",
  熱中症: "🥵",
  乾燥: "🏜️",
  濃霧: "🌫️",
};

function severityColor(sev: ActiveAlert["severity"]): { bg: string; border: string; text: string; ring: string } {
  if (sev === "特別警報") return { bg: "bg-red-500/15", border: "border-red-500/40", text: "text-red-300", ring: "ring-red-500/30" };
  if (sev === "警報") return { bg: "bg-orange-500/15", border: "border-orange-500/40", text: "text-orange-300", ring: "ring-orange-500/30" };
  return { bg: "bg-yellow-500/12", border: "border-yellow-500/40", text: "text-yellow-200", ring: "ring-yellow-500/25" };
}

export default function AlertPanel({
  alerts,
  onTrigger,
}: {
  alerts: ActiveAlert[];
  onTrigger: (alert: ActiveAlert) => void;
}) {
  const [filter, setFilter] = useState<"all" | "特別警報" | "警報" | "注意報">("all");
  const filtered = filter === "all" ? alerts : alerts.filter((a) => a.severity === filter);

  return (
    <div className="glass rounded-2xl p-4 h-full flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="text-[13px] font-bold flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-orange-400 pulse-dot" />
            アクティブ警報
          </h3>
          <p className="text-[10px] text-foreground-muted mt-0.5">
            JMA基準 + AeroSense AI による統合判定
          </p>
        </div>
        <div className="text-[10px] text-foreground-muted font-mono">{filtered.length} 件</div>
      </div>

      <div className="flex gap-1.5 mb-3 text-[10px]">
        {(["all", "特別警報", "警報", "注意報"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-2.5 py-1 rounded-full transition-all ${
              filter === f
                ? "bg-sky-500/20 border border-sky-400/40 text-sky-200"
                : "bg-white/[0.03] border border-white/10 text-foreground-muted hover:text-foreground"
            }`}
          >
            {f === "all" ? "全件" : f}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin -mr-2 pr-2 space-y-2">
        {filtered.length === 0 && (
          <div className="text-center py-8 text-foreground-muted text-[11px]">
            <div className="text-2xl mb-1">✓</div>
            該当する警報はありません
          </div>
        )}
        {filtered.map((a) => {
          const c = severityColor(a.severity);
          return (
            <div
              key={a.id}
              className={`group rounded-xl border ${c.border} ${c.bg} p-3 float-in cursor-pointer hover:ring-2 ${c.ring} transition-all`}
              onClick={() => onTrigger(a)}
            >
              <div className="flex items-start gap-2.5">
                <span className="text-[20px] leading-none mt-0.5">{CATEGORY_ICON[a.category]}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-[12px] font-bold truncate">{a.prefectureName}</span>
                      <span className={`text-[9px] px-1.5 py-0.5 rounded ${c.bg} ${c.text} font-medium border ${c.border}`}>
                        {a.severity}
                      </span>
                    </div>
                    <span className="text-[9px] text-foreground-muted shrink-0 font-mono">
                      {timeAgo(a.issuedAt)}
                    </span>
                  </div>
                  <div className="text-[11px] mt-1 text-foreground/90">
                    <span className="font-medium">{a.category}</span>
                    <span className="text-foreground-muted"> — </span>
                    {a.message}
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-[9px] text-foreground-muted">
                      Source: <span className="text-foreground/70">{a.source}</span>
                    </span>
                    <span className="text-[9px] text-sky-300 opacity-0 group-hover:opacity-100 transition-opacity">
                      クリックで通知を配信 →
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function timeAgo(iso: string): string {
  const diff = Math.round((Date.now() - new Date(iso).getTime()) / 1000);
  if (diff < 60) return `${diff}秒前`;
  if (diff < 3600) return `${Math.round(diff / 60)}分前`;
  return `${Math.round(diff / 3600)}時間前`;
}
