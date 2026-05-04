export type TransportMode = "walking" | "transit" | "bus" | "driving";
export type SpotCategory = "tourism" | "restaurant" | "souvenir" | "accommodation" | "other";
export type RecommendationCategory = "gourmet" | "tourism" | "souvenir";

export interface User {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  preferred_language: string;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export interface ItinerarySpot {
  id: string;
  order_index: number;
  name: string;
  category: SpotCategory;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  place_id: string | null;
  visit_duration_minutes: number | null;
  scheduled_time: string | null;
  estimated_cost: number | null;
  notes: string | null;
}

export interface ItineraryDay {
  id: string;
  day_number: number;
  date: string;
  notes: string | null;
  spots: ItinerarySpot[];
}

export interface Itinerary {
  id: string;
  title: string;
  destination: string;
  start_date: string;
  end_date: string;
  budget: number | null;
  transport_mode: TransportMode;
  is_shared: boolean;
  share_token: string | null;
  days: ItineraryDay[];
}

export interface ItineraryListItem {
  id: string;
  title: string;
  destination: string;
  start_date: string;
  end_date: string;
  is_shared: boolean;
}

export interface ItineraryGenerateRequest {
  destination: string;
  places: string[];
  start_date: string;
  end_date: string;
  daily_start_time?: string;
  daily_end_time?: string;
  budget?: number;
  transport_mode?: TransportMode;
}

export interface SpotSearchResult {
  place_id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  rating: number | null;
  price_level: number | null;
  category: SpotCategory;
  photo_url: string | null;
}

export interface RecommendationItem {
  name: string;
  description: string;
  category: string;
  estimated_cost: number | null;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  rating: number | null;
  tags: string[];
  reason: string;
}

export interface RouteInfo {
  total_distance_meters: number;
  total_duration_seconds: number;
  transport_mode: TransportMode;
  polyline: string;
}
