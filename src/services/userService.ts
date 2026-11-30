import { apiRequest } from "./apiClient";
import { UserResponse, CreateUserRequest } from "@/types/user";

export const userService = {
  getById: (id: number) => apiRequest<UserResponse>(`/api/users/${id}`),
  getByCoupleId: (coupleId: number) =>
    apiRequest<UserResponse[]>(`/api/users/couple/${coupleId}`),
  createUser: (dto: CreateUserRequest) =>
    apiRequest<UserResponse>("/api/users", {
      method: "POST",
      body: JSON.stringify(dto),
    }),
};
