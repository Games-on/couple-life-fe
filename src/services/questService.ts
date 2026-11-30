import { apiRequest } from "./apiClient";
import {
  QuestResponse,
  CreateQuestRequest,
  CompleteQuestResponse,
} from "@/types/quest";

export const questService = {
  getByCoupleId: (coupleId: number) =>
    apiRequest<QuestResponse[]>(`/api/quests/couple/${coupleId}`),
  createQuest: (dto: CreateQuestRequest) =>
    apiRequest<QuestResponse>("/api/quests", {
      method: "POST",
      body: JSON.stringify(dto),
    }),
  completeQuest: (id: number) =>
    apiRequest<CompleteQuestResponse>(`/api/quests/${id}/complete`, {
      method: "POST",
    }),
};
