import { apiRequest } from "./apiClient";
import {
  ItemResponse,
  CoupleInventoryResponse,
  PurchaseItemRequest,
  EquipItemRequest,
  PlaceDecorRequest,
  ItemType,
} from "@/types/inventory";

export const inventoryService = {
  getItems: (type?: ItemType) => {
    const query = type ? `?type=${type}` : "";
    return apiRequest<ItemResponse[]>(`/api/inventory/items${query}`);
  },
  getItemUpgrades: (itemId: number) =>
    apiRequest<ItemResponse[]>(`/api/inventory/items/${itemId}/upgrades`),
  getCoupleInventory: (coupleId: number) =>
    apiRequest<CoupleInventoryResponse[]>(`/api/inventory/couple/${coupleId}`),
  purchaseItem: (dto: PurchaseItemRequest) =>
    apiRequest<CoupleInventoryResponse>("/api/inventory/purchase", {
      method: "POST",
      body: JSON.stringify(dto),
    }),
  equipItem: (dto: EquipItemRequest) =>
    apiRequest<CoupleInventoryResponse>("/api/inventory/equip", {
      method: "POST",
      body: JSON.stringify(dto),
    }),
  placeDecor: (inventoryId: number, dto: PlaceDecorRequest) =>
    apiRequest<CoupleInventoryResponse>(`/api/inventory/${inventoryId}/place`, {
      method: "PUT",
      body: JSON.stringify(dto),
    }),
  unplaceDecor: (inventoryId: number) =>
    apiRequest<CoupleInventoryResponse>(`/api/inventory/${inventoryId}/unplace`, {
      method: "PUT",
    }),
};
