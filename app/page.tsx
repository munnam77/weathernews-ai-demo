"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import TopBar from "@/components/TopBar";
import KPIStrip from "@/components/KPIStrip";
import AlertPanel from "@/components/AlertPanel";
import AIAnalysisCard from "@/components/AIAnalysisCard";
import AnomalyChart from "@/components/AnomalyChart";
import EarthquakeFeed from "@/components/EarthquakeFeed";
import NotificationSimulator, { buildNotification } from "@/components/NotificationSimulator";
import PrefectureFocus from "@/components/PrefectureFocus";
import RegionRail from "@/components/RegionRail";
import DataSourceBadges from "@/components/DataSourceBadges";
import type {
  Prefecture,
  WeatherSnapshot,
  RiskAssessment,
  ActiveAlert,
  EarthquakeEvent,
  NotificationPreview,
  NotificationChannel,
} from "@/lib/types";

const JapanMap = dynamic(() => import("@/components/JapanMap"), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full rounded-2xl glass flex items-center justify-center text-foreground-muted text-[11px]">
      🗾 マップを初期化中…
    </div>
  ),
});

type Monitored = { prefecture: Prefecture; snapshot: WeatherSnapshot; risk: RiskAssessment };

const REFRESH_MS = 5 * 60 * 1000; // 5 minutes

export default function Home() {
  const [monitored, setMonitored] = useState<Monitored[]>([]);
  const [alerts, setAlerts] = useState<ActiveAlert[]>([]);
  const [earthquakes, setEarthquakes] = useState<EarthquakeEvent[]>([]);
  const [notifications, setNotifications] = useState<NotificationPreview[]>([]);
  const [selectedPrefId, setSelectedPrefId] = useState("tokyo");
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<string | null>(null);

  const fetchAll = useCallback(async () => {
    try {
      const [weatherRes, quakeRes] = await Promise.all([
        fetch("/api/weather").then((r) => r.json()),
        fetch("/api/earthquakes").then((r) => r.json()),
      ]);
      setMonitored(weatherRes.monitored ?? []);
      setAlerts(weatherRes.alerts ?? []);
      setEarthquakes(quakeRes.events ?? []);
      setLastUpdate(weatherRes.fetchedAt ?? new Date().toISOString());
    } catch (e) {
      console.error("fetchAll failed", e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
    const id = setInterval(fetchAll, REFRESH_MS);
    return () => clearInterval(id);
  }, [fetchAll]);

  const selected = useMemo(
    () => monitored.find((m) => m.prefecture.id === selectedPrefId),
    [monitored, selectedPrefId]
  );

  // Lazily fetch detail data for prefectures NOT in monitored set
  const [adhocSelected, setAdhocSelected] = useState<Monitored | null>(null);
  useEffect(() => {
    if (selected || loading) {
      setAdhocSelected(null);
      return;
    }
    let cancelled = false;
    fetch(`/api/weather?prefecture=${selectedPrefId}`)
      .then((r) => r.json())
      .then((d) => {
        if (cancelled) return;
        if (d && d.prefecture && d.snapshot && d.risk) {
          setAdhocSelected(d);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [selected, selectedPrefId, loading]);

  const focusData = selected ?? adhocSelected;

  const triggerNotification = useCallback((alert: ActiveAlert) => {
    const channels: NotificationChannel[] = ["LINE", "Slack", "Email", "Webhook"];
    const ns = channels.map((c) => buildNotification(alert, c));
    setNotifications((prev) => [...ns, ...prev].slice(0, 32));
  }, []);

  const clearNotifications = useCallback(() => setNotifications([]), []);

  return (
    <div className="min-h-screen flex flex-col">
      <TopBar lastUpdate={lastUpdate} activeAlerts={alerts.length} />

      <main className="flex-1 p-4 lg:p-5 space-y-4 max-w-[1800px] mx-auto w-full">
        {/* KPI strip */}
        <KPIStrip
          monitored={monitored}
          alerts={alerts}
          earthquakeCount={earthquakes.length}
          loading={loading}
        />

        {/* Data source banner */}
        <DataSourceBadges />

        {/* Main 12-col grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Left rail */}
          <div className="lg:col-span-3 flex flex-col gap-4" style={{ minHeight: "560px" }}>
            <RegionRail
              monitored={monitored}
              selectedId={selectedPrefId}
              onSelect={setSelectedPrefId}
            />
          </div>

          {/* Center map */}
          <div className="lg:col-span-6 flex flex-col gap-4">
            <div className="glass rounded-2xl p-3 lg:h-[560px] h-[420px] relative overflow-hidden">
              <div className="absolute top-5 right-5 z-[400] flex items-center gap-2 px-3 py-1.5 rounded-full glass-strong text-[10.5px]">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 pulse-dot" />
                <span>リアルタイム監視 — 自動更新 5分</span>
              </div>
              <div className="h-full w-full rounded-xl overflow-hidden">
                <JapanMap
                  monitored={monitored}
                  earthquakes={earthquakes}
                  selectedPrefectureId={selectedPrefId}
                  onSelect={setSelectedPrefId}
                />
              </div>
            </div>

            <PrefectureFocus
              prefecture={focusData?.prefecture ?? null}
              snapshot={focusData?.snapshot ?? null}
              risk={focusData?.risk ?? null}
              loading={!focusData && loading}
            />
          </div>

          {/* Right column */}
          <div className="lg:col-span-3 flex flex-col gap-4">
            <div className="h-[270px] lg:h-[272px]">
              <AlertPanel alerts={alerts} onTrigger={triggerNotification} />
            </div>
            <div className="h-[270px] lg:h-[272px]">
              <EarthquakeFeed events={earthquakes} />
            </div>
          </div>
        </div>

        {/* Second row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-5 h-[420px]">
            <AIAnalysisCard prefectureId={selectedPrefId} />
          </div>
          <div className="lg:col-span-4 h-[420px]">
            <AnomalyChart prefectureId={selectedPrefId} />
          </div>
          <div className="lg:col-span-3 h-[420px]">
            <NotificationSimulator notifications={notifications} onClear={clearNotifications} />
          </div>
        </div>

        <footer className="pt-6 pb-2 text-center text-[10px] text-foreground-muted space-y-1">
          <div>
            AeroSense Demo · Built by{" "}
            <a href="https://cognitiveappdev.com" className="text-sky-300 hover:underline">
              Cognitive AppDev
            </a>{" "}
            for Weathernews Inc. proposal · 2026
          </div>
          <div className="opacity-70">
            Data: Open-Meteo · JMA · USGS · NASA EONET · OpenAI gpt-4o-mini · All free-tier / public sources
          </div>
        </footer>
      </main>
    </div>
  );
}
