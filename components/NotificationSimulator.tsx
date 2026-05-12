"use client";
import { useState } from "react";
import type { NotificationPreview, NotificationChannel, ActiveAlert } from "@/lib/types";

const CHANNELS: { id: NotificationChannel; label: string; color: string; icon: React.ReactNode }[] = [
  {
    id: "LINE",
    label: "LINE",
    color: "#06c755",
    icon: <span className="font-bold text-[11px]">LINE</span>,
  },
  {
    id: "Slack",
    label: "Slack",
    color: "#4a154b",
    icon: (
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor">
        <path d="M5.04 15.16a2.52 2.52 0 1 1-2.52-2.52h2.52v2.52zm1.26 0a2.52 2.52 0 0 1 5.04 0v6.32a2.52 2.52 0 1 1-5.04 0v-6.32zM8.82 5.04a2.52 2.52 0 1 1 2.52-2.52v2.52H8.82zm0 1.26a2.52 2.52 0 0 1 0 5.04H2.52a2.52 2.52 0 1 1 0-5.04h6.3zM18.96 8.82a2.52 2.52 0 1 1 2.52 2.52h-2.52V8.82zm-1.26 0a2.52 2.52 0 0 1-5.04 0V2.52a2.52 2.52 0 1 1 5.04 0v6.3zM15.16 18.96a2.52 2.52 0 1 1-2.52 2.52v-2.52h2.52zm0-1.26a2.52 2.52 0 0 1 0-5.04h6.32a2.52 2.52 0 1 1 0 5.04h-6.32z" />
      </svg>
    ),
  },
  {
    id: "Email",
    label: "Email",
    color: "#38bdf8",
    icon: <span className="text-[12px]">✉</span>,
  },
  {
    id: "Webhook",
    label: "Webhook",
    color: "#a78bfa",
    icon: <span className="text-[12px]">⚡</span>,
  },
];

