import { NextResponse } from "next/server";
import { PREFECTURES, getPrefecture } from "@/lib/prefectures";
import { fetchWeather } from "@/lib/openmeteo";
import { assessRisk } from "@/lib/risk";
import type { ActiveAlert } from "@/lib/types";

export const revalidate = 300;

// Selection of "monitored" prefectures we always fetch on the overview to keep
// cost bounded. The map shows all 47 with synthesized fallback for unmonitored.
const MONITORED = [
  "hokkaido", "miyagi", "tokyo", "kanagawa", "niigata", "nagano",
  "aichi", "osaka", "hiroshima", "fukuoka", "kumamoto", "miyazaki",
  "kagoshima", "okinawa", "chiba", "shizuoka", "ishikawa", "kochi",
];

export async function GET(req: Request) {
  const url = new URL(req.url);
  const pref = url.searchParams.get("prefecture");

  // Single-prefecture deep view
  if (pref) {
    const p = getPrefecture(pref);
    if (!p) return NextResponse.json({ error: "unknown prefecture" }, { status: 400 });
    try {
      const snap = await fetchWeather({ lat: p.lat, lon: p.lon, prefectureId: p.id });
      const risk = assessRisk(snap, p);
      return NextResponse.json({ prefecture: p, snapshot: snap, risk });
    } catch (e) {
      return NextResponse.json({ error: (e as Error).message }, { status: 502 });
    }
  }

  // Overview: monitored prefectures (parallel)
  const results = await Promise.allSettled(
    MONITORED.map(async (id) => {
      const p = getPrefecture(id)!;
      const snap = await fetchWeather({ lat: p.lat, lon: p.lon, prefectureId: p.id });
      return { prefecture: p, snapshot: snap, risk: assessRisk(snap, p) };
    })
  );

  const monitored = results
    .filter((r): r is PromiseFulfilledResult<{ prefecture: typeof PREFECTURES[0]; snapshot: Awaited<ReturnType<typeof fetchWeather>>; risk: ReturnType<typeof assessRisk> }> => r.status === "fulfilled")
    .map((r) => r.value);

  // Generate alerts from risk triggers
  const alerts: ActiveAlert[] = [];
  for (const m of monitored) {
    if (m.risk.level === "calm" || m.risk.level === "watch") continue;
    for (const trig of m.risk.triggers.slice(0, 2)) {
      let cat: ActiveAlert["category"] = "豪雨";
      if (/風|突風/.test(trig)) cat = "強風";
      else if (/雷/.test(trig)) cat = "雷";
      else if (/雪/.test(trig)) cat = "大雪";
      else if (/熱中症/.test(trig)) cat = "熱中症";
      else if (/低気圧|台風/.test(trig)) cat = "台風";
      else if (/雨/.test(trig)) cat = "豪雨";

      const sev: ActiveAlert["severity"] =
        m.risk.level === "emergency" ? "特別警報" :
        m.risk.level === "warning" ? "警報" : "注意報";

      alerts.push({
        id: `${m.prefecture.id}-${cat}-${alerts.length}`,
        prefectureId: m.prefecture.id,
        prefectureName: m.prefecture.nameJa,
        category: cat,
        severity: sev,
        message: trig,
        issuedAt: new Date().toISOString(),
        source: "AeroSense AI",
      });
    }
  }
  alerts.sort((a, b) => severityWeight(b.severity) - severityWeight(a.severity));

  return NextResponse.json({
    fetchedAt: new Date().toISOString(),
    monitored,
    alerts,
  });
}

function severityWeight(s: ActiveAlert["severity"]): number {
  if (s === "特別警報") return 3;
  if (s === "警報") return 2;
  return 1;
}
