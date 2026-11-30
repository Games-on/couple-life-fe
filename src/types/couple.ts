export interface CoupleResponse {
  id: number;
  roomName: string;
  coupleGold: number;
  houseLevel: number;
  activeCarId: number | null;
  streakDays: number;
}

export interface CreateCoupleRequest {
  roomName: string;
}
