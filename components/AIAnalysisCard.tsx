"use client";
import { useEffect, useState } from "react";
import { levelMeta } from "@/lib/risk";
import type { AIAnalysis, RiskLevel } from "@/lib/types";
import { getPrefecture } from "@/lib/prefectures";

export default function AIAnalysisCard({ prefectureId }: { prefectureId: string }) {
  const [analysis, setAnalysis] = useState<AIAnalysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);

  const fetchAnalysis = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/ai-analysis?prefecture=${prefectureId}`);
      if (!res.ok) throw new Error(`API ${res.status}`);
      const data = await res.json();
      setAnalysis(data);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
      setGenerating(false);
    }
  };

  useEffect(() => {
    fetchAnalysis();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefectureId]);

  const pref = getPrefecture(prefectureId);

  return (
    <div className="glass rounded-2xl p-5 h-full flex flex-col relative overflow-hidden">
      <div className="absolute -top-20 -right-20 h-48 w-48 rounded-full blur-3xl bg-gradient-to-br from-fuchsia-500/20 to-transparent" />
      <div className="absolute -bottom-20 -left-20 h-48 w-48 rounded-full blur-3xl bg-gradient-to-tr from-sky-500/20 to-transparent" />

      <div className="relative flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-fuchsia-500 to-sky-500 flex items-center justify-center shadow-lg shadow-fuchsia-500/30">
            <svg viewBox="0 0 24 24" className="h-4 w-4 text-white" fill="none" stroke="currentColor" strokeWidth="2.4">
              <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" strokeLinecap="round" />
            </svg>
          </div>
          <div className="leading-tight">
            <div className="text-[13px] font-bold flex items-center gap-1.5">
              AI異常気象分析
              <span className="text-[9px] px-1.5 py-0.5 rounded bg-fuchsia-500/15 text-fuchsia-300 border border-fuchsia-500/30 uppercase tracking-wider">
                gpt-4o-mini
              </span>
            </div>
            <div className="text-[10px] text-foreground-muted">
              観測値 → AI生成リアルタイム ブリーフィング ({pref?.nameJa})
            </div>
          </div>
        </div>
        <button
          onClick={() => {
            setGenerating(true);
            fetchAnalysis();
          }}
          disabled={generating || loading}
          className="text-[10.5px] px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/10 hover:bg-fuchsia-500/15 hover:border-fuchsia-400/30 transition-all disabled:opacity-50"
        >
          {generating ? "生成中…" : "↻ 再生成"}
        </button>
      </div>

      <div className="relative flex-1 flex flex-col">
        {loading && !analysis && <LoadingPlaceholder />}
        {error && (
          <div className="text-[11px] text-red-300 bg-red-500/10 border border-red-500/30 rounded-xl p-3">
            生成エラー: {error}
          </div>
        )}
        {analysis && (
          <div className="space-y-3 float-in">
            <div>
              <div className="text-[14.5px] font-bold leading-snug">
                {analysis.headline}
              </div>
              {analysis.fallback && (
                <div className="text-[9px] text-yellow-300 mt-1">
                  ⚠ AI接続なし — 決定論的フォールバック (本番では gpt-4o-mini 経由)
                </div>
              )}
            </div>

            <p className="text-[11.5px] leading-relaxed text-foreground/90">
              {analysis.body}
            </p>

            {analysis.riskFactors.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-[9px] uppercase tracking-[0.18em] text-foreground-muted">
                  Risk Factors
                </div>
                {analysis.riskFactors.map((rf, i) => (
                  <RiskFactor key={i} {...rf} />
                ))}
              </div>
            )}

            {analysis.recommendations.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-[9px] uppercase tracking-[0.18em] text-foreground-muted">
                  企業向け推奨アクション
                </div>
                <ul className="space-y-1">
                  {analysis.recommendations.map((r, i) => (
                    <li key={i} className="text-[11px] flex items-start gap-2">
                      <span className="text-sky-400 shrink-0 mt-0.5">▸</span>
                      <span className="text-foreground/85">{r}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[9px] text-foreground-muted">
              <span>Generated {timeAgo(analysis.generatedAt)}</span>
              <span className="font-mono">{analysis.model}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function RiskFactor({ label, severity, note }: { label: string; severity: RiskLevel; note: string }) {
  const meta = levelMeta(severity);
  return (
    <div className={`rounded-lg px-2.5 py-1.5 ${meta.bgClass} border ${meta.borderClass}`}>
      <div className="flex items-center justify-between">
        <span className={`text-[11px] font-medium ${meta.textClass}`}>{label}</span>
        <span className={`text-[9px] uppercase tracking-wider ${meta.textClass}`}>{meta.ja}</span>
      </div>
      {note && <div className="text-[10px] text-foreground-muted mt-0.5 leading-snug">{note}</div>}
    </div>
  );
}

function LoadingPlaceholder() {
  return (
    <div className="space-y-2">
      <div className="h-5 w-3/4 rounded shimmer-bg bg-white/5" />
      <div className="space-y-1.5 mt-3">
        <div className="h-3 w-full rounded shimmer-bg bg-white/5" />
        <div className="h-3 w-[95%] rounded shimmer-bg bg-white/5" />
        <div className="h-3 w-[80%] rounded shimmer-bg bg-white/5" />
      </div>
      <div className="space-y-1.5 mt-3">
        <div className="h-7 rounded shimmer-bg bg-white/5" />
        <div className="h-7 rounded shimmer-bg bg-white/5" />
      </div>
      <div className="text-[10px] text-foreground-muted text-center mt-3">
        AI解析中… (gpt-4o-mini)
      </div>
    </div>
  );
}

function timeAgo(iso: string): string {
  const diff = Math.round((Date.now() - new Date(iso).getTime()) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.round(diff / 60)}m ago`;
  return `${Math.round(diff / 3600)}h ago`;
}