export default function NotificationSimulator({
  notifications,
  onClear,
}: {
  notifications: NotificationPreview[];
  onClear: () => void;
}) {
  const [activeChannel, setActiveChannel] = useState<NotificationChannel>("LINE");
  const filtered = notifications.filter((n) => n.channel === activeChannel);

  return (
    <div className="glass rounded-2xl p-4 h-full flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="text-[13px] font-bold flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-sky-400" />
            通知配信シミュレータ
          </h3>
          <p className="text-[10px] text-foreground-muted mt-0.5">
            マルチチャネル早期警戒通知 (リアルタイムプレビュー)
          </p>
        </div>
        {notifications.length > 0 && (
          <button
            onClick={onClear}
            className="text-[10px] text-foreground-muted hover:text-foreground transition-colors"
          >
            クリア
          </button>
        )}
      </div>

      <div className="flex gap-1 mb-3">
        {CHANNELS.map((c) => {
          const count = notifications.filter((n) => n.channel === c.id).length;
          const active = activeChannel === c.id;
          return (
            <button
              key={c.id}
              onClick={() => setActiveChannel(c.id)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-[10.5px] transition-all border ${
                active ? "border-white/20 bg-white/[0.05]" : "border-white/5 bg-white/[0.02] text-foreground-muted hover:bg-white/[0.04]"
              }`}
              style={active ? { boxShadow: `0 0 12px ${c.color}30` } : {}}
            >
              <span style={{ color: c.color }}>{c.icon}</span>
              <span>{c.label}</span>
              {count > 0 && (
                <span className="ml-0.5 text-[9px] px-1 rounded-full bg-white/10">{count}</span>
              )}
            </button>
          );
        })}
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin -mr-2 pr-2 space-y-2">
        {filtered.length === 0 && (
          <div className="text-center py-8 text-foreground-muted text-[10.5px]">
            <div className="text-2xl mb-2">📭</div>
            通知はまだありません<br />
            <span className="text-[9.5px] opacity-70">警報パネルをクリックして配信</span>
          </div>
        )}
        {filtered.slice(0, 6).map((n, i) => (
          <NotificationCard key={i} preview={n} />
        ))}
      </div>
    </div>
  );
}

function NotificationCard({ preview }: { preview: NotificationPreview }) {
  if (preview.channel === "LINE") return <LinePreview p={preview} />;
  if (preview.channel === "Slack") return <SlackPreview p={preview} />;
  if (preview.channel === "Email") return <EmailPreview p={preview} />;
  return <WebhookPreview p={preview} />;
}

function LinePreview({ p }: { p: NotificationPreview }) {
  return (
    <div className="float-in rounded-xl border border-emerald-500/20 bg-emerald-500/[0.04] overflow-hidden">
      <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 border-b border-emerald-500/20">
        <div className="h-5 w-5 rounded-md bg-emerald-500 flex items-center justify-center text-[8px] font-bold text-white">
          LINE
        </div>
        <span className="text-[10px] text-emerald-300">{p.to}</span>
        <span className="ml-auto text-[9px] text-foreground-muted font-mono">{shortTime(p.triggeredAt)}</span>
      </div>
      <div className="p-3 text-[11px] whitespace-pre-wrap leading-relaxed">{p.body}</div>
    </div>
  );
}

function SlackPreview({ p }: { p: NotificationPreview }) {
  return (
    <div className="float-in rounded-xl border border-purple-500/20 bg-purple-500/[0.04] p-3">
      <div className="flex items-center gap-2 mb-1.5">
        <div className="h-5 w-5 rounded-md bg-purple-500 flex items-center justify-center text-[8px] font-bold text-white">
          #
        </div>
        <span className="text-[11px] font-bold">aerosense-alerts</span>
        <span className="text-[9px] text-foreground-muted ml-auto">{shortTime(p.triggeredAt)}</span>
      </div>
      <div className="text-[11px] whitespace-pre-wrap leading-relaxed pl-7">{p.body}</div>
    </div>
  );
}

function EmailPreview({ p }: { p: NotificationPreview }) {
  return (
    <div className="float-in rounded-xl border border-sky-500/20 bg-sky-500/[0.03] overflow-hidden">
      <div className="p-2.5 border-b border-sky-500/15 text-[10px]">
        <div><span className="text-foreground-muted">To:</span> {p.to}</div>
        <div><span className="text-foreground-muted">Subject:</span> <span className="font-medium">{p.subject}</span></div>
        <div><span className="text-foreground-muted">From:</span> AeroSense Alert &lt;noreply@aerosense.jp&gt;</div>
      </div>
      <div className="p-3 text-[11px] whitespace-pre-wrap leading-relaxed">{p.body}</div>
    </div>
  );
}

function WebhookPreview({ p }: { p: NotificationPreview }) {
  return (
    <div className="float-in rounded-xl border border-violet-500/20 bg-violet-500/[0.04] p-3 font-mono text-[10px]">
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-violet-300">POST {p.to}</span>
        <span className="text-[9px] text-foreground-muted">{shortTime(p.triggeredAt)}</span>
      </div>
      <pre className="whitespace-pre-wrap leading-relaxed text-foreground-muted">{p.body}</pre>
    </div>
  );
}

function shortTime(iso: string): string {
  return new Intl.DateTimeFormat("ja-JP", {
    timeZone: "Asia/Tokyo",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(new Date(iso));
}

export function buildNotification(alert: ActiveAlert, channel: NotificationChannel): NotificationPreview {
  const base = {
    triggeredAt: new Date().toISOString(),
    triggerAlertId: alert.id,
    channel,
  };
  if (channel === "LINE") {
    return {
      ...base,
      to: "公式アカウント → 法人運用グループ",
      body: `【${alert.severity}】${alert.prefectureName} ${alert.category}\n\n${alert.message}\n\n発令時刻: ${shortTime(alert.issuedAt)}\nソース: ${alert.source}\n\n詳細はダッシュボードでご確認ください。`,
    };
  }
  if (channel === "Slack") {
    return {
      ...base,
      to: "#aerosense-alerts",
      body: `:rotating_light: *${alert.severity} — ${alert.prefectureName}*\n• カテゴリ: ${alert.category}\n• 詳細: ${alert.message}\n• 発令: ${shortTime(alert.issuedAt)}\n• Source: \`${alert.source}\`\n<https://weathernews-ai-demo.vercel.app|ダッシュボードを開く>`,
    };
  }
  if (channel === "Email") {
    return {
      ...base,
      to: "ops-team@example.co.jp",
      subject: `[${alert.severity}] ${alert.prefectureName} ${alert.category} — 即時対応推奨`,
      body: `${alert.prefectureName}にて ${alert.severity}相当 の気象リスクを検出しました。\n\n■ カテゴリ: ${alert.category}\n■ 詳細: ${alert.message}\n■ 発令時刻: ${shortTime(alert.issuedAt)}\n■ ソース: ${alert.source}\n\n推奨アクション:\n・現場担当者への通知配信\n・関連業務 (配送/施工/イベント) のリスケジュール検討\n・状況の継続監視\n\n— AeroSense Auto Notification`,
    };
  }
  return {
    ...base,
    to: "https://hooks.example.com/aerosense",
    body: JSON.stringify(
      {
        event: "alert.triggered",
        severity: alert.severity,
        prefecture: alert.prefectureName,
        category: alert.category,
        message: alert.message,
        source: alert.source,
        timestamp: alert.issuedAt,
      },
      null,
      2
    ),
  };
}
