export interface PositionSync {
  coupleId: number;
  userId: number;
  username: string;
  x: number;
  y: number;
  animation: string;
}

export interface ChatMessage {
  coupleId: number;
  userId: number;
  username: string;
  message: string;
  emoji?: string;
  timestamp?: string;
}

export interface StickyNoteResponse {
  id: number;
  coupleId: number;
  authorId: number;
  content: string;
  posX: number;
  posY: number;
  createdAt: string;
}

export interface CreateStickyNoteRequest {
  coupleId: number;
  authorId: number;
  content: string;
  posX?: number;
  posY?: number;
}
