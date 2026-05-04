import api from "./api";
import type { Itinerary, ItineraryListItem, ItineraryGenerateRequest } from "@/types";

export const itineraryService = {
  list: async (): Promise<ItineraryListItem[]> => {
    const { data } = await api.get("/itineraries");
    return data;
  },

  get: async (id: string): Promise<Itinerary> => {
    const { data } = await api.get(`/itineraries/${id}`);
    return data;
  },

  generate: async (request: ItineraryGenerateRequest): Promise<Itinerary> => {
    const { data } = await api.post("/itineraries/generate", request);
    return data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/itineraries/${id}`);
  },

  share: async (id: string): Promise<{ share_token: string }> => {
    const { data } = await api.post(`/itineraries/${id}/share`);
    return data;
  },

  updateSpot: async (
    itineraryId: string,
    dayId: string,
    spotId: string,
    updates: Partial<{ order_index: number; scheduled_time: string; notes: string; estimated_cost: number }>
  ): Promise<void> => {
    await api.patch(`/itineraries/${itineraryId}/days/${dayId}/spots/${spotId}`, updates);
  },
};
