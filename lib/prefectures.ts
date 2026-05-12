import type { Prefecture } from "./types";

export const PREFECTURES: Prefecture[] = [
  { id: "hokkaido", nameJa: "北海道", nameEn: "Hokkaido", region: "北海道", lat: 43.0642, lon: 141.3469, jmaCode: "016000" },
  { id: "aomori", nameJa: "青森県", nameEn: "Aomori", region: "東北", lat: 40.8244, lon: 140.7400, jmaCode: "020000" },
  { id: "iwate", nameJa: "岩手県", nameEn: "Iwate", region: "東北", lat: 39.7036, lon: 141.1527, jmaCode: "030000" },
  { id: "miyagi", nameJa: "宮城県", nameEn: "Miyagi", region: "東北", lat: 38.2688, lon: 140.8721, jmaCode: "040000" },
  { id: "akita", nameJa: "秋田県", nameEn: "Akita", region: "東北", lat: 39.7186, lon: 140.1024, jmaCode: "050000" },
  { id: "yamagata", nameJa: "山形県", nameEn: "Yamagata", region: "東北", lat: 38.2404, lon: 140.3636, jmaCode: "060000" },
  { id: "fukushima", nameJa: "福島県", nameEn: "Fukushima", region: "東北", lat: 37.7503, lon: 140.4676, jmaCode: "070000" },
  { id: "ibaraki", nameJa: "茨城県", nameEn: "Ibaraki", region: "関東", lat: 36.3417, lon: 140.4468, jmaCode: "080000" },
  { id: "tochigi", nameJa: "栃木県", nameEn: "Tochigi", region: "関東", lat: 36.5658, lon: 139.8836, jmaCode: "090000" },
  { id: "gunma", nameJa: "群馬県", nameEn: "Gunma", region: "関東", lat: 36.3911, lon: 139.0608, jmaCode: "100000" },
  { id: "saitama", nameJa: "埼玉県", nameEn: "Saitama", region: "関東", lat: 35.8569, lon: 139.6489, jmaCode: "110000" },
  { id: "chiba", nameJa: "千葉県", nameEn: "Chiba", region: "関東", lat: 35.6047, lon: 140.1233, jmaCode: "120000" },
  { id: "tokyo", nameJa: "東京都", nameEn: "Tokyo", region: "関東", lat: 35.6895, lon: 139.6917, jmaCode: "130000" },
  { id: "kanagawa", nameJa: "神奈川県", nameEn: "Kanagawa", region: "関東", lat: 35.4475, lon: 139.6425, jmaCode: "140000" },
  { id: "niigata", nameJa: "新潟県", nameEn: "Niigata", region: "中部", lat: 37.9026, lon: 139.0233, jmaCode: "150000" },
  { id: "toyama", nameJa: "富山県", nameEn: "Toyama", region: "中部", lat: 36.6953, lon: 137.2113, jmaCode: "160000" },
  { id: "ishikawa", nameJa: "石川県", nameEn: "Ishikawa", region: "中部", lat: 36.5946, lon: 136.6256, jmaCode: "170000" },
  { id: "fukui", nameJa: "福井県", nameEn: "Fukui", region: "中部", lat: 36.0652, lon: 136.2216, jmaCode: "180000" },
  { id: "yamanashi", nameJa: "山梨県", nameEn: "Yamanashi", region: "中部", lat: 35.6635, lon: 138.5685, jmaCode: "190000" },
  { id: "nagano", nameJa: "長野県", nameEn: "Nagano", region: "中部", lat: 36.6513, lon: 138.1810, jmaCode: "200000" },
  { id: "gifu", nameJa: "岐阜県", nameEn: "Gifu", region: "中部", lat: 35.3912, lon: 136.7223, jmaCode: "210000" },
  { id: "shizuoka", nameJa: "静岡県", nameEn: "Shizuoka", region: "中部", lat: 34.9769, lon: 138.3831, jmaCode: "220000" },
  { id: "aichi", nameJa: "愛知県", nameEn: "Aichi", region: "中部", lat: 35.1802, lon: 136.9066, jmaCode: "230000" },
  { id: "mie", nameJa: "三重県", nameEn: "Mie", region: "近畿", lat: 34.7303, lon: 136.5086, jmaCode: "240000" },
  { id: "shiga", nameJa: "滋賀県", nameEn: "Shiga", region: "近畿", lat: 35.0045, lon: 135.8686, jmaCode: "250000" },
  { id: "kyoto", nameJa: "京都府", nameEn: "Kyoto", region: "近畿", lat: 35.0211, lon: 135.7556, jmaCode: "260000" },
  { id: "osaka", nameJa: "大阪府", nameEn: "Osaka", region: "近畿", lat: 34.6864, lon: 135.5200, jmaCode: "270000" },
  { id: "hyogo", nameJa: "兵庫県", nameEn: "Hyogo", region: "近畿", lat: 34.6913, lon: 135.1830, jmaCode: "280000" },
  { id: "nara", nameJa: "奈良県", nameEn: "Nara", region: "近畿", lat: 34.6851, lon: 135.8048, jmaCode: "290000" },
  { id: "wakayama", nameJa: "和歌山県", nameEn: "Wakayama", region: "近畿", lat: 34.2261, lon: 135.1675, jmaCode: "300000" },
  { id: "tottori", nameJa: "鳥取県", nameEn: "Tottori", region: "中国", lat: 35.5039, lon: 134.2377, jmaCode: "310000" },
  { id: "shimane", nameJa: "島根県", nameEn: "Shimane", region: "中国", lat: 35.4723, lon: 133.0505, jmaCode: "320000" },
  { id: "okayama", nameJa: "岡山県", nameEn: "Okayama", region: "中国", lat: 34.6618, lon: 133.9344, jmaCode: "330000" },
  { id: "hiroshima", nameJa: "広島県", nameEn: "Hiroshima", region: "中国", lat: 34.3963, lon: 132.4596, jmaCode: "340000" },
  { id: "yamaguchi", nameJa: "山口県", nameEn: "Yamaguchi", region: "中国", lat: 34.1859, lon: 131.4706, jmaCode: "350000" },
  { id: "tokushima", nameJa: "徳島県", nameEn: "Tokushima", region: "四国", lat: 34.0658, lon: 134.5594, jmaCode: "360000" },
  { id: "kagawa", nameJa: "香川県", nameEn: "Kagawa", region: "四国", lat: 34.3401, lon: 134.0434, jmaCode: "370000" },
  { id: "ehime", nameJa: "愛媛県", nameEn: "Ehime", region: "四国", lat: 33.8416, lon: 132.7660, jmaCode: "380000" },
  { id: "kochi", nameJa: "高知県", nameEn: "Kochi", region: "四国", lat: 33.5597, lon: 133.5311, jmaCode: "390000" },
  { id: "fukuoka", nameJa: "福岡県", nameEn: "Fukuoka", region: "九州", lat: 33.6064, lon: 130.4181, jmaCode: "400000" },
  { id: "saga", nameJa: "佐賀県", nameEn: "Saga", region: "九州", lat: 33.2494, lon: 130.2989, jmaCode: "410000" },
  { id: "nagasaki", nameJa: "長崎県", nameEn: "Nagasaki", region: "九州", lat: 32.7448, lon: 129.8737, jmaCode: "420000" },
  { id: "kumamoto", nameJa: "熊本県", nameEn: "Kumamoto", region: "九州", lat: 32.7898, lon: 130.7417, jmaCode: "430000" },
  { id: "oita", nameJa: "大分県", nameEn: "Oita", region: "九州", lat: 33.2382, lon: 131.6126, jmaCode: "440000" },
  { id: "miyazaki", nameJa: "宮崎県", nameEn: "Miyazaki", region: "九州", lat: 31.9111, lon: 131.4239, jmaCode: "450000" },
  { id: "kagoshima", nameJa: "鹿児島県", nameEn: "Kagoshima", region: "九州", lat: 31.5602, lon: 130.5581, jmaCode: "460100" },
  { id: "okinawa", nameJa: "沖縄県", nameEn: "Okinawa", region: "沖縄", lat: 26.2124, lon: 127.6809, jmaCode: "471000" },
];

export const PREFECTURE_BY_ID = new Map(PREFECTURES.map((p) => [p.id, p]));

export const REGIONS = ["北海道", "東北", "関東", "中部", "近畿", "中国", "四国", "九州", "沖縄"] as const;

export function getPrefecture(id: string): Prefecture | undefined {
  return PREFECTURE_BY_ID.get(id);
}
