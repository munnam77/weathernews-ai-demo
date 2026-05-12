"use client";
import { useEffect, useState } from "react";
import {
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RTooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { getPrefecture } from "@/lib/prefectures";

type SeriesPoint = {
  year: string;
  tempMax: number | null;
  precipitation: number | null;
  windMax: number | null;
};

type AnomalyData = {
  prefectureId: string;
  series: SeriesPoint[];
  summary: {
    meanTempMax: number | null;
    stdTempMax: number | null;
    zScoreTemp: number;
    meanPrecipitation: number | null;
    meanWindMax: number | null;
  };
  anomalies: string[];
};

export default function AnomalyChart({ prefectureId }: { prefectureId: string }) {
  const [data, setData] = useState<AnomalyData | null>(null);
  const [loading, setLoading] = useState(true);
  const [metric, setMetric] = useState<"tempMax" | "precipitation" | "windMax">("tempMax");

  useEffect(() => {
    setLoading(true);
    fetch(`/api/anomaly?prefecture=${prefectureId}`)
      .then((r) => r.json())
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [prefectureId]);

  const pref = getPrefecture(prefectureId);
  const meanLine =
    metric === "tempMax"
      ? data?.summary.meanTempMax
      : metric === "precipitation"
      ? data?.summary.meanPrecipitation
      : data?.summary.meanWindMax;

  const metricMeta = {
    tempMax: { label: "最高気温 (°C)", color: "#f97316", unit: "°C" },
    precipitation: { label: "降水量 (mm)", color: "#38bdf8", unit: "mm" },
    windMax: { label: "最大風速 (km/h)", color: "#a78bfa", unit: "km/h" },
  }[metric];

  return (
    <div className="glass rounded-2xl p-4 h-full flex flex-col">
      <div className="flex items-start justify-between mb-3 gap-3">
        <div>
          <h3 className="text-[13px] font-bold flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-violet-400" />
            異常検知チャート
          </h3>
          <p className="text-[10px] text-foreground-muted mt-0.5">
            {pref?.nameJa} / 本日 vs 過去5年同日
          </p>
        </div>
        <div className="flex gap-1 text-[10px]">
          {(["tempMax", "precipitation", "windMax"] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMetric(m)}
              className={`px-2 py-0.5 rounded transition-all ${
                metric === m
                  ? "bg-violet-500/20 border border-violet-400/40 text-violet-200"
                  : "bg-white/[0.03] border border-white/10 text-foreground-muted"
              }`}
            >
              {m === "tempMax" ? "気温" : m === "precipitation" ? "降水" : "風速"}
            </button>
          ))}
        </div>
      </div>

      {data && data.anomalies.length > 0 && (
        <div className="mb-2 p-2 rounded-lg bg-orange-500/10 border border-orange-500/30 text-[10.5px] text-orange-200">
          ⚠ {data.anomalies.join(" / ")}
        </div>
      )}

      <div className="flex-1 min-h-0 -ml-2">
        {loading ? (
          <div className="h-full flex items-center justify-center text-foreground-muted text-[11px]">
            過去データを取得中…
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data?.series ?? []} margin={{ top: 8, right: 16, bottom: 4, left: 0 }}>
              <defs>
                <linearGradient id="metricGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={metricMeta.color} stopOpacity={0.6} />
                  <stop offset="100%" stopColor={metricMeta.color} stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="rgba(255,255,255,0.04)" vertical={false} />
              <XAxis dataKey="year" stroke="#6b73a3" fontSize={10} tickLine={false} axisLine={{ stroke: "#1f2750" }} />
              <YAxis stroke="#6b73a3" fontSize={10} tickLine={false} axisLine={false} width={32} />
              <RTooltip
                contentStyle={{
                  background: "rgba(11,16,36,0.95)",
                  border: "1px solid rgba(56,189,248,0.25)",
                  borderRadius: "10px",
                  fontSize: "11px",
                  fontFamily: "var(--font-noto-sans-jp), system-ui, sans-serif",
                }}
                labelStyle={{ color: "#8b94c3" }}
                formatter={(value) => [
                  typeof value === "number" ? `${value.toFixed(1)} ${metricMeta.unit}` : String(value ?? "—"),
                  metricMeta.label,
                ]}
              />
              <Bar dataKey={metric} fill="url(#metricGrad)" stroke={metricMeta.color} strokeWidth={1.2} radius={[4, 4, 0, 0]} />
              {meanLine !== null && meanLine !== undefined && (
                <ReferenceLine
                  y={meanLine}
                  stroke="#facc15"
                  strokeDasharray="4 4"
                  label={{
                    value: `5年平均 ${meanLine.toFixed(1)}`,
                    position: "right",
                    fill: "#facc15",
                    fontSize: 10,
                  }}
                />
              )}
              <Line type="monotone" dataKey={metric} stroke={metricMeta.color} strokeWidth={2} dot={{ r: 3, fill: metricMeta.color }} activeDot={{ r: 5 }} />
            </ComposedChart>
          </ResponsiveContainer>
        )}
      </div>

      {data && (
        <div className="mt-2 grid grid-cols-3 gap-2 text-[10px]">
          <Stat label="5年平均" value={meanLine !== null && meanLine !== undefined ? meanLine.toFixed(1) : "—"} unit={metricMeta.unit} />
          <Stat
            label="本日"
            value={(() => {
              const v = data.series[data.series.length - 1]?.[metric];
              return typeof v === "number" ? v.toFixed(1) : "—";
            })()}
            unit={metricMeta.unit}
          />
          {metric === "tempMax" && (
            <Stat label="Zスコア" value={data.summary.zScoreTemp.toFixed(2)} unit="σ" highlight={Math.abs(data.summary.zScoreTemp) >= 1.5} />
          )}
        </div>
      )}
    </div>
  );
}

function Stat({ label, value, unit, highlight }: { label: string; value: string; unit: string; highlight?: boolean }) {
  return (
    <div className={`rounded-lg p-1.5 ${highlight ? "bg-orange-500/10 border border-orange-500/30" : "bg-white/[0.02] border border-white/5"}`}>
      <div className="text-[9px] text-foreground-muted">{label}</div>
      <div className={`text-[12px] font-mono tabular-nums ${highlight ? "text-orange-300" : ""}`}>
        {value} <span className="text-[9px] text-foreground-muted">{unit}</span>
      </div>
    </div>
  );
}
