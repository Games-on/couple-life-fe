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
import { formatShortItemName, getItemRarity } from "@/types/game";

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
      <div className="w-full max-w-4xl bg-slate-900/90 backdrop-blur-xl border border-white/15 rounded-3xl shadow-2xl flex flex-col overflow-hidden max-h-[88vh]">
        {/* Header */}
        <div className="px-6 py-3.5 border-b border-white/10 flex items-center justify-between bg-black/25">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Backpack className="w-4 h-4 text-violet-400" />
            Kho Đồ (<span className="text-pink-300 capitalize">{currentUser?.username}</span>)
          </h2>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                onClose();
                onOpenShop();
              }}
              className="text-xs px-3 py-1 rounded-full bg-pink-500/20 hover:bg-pink-500/35 text-pink-300 border border-pink-500/40 font-semibold transition"
            >
              + Cửa Hàng
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="px-6 py-2.5 bg-white/[0.03] border-b border-white/10 flex flex-wrap items-center gap-2">
          {[
            { type: "HOUSE" as ItemType, label: "Nhà", icon: Home },
            { type: "CAR" as ItemType, label: "Xe", icon: Car },
            { type: "OUTFIT" as ItemType, label: "Trang Phục", icon: Shirt },
            { type: "DECOR" as ItemType, label: "Nội Thất", icon: Sofa },
          ].map((tab) => {
            const Icon = tab.icon;
            const count = inventory.filter((i) => i.item.type === tab.type).length;
            return (
              <button
                key={tab.type}
                onClick={() => setActiveTab(tab.type)}
                className={`flex items-center gap-1.5 text-xs px-3.5 py-1.5 rounded-full font-semibold transition ${
                  activeTab === tab.type
                    ? "bg-violet-600 text-white shadow-md shadow-violet-500/25"
                    : "bg-white/5 text-slate-300 hover:bg-white/10"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
                <span className="text-[10px] opacity-80">({count})</span>
              </button>
            );
          })}
        </div>

        {/* RPG Rarity Owned Grid */}
        <div className="p-5 overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="py-12 text-center flex flex-col items-center gap-3 text-slate-400">
              <p className="text-xs">Chưa có vật phẩm.</p>
              <button
                onClick={() => {
                  onClose();
                  onOpenShop();
                }}
                className="px-4 py-2 rounded-full bg-pink-500 text-white text-xs font-semibold"
              >
                Mở Cửa Hàng
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
              {filtered.map((inv) => {
                const active = isEquipped(inv);
                const rarity = getItemRarity(inv.item.price);

                return (
                  <div
                    key={inv.id}
                    title={inv.item.description}
                    className={`group rounded-2xl p-3 flex flex-col justify-between gap-2.5 transition border shadow-lg ${
                      active
                        ? "bg-violet-950/50 border-emerald-400/70 shadow-emerald-500/15"
                        : `bg-white/[0.06] ${rarity.borderClass}`
                    }`}
                  >
                    <div className="relative h-32 w-full rounded-xl bg-gradient-to-b from-black/30 to-white/[0.04] flex items-center justify-center p-2 overflow-hidden">
                      <img
                        src={inv.item.assetUrl}
                        alt={inv.item.name}
                        className="max-h-full max-w-full object-contain drop-shadow-xl"
                      />
                      {active && (
                        <span className="absolute top-1.5 left-1.5 text-[10px] font-bold text-emerald-300 bg-emerald-950/90 border border-emerald-400/50 px-2 py-0.5 rounded-full flex items-center gap-1">
                          <Check className="w-3 h-3" />
                          {inv.item.type === "DECOR" ? "Đã đặt" : "Đang dùng"}
                        </span>
                      )}
                      <div className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-200 absolute inset-x-1.5 bottom-1.5 bg-slate-950/90 backdrop-blur-md text-[10px] text-slate-200 p-2 rounded-lg border border-white/15 line-clamp-3 leading-snug">
                        {inv.item.description}
                      </div>
                    </div>

                    <h3 className="text-xs font-bold text-white line-clamp-1 text-center">
                      {formatShortItemName(inv.item.name)}
                    </h3>

                    <div className="flex items-center gap-1.5">
                      {inv.item.type === "DECOR" ? (
                        <>
                          <button
                            onClick={() => {
                              onClose();
                              onStartPlaceDecor(inv);
                            }}
                            className="flex-1 text-[11px] py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold flex items-center justify-center gap-1 transition"
                          >
                            <MapPin className="w-3 h-3" />
                            {active ? "Dời" : "Đặt"}
                          </button>
                          {active && (
                            <button
                              onClick={() => onUnplaceDecor(inv.id)}
                              className="p-1.5 rounded-xl bg-slate-800 hover:bg-rose-500/25 hover:text-rose-300 text-slate-300 transition border border-white/10"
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
                          className={`flex-1 text-[11px] py-1.5 rounded-xl font-bold transition flex items-center justify-center gap-1 ${
                            active
                              ? "bg-emerald-500/15 text-emerald-300 cursor-default border border-emerald-500/30"
                              : "bg-gradient-to-r from-violet-500 to-fuchsia-500 hover:from-violet-400 hover:to-fuchsia-400 text-white shadow"
                          }`}
                        >
                          {active ? <Check className="w-3.5 h-3.5" /> : "Trang Bị"}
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
