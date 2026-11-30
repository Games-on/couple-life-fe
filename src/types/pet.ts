export interface PetResponse {
  id: number;
  coupleId: number;
  name: string;
  stage: "EGG" | "BABY" | "ADULT" | string;
  hunger: number;
  streakProgress: number;
  isHatched: boolean;
}

export interface FeedPetRequest {
  coupleId: number;
  amount: number;
}
