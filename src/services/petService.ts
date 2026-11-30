import { apiRequest } from "./apiClient";
import { PetResponse, FeedPetRequest } from "@/types/pet";

export const petService = {
  getPet: (coupleId: number) =>
    apiRequest<PetResponse>(`/api/pets/couple/${coupleId}`),
  feedPet: (dto: FeedPetRequest) =>
    apiRequest<PetResponse>("/api/pets/feed", {
      method: "POST",
      body: JSON.stringify(dto),
    }),
};
