import { apiRequest } from "./apiClient";
import { GoldBalanceResponse, GoldTransferRequest } from "@/types/economy";

export const economyService = {
  getBalance: (coupleId: number, userId: number) =>
    apiRequest<GoldBalanceResponse>(
      `/api/economy/balance?coupleId=${coupleId}&userId=${userId}`
    ),
  depositToCoupleFund: (coupleId: number, dto: GoldTransferRequest) =>
    apiRequest<GoldBalanceResponse>(`/api/economy/couple/${coupleId}/deposit`, {
      method: "POST",
      body: JSON.stringify(dto),
    }),
};
