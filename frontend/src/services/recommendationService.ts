import api from "./api";
import type { RecommendationItem, RecommendationCategory } from "@/types";

export interface RecommendationRequest {
  destination: string;
  category: RecommendationCategory;
  preferences?: string[];
  budget?: number;
}

export interface RecommendationResponse {
  destination: string;
  category: string;
  items: RecommendationItem[];
}

export const recommendationService = {
  get: async (request: RecommendationRequest): Promise<RecommendationResponse> => {
    const { data } = await api.post("/recommendations", request);
    return data;
  },
};
