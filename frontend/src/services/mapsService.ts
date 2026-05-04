import api from "./api";
import type { SpotSearchResult, RouteInfo, TransportMode, SpotCategory } from "@/types";

export interface SpotSearchRequest {
  query: string;
  latitude?: number;
  longitude?: number;
  radius_meters?: number;
  category?: SpotCategory;
}

export interface RouteRequest {
  origin_lat: number;
  origin_lng: number;
  destination_lat: number;
  destination_lng: number;
  waypoints?: Array<{ lat: number; lng: number }>;
  transport_mode?: TransportMode;
}

export const mapsService = {
  searchSpots: async (request: SpotSearchRequest): Promise<SpotSearchResult[]> => {
    const { data } = await api.post("/maps/search", request);
    return data;
  },

  getRoute: async (request: RouteRequest): Promise<RouteInfo> => {
    const { data } = await api.post("/maps/route", request);
    return data;
  },
};
