"use client";
import { useEffect, useState } from "react";

export default function TopBar({
  lastUpdate,
  activeAlerts,
}: {
  lastUpdate: string | null;
  activeAlerts: number;
}) {
  const [now, setNow] = useState<string>("");

  useEffect(() => {
    const tick = () => {
      const d = new Date();
      const fmt = new Intl.DateTimeFormat("ja-JP", {
        timeZone: "Asia/Tokyo",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      }).format(d);
      setNow(fmt + " JST");
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <header className="glass-strong sticky top-0 z-30 border-b border-white/5">
      <div className="flex h-16 items-center justify-between px-5">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-sky-400 via-indigo-500 to-fuchsia-500 shadow-lg shadow-sky-500/30 flex items-center justify-center">
              <svg viewBox="0 0 24 24" className="h-5 w-5 text-white" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 12a9 9 0 0 1 18 0" />
                <path d="M3 12a9 9 0 0 0 18 0" />
                <path d="M12 3v18" />
                <path d="M5.6 5.6l12.8 12.8" />
              </svg>
            </div>
          </div>
          <div className="leading-tight">
            <div className="flex items-center gap-2">
              <span className="text-[15px] font-bold tracking-tight">AeroSense</span>
              <span className="text-[10px] text-foreground-muted font-medium uppercase tracking-[0.18em]">Weather Intel</span>
            </div>
            <div className="text-[10.5px] text-foreground-muted">
              AI気象データ分析・災害予測支援システム
            </div>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-6 text-[11px]">
          <Stat label="JST" value={now} />
          <Stat
            label="Active Alerts"
            value={
              <span className={activeAlerts > 0 ? "text-orange-300" : "text-emerald-300"}>
                {activeAlerts}
              </span>
            }
          />
          <Stat label="Last Sync" value={lastUpdate ? relativeTime(lastUpdate) : "—"} />
        </div>

        <div className="flex items-center gap-3">
          <LiveIndicator />
          <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/10 text-[11px]">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            <span className="text-foreground-muted">cluster:</span>
            <span className="font-medium">apne1-prod</span>
          </div>
          <button className="text-[11px] px-3 py-1.5 rounded-full bg-sky-500/10 border border-sky-400/30 text-sky-300 hover:bg-sky-500/20 transition-colors">
            Operator: ホセイン
          </button>
        </div>
      </div>
    </header>
  );
}

function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-col items-start leading-tight">
      <span className="text-[9px] uppercase tracking-[0.18em] text-foreground-muted">{label}</span>
      <span className="font-mono text-[12px] tabular-nums">{value}</span>
    </div>
  );
}

function LiveIndicator() {
  return (
    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-400/30 text-[10.5px] text-emerald-300">
      <span className="relative flex h-2 w-2">
        <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60 animate-ping" />
        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
      </span>
      LIVE
    </div>
  );
}

function relativeTime(iso: string): string {
  const d = new Date(iso).getTime();
  const diff = Math.round((Date.now() - d) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.round(diff / 60)}m ago`;
  return `${Math.round(diff / 3600)}h ago`;
}
