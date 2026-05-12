"use client";
import type { EarthquakeEvent } from "@/lib/types";

export default function EarthquakeFeed({ events }: { events: EarthquakeEvent[] }) {
  return (
    <div className="glass rounded-2xl p-4 h-full flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="text-[13px] font-bold flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-violet-400" />
            地震モニタ
          </h3>
          <p className="text-[10px] text-foreground-muted mt-0.5">
            USGS / 過去24時間 / 日本近海
          </p>
        </div>
        <div className="text-[10px] text-foreground-muted font-mono">{events.length}件</div>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin -mr-2 pr-2 space-y-1.5">
        {events.length === 0 && (
          <div className="text-center py-6 text-foreground-muted text-[11px]">
            <div className="text-2xl mb-1">📡</div>
            検出された地震はありません
          </div>
        )}
        {events.map((e) => {
          const color = e.magnitude >= 5 ? "#ef4444" : e.magnitude >= 4 ? "#f97316" : "#facc15";
          return (
            <div key={e.id} className="flex items-center gap-3 px-2.5 py-2 rounded-lg bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition-colors">
              <div
                className="flex flex-col items-center justify-center rounded-md min-w-[40px] h-10 font-mono text-[12px] font-bold"
                style={{ background: `${color}22`, color, border: `1px solid ${color}44` }}
              >
                <span>M{e.magnitude.toFixed(1)}</span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[11px] truncate">{translatePlace(e.place)}</div>
                <div className="text-[9.5px] text-foreground-muted flex items-center gap-2">
                  <span>深さ {e.depth.toFixed(0)}km</span>
                  <span>•</span>
                  <span>{timeAgo(e.time)}</span>
                  {e.tsunami ? <span className="text-red-300">• 津波警報</span> : null}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function timeAgo(ms: number): string {
  const diff = Math.round((Date.now() - ms) / 1000);
  if (diff < 60) return `${diff}秒前`;
  if (diff < 3600) return `${Math.round(diff / 60)}分前`;
  if (diff < 86400) return `${Math.round(diff / 3600)}時間前`;
  return `${Math.round(diff / 86400)}日前`;
}

function translatePlace(p: string): string {
  // Quick JP-ification for common USGS place strings
  return p
    .replace(/, Japan$/i, ", 日本")
    .replace(/Off the (east|west|south|north)( coast of)?/i, (_m, dir) => `${
      dir.toLowerCase() === "east" ? "東" : dir.toLowerCase() === "west" ? "西" : dir.toLowerCase() === "south" ? "南" : "北"
    }方沖`)
    .replace(/(\d+)\s*km\s*(N|S|E|W|NE|NW|SE|SW)\s*of/i, (_m, km, dir) => {
      const j: Record<string, string> = { N: "北", S: "南", E: "東", W: "西", NE: "北東", NW: "北西", SE: "南東", SW: "南西" };
      return `${km}km ${j[dir.toUpperCase()] ?? dir}方の`;
    });
}
