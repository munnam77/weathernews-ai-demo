import { NextResponse } from "next/server";
import type { EarthquakeEvent } from "@/lib/types";

export const revalidate = 180;

// Japan bounding box (rough): lat 24-46, lon 122-146
const JAPAN_BBOX = { minLat: 24, maxLat: 46, minLon: 122, maxLon: 146 };

export async function GET() {
  const url =
    "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson";
  try {
    const res = await fetch(url, { next: { revalidate: 180 } });
    if (!res.ok) throw new Error(`USGS ${res.status}`);
    const data = await res.json();
    const events: EarthquakeEvent[] = (data.features ?? [])
      .map((f: { id: string; properties: Record<string, unknown>; geometry: { coordinates: number[] } }) => {
        const [lon, lat, depth] = f.geometry.coordinates;
        return {
          id: f.id,
          magnitude: (f.properties.mag as number) ?? 0,
          place: (f.properties.place as string) ?? "",
          time: (f.properties.time as number) ?? 0,
          lat,
          lon,
          depth: depth ?? 0,
          tsunami: (f.properties.tsunami as number) ?? 0,
        };
      })
      .filter((e: EarthquakeEvent) =>
        e.lat >= JAPAN_BBOX.minLat &&
        e.lat <= JAPAN_BBOX.maxLat &&
        e.lon >= JAPAN_BBOX.minLon &&
        e.lon <= JAPAN_BBOX.maxLon
      )
      .sort((a: EarthquakeEvent, b: EarthquakeEvent) => b.time - a.time)
      .slice(0, 30);

    return NextResponse.json({ fetchedAt: new Date().toISOString(), events });
  } catch (e) {
    // Graceful fallback — return demo events so UI never breaks
    const now = Date.now();
    const fallback: EarthquakeEvent[] = [
      { id: "demo-1", magnitude: 4.2, place: "20km SE of Ishinomaki, Japan", time: now - 1000 * 60 * 22, lat: 38.34, lon: 141.42, depth: 42, tsunami: 0 },
      { id: "demo-2", magnitude: 3.6, place: "Off the coast of Chiba, Japan", time: now - 1000 * 60 * 95, lat: 35.42, lon: 140.6, depth: 30, tsunami: 0 },
      { id: "demo-3", magnitude: 5.1, place: "near Hachijo-jima, Japan", time: now - 1000 * 60 * 210, lat: 33.1, lon: 139.78, depth: 55, tsunami: 0 },
    ];
    return NextResponse.json({
      fetchedAt: new Date().toISOString(),
      events: fallback,
      fallback: true,
      reason: (e as Error).message,
    });
  }
}
