import { NextResponse } from "next/server";
import OpenAI from "openai";
import { getPrefecture } from "@/lib/prefectures";
import { fetchWeather } from "@/lib/openmeteo";
import { assessRisk, levelMeta } from "@/lib/risk";
import type { AIAnalysis } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function GET(req: Request) {
  const url = new URL(req.url);
  const prefId = url.searchParams.get("prefecture") ?? "tokyo";
  const pref = getPrefecture(prefId);
  if (!pref) return NextResponse.json({ error: "unknown prefecture" }, { status: 400 });

  let snap;
  try {
    snap = await fetchWeather({ lat: pref.lat, lon: pref.lon, prefectureId: pref.id });
  } catch (e) {
    return NextResponse.json({ error: `weather fetch failed: ${(e as Error).message}` }, { status: 502 });
  }

  const risk = assessRisk(snap, pref);
  const meta = levelMeta(risk.level);

  // Try AI; fallback to deterministic template if AI unavailable
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(buildFallback(pref, snap, risk, meta));
  }

  try {
    const client = new OpenAI({ apiKey });
    const prompt = buildPrompt(pref, snap, risk);
    const resp = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "あなたは日本の防災気象専門家 (Senior meteorologist) です。観測データから自然な日本語で簡潔・冷静・的確な防災ブリーフィングを返します。JSONのみで応答してください。",
        },
        { role: "user", content: prompt },
      ],
      response_format: { type: "json_object" },
      temperature: 0.4,
      max_tokens: 700,
    });
    const text = resp.choices[0]?.message?.content ?? "{}";
    const parsed = JSON.parse(text);

    const ai: AIAnalysis = {
      generatedAt: new Date().toISOString(),
      prefectureId: pref.id,
      headline: parsed.headline ?? risk.headline,
      body: parsed.body ?? "解析結果を取得できませんでした。",
      riskFactors: Array.isArray(parsed.riskFactors)
        ? parsed.riskFactors.map((r: { label?: string; severity?: string; note?: string }) => ({
            label: String(r.label ?? ""),
            severity: ((["calm", "watch", "advisory", "warning", "emergency"] as const).includes(r.severity as "calm") ? r.severity : risk.level) as AIAnalysis["riskFactors"][number]["severity"],
            note: String(r.note ?? ""),
          }))
        : [],
      recommendations: Array.isArray(parsed.recommendations)
        ? parsed.recommendations.map((s: unknown) => String(s)).slice(0, 5)
        : [],
      model: "gpt-4o-mini",
    };
    return NextResponse.json(ai);
  } catch (e) {
    return NextResponse.json({
      ...buildFallback(pref, snap, risk, meta),
      fallback: true,
      reason: (e as Error).message,
    });
  }
}

function buildPrompt(pref: ReturnType<typeof getPrefecture>, snap: Awaited<ReturnType<typeof fetchWeather>>, risk: ReturnType<typeof assessRisk>): string {
  const p = pref!;
  const next6h = snap.forecast.slice(0, 6);
  const max1hRain = Math.max(...snap.forecast.map((f) => f.precipitation)).toFixed(1);
  const maxGust = Math.max(...snap.forecast.map((f) => f.windSpeed * 1.5)).toFixed(0);
  return [
    `対象地域: ${p.nameJa} (${p.region})`,
    `現在時刻: ${new Date().toISOString()}`,
    `気温: ${snap.temperature.toFixed(1)}°C (体感 ${snap.apparentTemperature.toFixed(1)}°C)`,
    `湿度: ${snap.humidity}% / 気圧: ${snap.pressure.toFixed(0)} hPa`,
    `天気: ${snap.conditionJa} (WMO ${snap.weatherCode})`,
    `現在降水量: ${snap.precipitation.toFixed(1)} mm/h / 24時間予測 最大1時間雨量: ${max1hRain} mm/h`,
    `風速: ${snap.windSpeed.toFixed(0)} km/h / 最大突風予測: ${maxGust} km/h`,
    `本日累積予想雨量: ${(snap.daily[0]?.precipitationSum ?? 0).toFixed(0)} mm`,
    `算定リスクレベル: ${risk.level} (スコア ${risk.score}/100)`,
    `検出トリガー: ${risk.triggers.join(" / ") || "特になし"}`,
    "",
    "上記データから以下のJSONを返してください:",
    `{
  "headline": "30文字以内の見出し。例: 関東で線状降水帯の発生条件が形成中",
  "body": "150〜220文字の自然な日本語の解析サマリ。観測値から推定される気象メカニズム・予想される展開・周辺地域への波及可能性に言及。誇張せず、根拠を示す。",
  "riskFactors": [
    { "label": "豪雨", "severity": "warning", "note": "短文の根拠 (例: 1時間雨量が40mmを超え線状降水帯級)" }
  ],
  "recommendations": [
    "企業向け短い具体的行動 (例: 配送ルートを内陸経由に切替)",
    "施設管理向け (例: 屋外資材の固定確認)"
  ]
}`,
    "severity は calm/watch/advisory/warning/emergency のいずれか。",
    "recommendations は3-5項目、Weathernews Inc.の法人ユーザー視点 (業務効率化・防災対策・リスク管理)。",
  ].join("\n");
}

function buildFallback(
  pref: ReturnType<typeof getPrefecture>,
  snap: Awaited<ReturnType<typeof fetchWeather>>,
  risk: ReturnType<typeof assessRisk>,
  meta: ReturnType<typeof levelMeta>
): AIAnalysis {
  const p = pref!;
  const max1hRain = Math.max(...snap.forecast.map((f) => f.precipitation)).toFixed(1);
  const maxGust = Math.max(...snap.forecast.map((f) => f.windSpeed * 1.5)).toFixed(0);

  const body =
    risk.level === "calm"
      ? `${p.nameJa}では現在、特筆すべき気象擾乱は検出されていません。気温 ${snap.temperature.toFixed(1)}°C、湿度 ${snap.humidity}%、風速 ${snap.windSpeed.toFixed(0)} km/h と概ね安定した推移です。今後24時間の最大1時間雨量予測は ${max1hRain} mm/h、最大突風予測は ${maxGust} km/h で、通常運用での監視継続を推奨します。`
      : `${p.nameJa}にて${meta.ja}相当の気象リスクを検出しました (スコア ${risk.score}/100)。最大1時間雨量予測 ${max1hRain} mm/h、最大突風予測 ${maxGust} km/h、現在の気圧は ${snap.pressure.toFixed(0)} hPa。${risk.triggers.slice(0, 2).join("、")}が主要トリガーとなっています。低気圧の通過進路によっては警報級への昇格余地があり、6時間以内の再評価を推奨します。`;

  return {
    generatedAt: new Date().toISOString(),
    prefectureId: p.id,
    headline: risk.headline,
    body,
    riskFactors: risk.triggers.slice(0, 3).map((t) => ({
      label: t.split(" ")[0],
      severity: risk.level,
      note: t,
    })),
    recommendations:
      risk.level === "calm"
        ? [
            "通常運用を継続。次回再評価は3時間後。",
            "屋外イベントの計画は問題なし。",
            "輸送ルート・配送スケジュール変更不要。",
          ]
        : [
            "対象地域への配送・出張ルートを内陸または高地経由へ切替検討。",
            "屋外設置資材・看板・仮設物の固定状況を再確認。",
            "建設・農業現場の作業中断判断を6時間以内に行えるよう待機体制を準備。",
            "顧客・現場担当へ早期警戒通知 (LINE/Slack/Email) をマルチチャネルで配信。",
          ],
    model: "deterministic-fallback",
    fallback: true,
  };
}
