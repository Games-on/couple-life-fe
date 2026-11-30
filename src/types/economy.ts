export interface GoldTransferRequest {
  userId: number;
  amount: number;
}

export interface GoldBalanceResponse {
  coupleId: number;
  coupleGold: number;
  userId: number;
  personalGold: number;
}
