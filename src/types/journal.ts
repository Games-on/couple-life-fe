export interface DailyLearningResponse {
  id: number;
  coupleId: number;
  userId: number;
  content: string;
  learnedDate: string;
  createdAt: string;
}

export interface CreateDailyLearningRequest {
  coupleId: number;
  userId: number;
  content: string;
}
