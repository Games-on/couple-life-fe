import { apiRequest } from "./apiClient";
import { StickyNoteResponse, CreateStickyNoteRequest } from "@/types/interaction";

export const stickyNoteService = {
  getByCoupleId: (coupleId: number) =>
    apiRequest<StickyNoteResponse[]>(`/api/sticky-notes/couple/${coupleId}`),
  createNote: (dto: CreateStickyNoteRequest) =>
    apiRequest<StickyNoteResponse>("/api/sticky-notes", {
      method: "POST",
      body: JSON.stringify(dto),
    }),
  deleteNote: (id: number) =>
    apiRequest<void>(`/api/sticky-notes/${id}`, {
      method: "DELETE",
    }),
};
