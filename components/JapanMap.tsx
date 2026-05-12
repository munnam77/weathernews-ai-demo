"use client";
import { useEffect, useMemo } from "react";
import { MapContainer, TileLayer, CircleMarker, Tooltip, Popup, useMap, Marker } from "react-leaflet";
import L from "leaflet";
import { PREFECTURES } from "@/lib/prefectures";
import { levelMeta } from "@/lib/risk";
import { describeWeather } from "@/lib/weatherCodes";
import type { RiskAssessment, WeatherSnapshot, Prefecture, EarthquakeEvent } from "@/lib/types";

// Custom earthquake marker (orange/red ring)
function makeQuakeIcon(mag: number): L.DivIcon {
  const size = Math.min(40, Math.max(18, 10 + mag * 5));
  const color = mag >= 5 ? "#ef4444" : mag >= 4 ? "#f97316" : "#facc15";
  return L.divIcon({
    className: "",
    html: `<div style="
      width:${size}px;height:${size}px;border-radius:50%;
      border:2px solid ${color};
      background:radial-gradient(circle, ${color}55 0%, transparent 70%);
      box-shadow:0 0 12px ${color}80;
      display:flex;align-items:center;justify-content:center;
      color:${color};font-weight:700;font-size:10px;font-family:ui-monospace,SF Mono,Menlo,monospace;
    ">M${mag.toFixed(1)}</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

function MapAutoFit() {
  const map = useMap();
  useEffect(() => {
    map.setView([37.6, 138.5], 5);
  }, [map]);
  return null;
}

export default function JapanMap({
  monitored,
  earthquakes,
  selectedPrefectureId,
  onSelect,
}: {
  monitored: { prefecture: Prefecture; snapshot: WeatherSnapshot; risk: RiskAssessment }[];
  earthquakes: EarthquakeEvent[];
  selectedPrefectureId: string;
  onSelect: (id: string) => void;
}) {
  const monitoredMap = useMemo(() => {
    const m = new Map<string, { prefecture: Prefecture; snapshot: WeatherSnapshot; risk: RiskAssessment }>();
    for (const e of monitored) m.set(e.prefecture.id, e);
    return m;
  }, [monitored]);

  return (
    <div className="relative h-full w-full">
      <MapContainer
        center={[37.6, 138.5]}
        zoom={5}
        minZoom={4}
        maxZoom={9}
        scrollWheelZoom
        className="h-full w-full"
        style={{ borderRadius: "1rem" }}
      >
        <MapAutoFit />
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; OpenStreetMap'
        />

        {PREFECTURES.map((p) => {
          const data = monitoredMap.get(p.id);
          const level = data?.risk.level ?? "calm";
          const score = data?.risk.score ?? 0;
          const meta = levelMeta(level);
          const isSelected = selectedPrefectureId === p.id;
          const radius = isSelected ? 14 : data ? 8 + score / 12 : 5;

          return (
            <CircleMarker
              key={p.id}
              center={[p.lat, p.lon]}
              radius={radius}
              pathOptions={{
                color: meta.color,
                fillColor: meta.color,
                fillOpacity: data ? 0.65 : 0.35,
                weight: isSelected ? 3 : 1.5,
                opacity: isSelected ? 1 : 0.85,
              }}
              eventHandlers={{
                click: () => onSelect(p.id),
              }}
            >
              <Tooltip direction="top" offset={[0, -8]} opacity={1}>
                <div className="font-medium text-[12px]">
                  {p.nameJa}
                  <span className="ml-2 text-[10px]" style={{ color: meta.color }}>
                    {meta.ja}
                  </span>
                </div>
              </Tooltip>
              {data && (
                <Popup>
                  <div className="text-[12px] space-y-1 min-w-[180px]">
                    <div className="font-bold flex items-center gap-2">
                      {p.nameJa}
                      <span className="px-1.5 py-0.5 rounded text-[10px]" style={{ background: `${meta.color}22`, color: meta.color }}>
                        {meta.ja} {score}
                      </span>
                    </div>
                    <div className="text-foreground-muted flex items-center gap-2">
                      <span>{describeWeather(data.snapshot.weatherCode).emoji}</span>
                      <span>{data.snapshot.conditionJa}</span>
                      <span className="font-mono">{data.snapshot.temperature.toFixed(1)}°C</span>
                    </div>
                    <div className="grid grid-cols-2 gap-1 text-[10px] text-foreground-muted">
                      <span>湿度 {data.snapshot.humidity}%</span>
                      <span>風 {data.snapshot.windSpeed.toFixed(0)}km/h</span>
                      <span>気圧 {data.snapshot.pressure.toFixed(0)}hPa</span>
                      <span>降水 {data.snapshot.precipitation.toFixed(1)}mm</span>
                    </div>
                    {data.risk.triggers[0] && (
                      <div className="text-[10px] mt-1.5 pt-1.5 border-t border-white/10" style={{ color: meta.color }}>
                        {data.risk.triggers[0]}
                      </div>
                    )}
                  </div>
                </Popup>
              )}
            </CircleMarker>
          );
        })}

        {earthquakes.map((e) => (
          <Marker key={e.id} position={[e.lat, e.lon]} icon={makeQuakeIcon(e.magnitude)}>
            <Tooltip direction="top" offset={[0, -4]} opacity={1}>
              <div className="text-[11px]">
                <div className="font-bold">M{e.magnitude.toFixed(1)} 地震</div>
                <div className="text-foreground-muted">{e.place}</div>
                <div className="text-[10px] text-foreground-muted">深さ {e.depth.toFixed(0)}km</div>
              </div>
            </Tooltip>
          </Marker>
        ))}
      </MapContainer>

      <Legend />
    </div>
  );
}

function Legend() {
  const levels = [
    { ja: "特別警報級", color: "#dc2626" },
    { ja: "警報級", color: "#f97316" },
    { ja: "注意報級", color: "#facc15" },
    { ja: "監視中", color: "#38bdf8" },
    { ja: "平穏", color: "#22c55e" },
  ];
  return (
    <div className="absolute bottom-3 left-3 z-[401] glass-strong rounded-xl p-3 text-[10px] space-y-1.5">
      <div className="text-[9px] uppercase tracking-[0.18em] text-foreground-muted">Risk Level</div>
      {levels.map((l) => (
        <div key={l.ja} className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: l.color, boxShadow: `0 0 6px ${l.color}80` }} />
          <span>{l.ja}</span>
        </div>
      ))}
      <div className="pt-1.5 border-t border-white/10 flex items-center gap-2 text-[10px]">
        <span className="h-2.5 w-2.5 rounded-full border-2 border-orange-400 bg-orange-400/30" />
        <span>地震 (USGS)</span>
      </div>
    </div>
  );
}
