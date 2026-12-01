"use client";

import { useState } from "react";
import { X, Home, Car, Shirt, Sparkles, Coins, Wallet, CheckCircle2 } from "lucide-react";
import {
  ItemResponse,
  ItemType,
  PurchaseItemRequest,
  CoupleInventoryResponse,
} from "@/types/inventory";

interface ShopModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: ItemResponse[];
  inventory: CoupleInventoryResponse[];
  coupleGold: number;
  personalGold: number;
  coupleId: number;
  userId: number;
  onPurchase: (dto: PurchaseItemRequest) => void;
  onOpenInventory: () => void;
}

export function ShopModal({
  isOpen,
  onClose,
  items,
  inventory,
  coupleGold,
  personalGold,
  coupleId,
  userId,
  onPurchase,
  onOpenInventory,
}: ShopModalProps) {
  const [activeTab, setActiveTab] = useState<ItemType>("HOUSE");

  if (!isOpen) return null;

  const filtered = items
    .filter((item) => item.type === activeTab)
    .sort((a, b) => a.price - b.price);

  const ownedItemIds = new Set(inventory.map((inv) => inv.item.id));

  const handleBuy = (item: ItemResponse, useCoupleFund: boolean) => {
    onPurchase({
      coupleId,
      itemId: item.id,
      useCoupleFund,
      userId: useCoupleFund ? undefined : userId,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4">
      <div className="w-full max-w-4xl bg-[#161226]/95 border border-white/15 rounded-3xl shadow-2xl flex flex-col overflow-hidden max-h-[88vh]">
        {/* Header */}
        <div className="px-6 py-3.5 border-b border-white/10 flex items-center justify-between bg-[#110d1e]">
          <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-pink-400" />
            Cửa Hàng
          </h2>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2.5 text-xs bg-white/5 px-3 py-1 rounded-full border border-white/10">
              <span className="flex items-center gap-1 text-amber-300 font-bold" title="Quỹ Chung">
                <Coins className="w-3.5 h-3.5 text-amber-400" />
                {coupleGold.toLocaleString()}
              </span>
              <span className="text-slate-600">•</span>
              <span className="flex items-center gap-1 text-emerald-300 font-bold" title="Vàng Riêng">
                <Wallet className="w-3.5 h-3.5 text-emerald-400" />
                {personalGold.toLocaleString()}
              </span>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Sleek Category Tabs */}
        <div className="px-6 py-2.5 bg-[#1b1630] border-b border-white/10 flex flex-wrap items-center gap-2">
          {[
            { type: "HOUSE" as ItemType, label: "Nhà", icon: Home },
            { type: "CAR" as ItemType, label: "Xe", icon: Car },
            { type: "OUTFIT" as ItemType, label: "Trang Phục", icon: Shirt },
            { type: "DECOR" as ItemType, label: "Nội Thất", icon: Sparkles },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.type}
                onClick={() => setActiveTab(tab.type)}
                className={`flex items-center gap-1.5 text-xs px-3.5 py-1.5 rounded-full font-semibold transition ${
                  activeTab === tab.type
                    ? "bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-md shadow-pink-500/25"
                    : "bg-white/5 text-slate-300 hover:bg-white/10"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Showcase Cards (Image + Name + Price + Primary Action, Description in Tooltip) */}
        <div className="p-5 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
          {filtered.map((item) => {
            const isOwned = ownedItemIds.has(item.id);
            const isUniqueCategory = item.type !== "DECOR";
            const canAffordCouple = coupleGold >= item.price;
            const canAffordPersonal = personalGold >= item.price;

            return (
              <div
                key={item.id}
                title={item.description}
                className="relative bg-[#221d38] border border-white/10 rounded-2xl p-3 flex flex-col justify-between gap-2.5 hover:border-pink-400/50 transition group shadow-lg"
              >
                {/* Preview Box with Hover Description Tooltip Overlay */}
                <div className="relative h-32 w-full rounded-xl bg-gradient-to-b from-[#141024] to-[#2b2447] border border-white/5 flex items-center justify-center p-2 overflow-hidden">
                  <img
                    src={item.assetUrl}
                    alt={item.name}
                    className="max-h-full max-w-full object-contain drop-shadow-xl group-hover:scale-105 transition-transform duration-300"
                  />
                  <span className="absolute top-1.5 right-1.5 text-[10px] font-bold text-amber-300 bg-black/70 backdrop-blur-sm border border-amber-500/40 px-2 py-0.5 rounded-full">
                    {item.price === 0 ? "Free" : `${item.price.toLocaleString()} G`}
                  </span>
                  {isOwned && (
                    <span className="absolute top-1.5 left-1.5 text-[10px] font-bold text-emerald-300 bg-emerald-950/90 border border-emerald-400/40 p-1 rounded-full">
                      <CheckCircle2 className="w-3 h-3" />
                    </span>
                  )}
                  {/* Sleek Hover Tooltip */}
                  <div className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-200 absolute inset-x-1.5 bottom-1.5 bg-slate-950/90 backdrop-blur-md text-[10px] text-slate-200 p-2 rounded-lg border border-white/15 line-clamp-3 leading-snug">
                    {item.description}
                  </div>
                </div>

                <h3 className="text-xs font-bold text-slate-100 line-clamp-1 text-center">
                  {item.name}
                </h3>

                {/* Compact Action Row */}
                <div className="flex items-center gap-1.5">
                  {isUniqueCategory && isOwned ? (
                    <button
                      onClick={() => {
                        onClose();
                        onOpenInventory();
                      }}
                      className="flex-1 text-[11px] py-1.5 rounded-xl bg-violet-500/25 hover:bg-violet-500/40 text-violet-200 border border-violet-400/35 font-semibold transition"
                    >
                      Trang Bị
                    </button>
                  ) : (
                    <>
                      {(item.type === "HOUSE" || item.type === "CAR" || item.type === "DECOR") && (
                        <button
                          onClick={() => handleBuy(item, true)}
                          disabled={!canAffordCouple}
                          title="Mua bằng Quỹ Chung"
                          className={`flex-1 text-[11px] py-1.5 rounded-xl font-bold transition flex items-center justify-center gap-1 ${
                            canAffordCouple
                              ? "bg-amber-500 hover:bg-amber-400 text-slate-950"
                              : "bg-slate-800/80 text-slate-500 cursor-not-allowed"
                          }`}
                        >
                          <Coins className="w-3 h-3" />
                          <span>Quỹ</span>
                        </button>
                      )}

                      {(item.type === "OUTFIT" || item.type === "DECOR") && (
                        <button
                          onClick={() => handleBuy(item, false)}
                          disabled={!canAffordPersonal}
                          title="Mua bằng Vàng Riêng"
                          className={`flex-1 text-[11px] py-1.5 rounded-xl font-bold transition flex items-center justify-center gap-1 ${
                            canAffordPersonal
                              ? "bg-emerald-500 hover:bg-emerald-400 text-slate-950"
                              : "bg-slate-800/80 text-slate-500 cursor-not-allowed"
                          }`}
                        >
                          <Wallet className="w-3 h-3" />
                          <span>Riêng</span>
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
