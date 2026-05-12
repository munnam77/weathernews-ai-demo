import type { Metadata } from "next";
import { Noto_Sans_JP } from "next/font/google";
import "./globals.css";
import "leaflet/dist/leaflet.css";

const notoJP = Noto_Sans_JP({
  variable: "--font-noto-sans-jp",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "900"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "AeroSense — AI気象データ分析・災害予測支援システム",
  description:
    "リアルタイム気象データ × AI異常検知 × 多源データ統合。豪雨・台風・地震をひとつのダッシュボードで監視。",
  metadataBase: new URL("https://weathernews-ai-demo.vercel.app"),
  openGraph: {
    title: "AeroSense — AI気象データ分析・災害予測支援システム",
    description:
      "リアルタイム気象データ × AI異常検知 × 多源データ統合。",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" className={`${notoJP.variable} antialiased`}>
      <body className="min-h-screen text-foreground">{children}</body>
    </html>
  );
}
