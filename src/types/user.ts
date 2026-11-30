export interface UserResponse {
  id: number;
  coupleId: number;
  username: string;
  personalGold: number;
  level: number;
  strExp: number;
  intExp: number;
  weaExp: number;
  chaExp: number;
  equippedOutfitId: number | null;
}

export interface CreateUserRequest {
  username: string;
  coupleId: number;
}
