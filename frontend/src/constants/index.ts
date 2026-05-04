export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:8000/api/v1";

export const TRANSPORT_MODE_LABELS: Record<string, string> = {
  walking: "徒歩",
  transit: "電車・バス",
  bus: "バス",
  driving: "車",
};

export const CATEGORY_LABELS: Record<string, string> = {
  tourism: "観光",
  restaurant: "グルメ",
  souvenir: "お土産",
  accommodation: "宿泊",
  other: "その他",
};

export const RECOMMENDATION_CATEGORIES = [
  { key: "gourmet", label: "グルメ", icon: "🍜" },
  { key: "tourism", label: "観光", icon: "🗺️" },
  { key: "souvenir", label: "お土産", icon: "🎁" },
] as const;
