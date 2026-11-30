import { apiRequest } from "./apiClient";
import {
  DailyLearningResponse,
  CreateDailyLearningRequest,
} from "@/types/journal";

export const dailyLearningService = {
  getByCoupleId: (coupleId: number) =>
    apiRequest<DailyLearningResponse[]>(
      `/api/daily-learnings/couple/${coupleId}`
    ),
  createLearning: (dto: CreateDailyLearningRequest) =>
    apiRequest<DailyLearningResponse>("/api/daily-learnings", {
      method: "POST",
      body: JSON.stringify(dto),
    }),
};
