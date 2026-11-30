import { CoupleResponse } from "./couple";
import { UserResponse } from "./user";

export type CycleType = "DAILY" | "MONTHLY" | "YEARLY";
export type StatType = "STRENGTH" | "INTELLIGENCE" | "WEALTH" | "CHARISMA";
export type QuestStatus = "PENDING" | "COMPLETED";

export interface QuestResponse {
  id: number;
  coupleId: number;
  assigneeId: number;
  title: string;
  cycleType: CycleType;
  statType: StatType;
  expReward: number;
  goldReward: number;
  status: QuestStatus;
  createdAt: string;
  completedAt: string | null;
}

export interface CreateQuestRequest {
  coupleId: number;
  assigneeId: number;
  title: string;
  cycleType: CycleType;
  statType: StatType;
  expReward: number;
  goldReward: number;
}

export interface CompleteQuestResponse {
  quest: QuestResponse;
  user: UserResponse;
  couple: CoupleResponse;
  coOpBonusAwarded: boolean;
}
