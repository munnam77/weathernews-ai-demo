# AeroSense — AI気象データ分析・災害予測支援システム

**Live demo:** https://weathernews-ai-demo.vercel.app

Working prototype built for [Weathernews Inc.](https://weathernews.com) Lancers proposal #5541145 (AI気象データ分析・災害予測支援システム開発).
Built by [Cognitive AppDev](https://cognitiveappdev.com).

---

## What it does

Enterprise-grade weather intelligence dashboard that ingests multiple real-time
data sources, scores per-prefecture risk, runs AI anomaly analysis, and
simulates multi-channel alert delivery.

### Features

- **Live Japan risk map** — 47 prefectures, color-coded by real-time risk score (Leaflet + Open-Meteo).
- **AI異常気象分析** — OpenAI `gpt-4o-mini` generates a natural-Japanese situation briefing
  from the current observation set (temperature, precipitation, wind, pressure, anomaly score).
- **アクティブ警報パネル** — JMA-style alert cards (豪雨/台風/強風/雷 etc.) with severity tiers.
- **異常検知チャート** — current vs past 5 years on the same calendar day, with Z-score callouts.
- **地震モニタ** — USGS real-time earthquake feed, filtered to the Japan bounding box.
- **通知配信シミュレータ** — LINE / Slack / Email / Webhook previews fire when an alert is clicked.
- **地域別フォーカス** — 24-hour temperature × precipitation forecast for the selected prefecture.

### Data sources (all free / public)

| Source | Use | API key |
|---|---|---|
| [Open-Meteo](https://open-meteo.com) | Forecast + historical archive | none |
| [USGS Earthquake](https://earthquake.usgs.gov/fdsnws/event/1/) | Seismic events | none |
| [NASA EONET](https://eonet.gsfc.nasa.gov/) | Natural-event catalogue | none |
| OpenAI `gpt-4o-mini` | Risk narrative generation | required |

---

## Run locally

```bash
pnpm install
cp .env.example .env.local   # paste OPENAI_API_KEY
pnpm dev
```

App boots on http://localhost:3000.

## Deploy

```bash
vercel --prod
```

Set `OPENAI_API_KEY` as a Vercel project env var.

## Tech

Next.js 16 App Router · React 19 · TypeScript · Tailwind 4 · react-leaflet · Recharts · OpenAI Node SDK.
