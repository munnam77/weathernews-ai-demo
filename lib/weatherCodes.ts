// Open-Meteo / WMO weather code mapping → Japanese description + emoji
export const WEATHER_CODES: Record<number, { ja: string; emoji: string; en: string }> = {
  0: { ja: "快晴", emoji: "☀️", en: "Clear" },
  1: { ja: "晴れ", emoji: "🌤️", en: "Mainly clear" },
  2: { ja: "薄曇り", emoji: "⛅", en: "Partly cloudy" },
  3: { ja: "曇り", emoji: "☁️", en: "Overcast" },
  45: { ja: "霧", emoji: "🌫️", en: "Fog" },
  48: { ja: "着氷霧", emoji: "🌫️", en: "Depositing rime fog" },
  51: { ja: "弱い霧雨", emoji: "🌦️", en: "Light drizzle" },
  53: { ja: "霧雨", emoji: "🌦️", en: "Moderate drizzle" },
  55: { ja: "強い霧雨", emoji: "🌧️", en: "Dense drizzle" },
  56: { ja: "弱い着氷性霧雨", emoji: "🌧️", en: "Light freezing drizzle" },
  57: { ja: "着氷性霧雨", emoji: "🌧️", en: "Dense freezing drizzle" },
  61: { ja: "小雨", emoji: "🌧️", en: "Slight rain" },
  63: { ja: "雨", emoji: "🌧️", en: "Moderate rain" },
  65: { ja: "豪雨", emoji: "⛈️", en: "Heavy rain" },
  66: { ja: "弱い着氷性雨", emoji: "🌧️", en: "Light freezing rain" },
  67: { ja: "着氷性雨", emoji: "🌧️", en: "Heavy freezing rain" },
  71: { ja: "小雪", emoji: "🌨️", en: "Slight snow" },
  73: { ja: "雪", emoji: "🌨️", en: "Moderate snow" },
  75: { ja: "大雪", emoji: "❄️", en: "Heavy snow" },
  77: { ja: "霧雪", emoji: "🌨️", en: "Snow grains" },
  80: { ja: "弱いにわか雨", emoji: "🌦️", en: "Slight rain showers" },
  81: { ja: "にわか雨", emoji: "🌧️", en: "Moderate showers" },
  82: { ja: "激しいにわか雨", emoji: "⛈️", en: "Violent rain showers" },
  85: { ja: "弱いにわか雪", emoji: "🌨️", en: "Slight snow showers" },
  86: { ja: "激しいにわか雪", emoji: "❄️", en: "Heavy snow showers" },
  95: { ja: "雷雨", emoji: "⛈️", en: "Thunderstorm" },
  96: { ja: "ひょうを伴う雷雨", emoji: "⛈️", en: "Thunderstorm with slight hail" },
  99: { ja: "激しい雷雨", emoji: "⛈️", en: "Thunderstorm with heavy hail" },
};

export function describeWeather(code: number): { ja: string; emoji: string; en: string } {
  return WEATHER_CODES[code] ?? { ja: "不明", emoji: "❓", en: "Unknown" };
}
