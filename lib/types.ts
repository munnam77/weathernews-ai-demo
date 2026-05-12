export type Prefecture = {
  id: string;
  nameJa: string;
  nameEn: string;
  region: string;
  lat: number;
  lon: number;
  jmaCode: string;
};

export type RiskLevel = "calm" | "watch" | "advisory" | "warning" | "emergency";

export type WeatherSnapshot = {
  prefectureId: string;
  fetchedAt: string;
  temperature: number;
  apparentTemperature: number;
  humidity: number;
  precipitation: number;
  precipitationProbabilityMax: number;
  windSpeed: number;
  windGusts: number;
  weatherCode: number;
  conditionJa: string;
  cloudCover: number;
  pressure: number;
  uvIndex: number;
  forecast: HourlyPoint[];
  daily: DailyPoint[];
};

export type HourlyPoint = {
  time: string;
  temperature: number;
  precipitation: number;
  precipitationProbability: number;
  windSpeed: number;
  weatherCode: number;
};

export type DailyPoint = {
  date: string;
  tempMax: number;
  tempMin: number;
  precipitationSum: number;
  windSpeedMax: number;
  weatherCode: number;
};

export type RiskAssessment = {
  prefectureId: string;
  level: RiskLevel;
  score: number;
  triggers: string[];
  headline: string;
};

export type ActiveAlert = {
  id: string;
  prefectureId: string;
  prefectureName: string;
  category: "豪雨" | "台風" | "強風" | "雷" | "高潮" | "波浪" | "大雪" | "熱中症" | "乾燥" | "濃霧";
  severity: "注意報" | "警報" | "特別警報";
  message: string;
  issuedAt: string;
  expectedPeak?: string;
  source: "JMA" | "AeroSense AI" | "Open-Meteo";
};

export type EarthquakeEvent = {
  id: string;
  magnitude: number;
  place: string;
  placeJa?: string;
  time: number;
  lat: number;
  lon: number;
  depth: number;
  tsunami: number;
};

export type EONETEvent = {
  id: string;
  title: string;
  category: string;
  date: string;
  lat?: number;
  lon?: number;
  link?: string;
};

export type NotificationChannel = "LINE" | "Slack" | "Email" | "SMS" | "Webhook";

export type NotificationPreview = {
  channel: NotificationChannel;
  to: string;
  subject?: string;
  body: string;
  triggeredAt: string;
  triggerAlertId: string;
};

export type AIAnalysis = {
  generatedAt: string;
  prefectureId: string;
  headline: string;
  body: string;
  riskFactors: { label: string; severity: RiskLevel; note: string }[];
  recommendations: string[];
  model: string;
  fallback?: boolean;
};
