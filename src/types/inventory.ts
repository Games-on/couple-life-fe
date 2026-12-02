export type ItemType = "HOUSE" | "CAR" | "DECOR" | "OUTFIT" | "PET";

export interface ItemResponse {
  id: number;
  name: string;
  type: ItemType;
  price: number;
  assetUrl: string;
  description: string;
}

export interface CoupleInventoryResponse {
  id: number;
  coupleId: number;
  item: ItemResponse;
  slotCode: string | null;
  gridX: number | null;
  gridY: number | null;
  rotation?: number;
  acquiredAt: string;
}

export interface PurchaseItemRequest {
  coupleId: number;
  itemId: number;
  useCoupleFund: boolean;
  userId?: number;
}

export interface EquipItemRequest {
  coupleId: number;
  inventoryId: number;
  userId?: number;
}

export interface PlaceDecorRequest {
  slotCode?: string;
  gridX?: number;
  gridY?: number;
  rotation?: number;
}
