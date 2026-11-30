import { apiRequest } from "./apiClient";
import { CoupleResponse, CreateCoupleRequest } from "@/types/couple";

export const coupleService = {
  getById: (id: number) => apiRequest<CoupleResponse>(`/api/couples/${id}`),
  getByRoomName: (roomName: string) =>
    apiRequest<CoupleResponse>(`/api/couples/room/${encodeURIComponent(roomName)}`),
  createCouple: (dto: CreateCoupleRequest) =>
    apiRequest<CoupleResponse>("/api/couples", {
      method: "POST",
      body: JSON.stringify(dto),
    }),
};
