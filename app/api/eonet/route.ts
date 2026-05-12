import { NextResponse } from "next/server";
import type { EONETEvent } from "@/lib/types";

export const revalidate = 1800;

export async function GET() {
  const url =
    "https://eonet.gsfc.nasa.gov/api/v3/events?status=open&limit=40";
  try {
    const res = await fetch(url, { next: { revalidate: 1800 } });
    if (!res.ok) throw new Error(`EONET ${res.status}`);
    const data = await res.json();
    const events: EONETEvent[] = (data.events ?? []).map((e: {
      id: string;
      title: string;
      categories: { title: string }[];
      geometry: { date: string; coordinates: number[] }[];
      link?: string;
    }) => {
      const geo = e.geometry?.[0];
      const [lon, lat] = geo?.coordinates ?? [];
      return {
        id: e.id,
        title: e.title,
        category: e.categories?.[0]?.title ?? "Other",
        date: geo?.date ?? new Date().toISOString(),
        lat,
        lon,
        link: e.link,
      };
    });
    // Prefer events near Japan / Asia-Pacific
    const nearby = events.filter((e) => {
      if (e.lat === undefined || e.lon === undefined) return false;
      return e.lat >= -10 && e.lat <= 55 && e.lon >= 100 && e.lon <= 170;
    });
    return NextResponse.json({
      fetchedAt: new Date().toISOString(),
      events: nearby.slice(0, 12),
      global: events.slice(0, 30),
    });
  } catch (e) {
    return NextResponse.json({
      fetchedAt: new Date().toISOString(),
      events: [],
      fallback: true,
      reason: (e as Error).message,
    });
  }
}
