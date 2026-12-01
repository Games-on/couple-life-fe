"use client";

import { useState } from "react";
import {
  X,
  Home,
  Car,
  Shirt,
  Sofa,
  Check,
  MapPin,
  ArchiveRestore,
  Backpack,
} from "lucide-react";
import { CoupleInventoryResponse, ItemType } from "@/types/inventory";
import { CoupleResponse } from "@/types/couple";
import { UserResponse } from "@/types/user";

interface InventoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  inventory: CoupleInventoryResponse[];
  couple: CoupleResponse | null;
  currentUser: UserResponse | null;
  onEquipItem: (inventoryId: number) => void;
  onStartPlaceDecor: (inv: CoupleInventoryResponse) => void;
  onUnplaceDecor: (inventoryId: number) => void;
  onOpenShop: () => void;
}

export function InventoryModal({
  isOpen,
  onClose,
  inventory,
  couple,
  currentUser,
  onEquipItem,
  onStartPlaceDecor,
  onUnplaceDecor,
  onOpenShop,
}: InventoryModalProps) {
  const [activeTab, setActiveTab] = useState<ItemType>("HOUSE");

  if (!isOpen) return null;

  const filtered = inventory.filter((inv) => inv.item.type === activeTab);

  const isEquipped = (inv: CoupleInventoryResponse) => {
    if (inv.item.type === "HOUSE") {
      return couple?.activeHouseItemId
        ? couple.activeHouseItemId === inv.item.id
        : couple?.houseLevel === 1 && inv.item.id === 1;
    }
    if (inv.item.type === "CAR") {
      return couple?.activeCarId === inv.item.id;
    }
    if (inv.item.type === "OUTFIT") {
      return currentUser?.equippedOutfitId === inv.item.id;
    }
    return inv.gridX !== null && inv.gridY !== null;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4">
      <div className="w-full max-w-4xl bg-[#19152b] border border-white/15 rounded-3xl shadow-2xl flex flex-col overflow-hidden max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between bg-[#141023]">
          <div>
            <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <Backpack className="w-4 h-4 text-violet-400" />
              Kho Tài Sản, Tủ Quần Áo & Studio Bài Trí
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Trang bị Nhà, Xe, Đồ Đôi cho nhân vật <strong className="text-pink-300 capitalize">{currentUser?.username}</strong> hoặc sắp xếp nội thất
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-6 py-3 bg-[#211c36] border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { type: "HOUSE" as ItemType, label: "Nhà Đã Mua", icon: Home },
              { type: "CAR" as ItemType, label: "Gara Xe", icon: Car },
              { type: "OUTFIT" as ItemType, label: "Tủ Quần Áo", icon: Shirt },
              { type: "DECOR" as ItemType, label: "Nội Thất Phòng", icon: Sofa },
            ].map((tab) => {
              const Icon = tab.icon;
              const count = inventory.filter((i) => i.item.type === tab.type).length;
              return (
                <button
                  key={tab.type}
                  onClick={() => setActiveTab(tab.type)}
                  className={`flex items-center gap-1.5 text-xs px-3.5 py-2 rounded-xl font-semibold transition ${
                    activeTab === tab.type
                      ? "bg-violet-600 text-white shadow-md shadow-violet-500/25"
                      : "bg-slate-800/80 text-slate-300 hover:bg-slate-700"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                  <span className="text-[10px] opacity-80">({count})</span>
                </button>
              );
            })}
          </div>

          <button
            onClick={() => {
              onClose();
              onOpenShop();
            }}
            className="text-xs px-3.5 py-2 rounded-xl bg-pink-500/20 hover:bg-pink-500/35 text-pink-300 border border-pink-500/40 font-semibold transition"
          >
            + Mua Thêm Đồ
          </button>
        </div>

        {/* Owned Items Grid */}
        <div className="p-6 overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="py-12 text-center flex flex-col items-center gap-3 text-slate-400">
              <p className="text-sm">Bạn chưa sở hữu vật phẩm nào trong mục này.</p>
              <button
                onClick={() => {
                  onClose();
                  onOpenShop();
                }}
                className="px-4 py-2 rounded-xl bg-pink-500 text-white text-xs font-semibold"
              >
                Ghé Cửa Hàng Ngay
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((inv) => {
                const active = isEquipped(inv);

                return (
                  <div
                    key={inv.id}
                    className={`rounded-2xl p-4 flex flex-col justify-between gap-3 transition border ${
                      active
                        ? "bg-violet-950/50 border-violet-400/60 shadow-lg shadow-violet-500/10"
                        : "bg-[#25203b] border-white/10 hover:border-white/25"
                    }`}
                  >
                    <div>
                      <div className="relative h-32 w-full rounded-xl bg-gradient-to-b from-[#161229] to-[#2c2548] border border-white/10 flex items-center justify-center p-2 mb-3">
                        <img
                          src={inv.item.assetUrl}
                          alt={inv.item.name}
                          className="max-h-full max-w-full object-contain drop-shadow-xl"
                        />
                        {active && (
                          <span className="absolute top-2 left-2 text-[10px] font-bold text-emerald-300 bg-emerald-950/90 border border-emerald-400/50 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                            <Check className="w-3 h-3" />
                            {inv.item.type === "DECOR"
                              ? `Đang đặt (${inv.gridX}, ${inv.gridY})`
                              : "Đang dùng"}
                          </span>
                        )}
                      </div>

                      <h3 className="text-xs font-bold text-slate-100 line-clamp-1">
                        {inv.item.name}
                      </h3>
                      <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">
                        {inv.item.description}
                      </p>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-2 pt-2 border-t border-white/10">
                      {inv.item.type === "DECOR" ? (
                        <>
                          <button
                            onClick={() => {
                              onClose();
                              onStartPlaceDecor(inv);
                            }}
                            className="flex-1 text-xs py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold flex items-center justify-center gap-1 transition"
                          >
                            <MapPin className="w-3.5 h-3.5" />
                            {active ? "Di Chuyển" : "Đặt Vào Phòng"}
                          </button>
                          {active && (
                            <button
                              onClick={() => onUnplaceDecor(inv.id)}
                              className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-rose-500/20 hover:text-rose-300 text-slate-300 text-xs transition border border-white/10"
                              title="Cất vào kho"
                            >
                              <ArchiveRestore className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </>
                      ) : (
                        <button
                          onClick={() => onEquipItem(inv.id)}
                          disabled={active}
                          className={`flex-1 text-xs py-2 rounded-xl font-semibold transition ${
                            active
                              ? "bg-slate-800 text-slate-400 cursor-default"
                              : "bg-gradient-to-r from-violet-500 to-fuchsia-500 hover:from-violet-400 hover:to-fuchsia-400 text-white shadow-md"
                          }`}
                        >
                          {active ? "Đang Sử Dụng" : "Sử Dụng / Trang Bị"}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
