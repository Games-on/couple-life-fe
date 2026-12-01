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
      <div className="w-full max-w-4xl bg-[#19152b] border border-white/15 rounded-3xl shadow-2xl flex flex-col overflow-hidden max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between bg-[#141023]">
          <div>
            <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-pink-400" />
              Cửa Hàng Kiến Trúc, Phương Tiện & Phong Cách
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Dùng Quỹ Chung cho Nhà, Xe, Nội thất — hoặc Vàng Riêng cho Trang phục & Nội thất
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs & Balances */}
        <div className="px-6 py-3 bg-[#211c36] border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { type: "HOUSE" as ItemType, label: "Nhà & Dinh Thự", icon: Home },
              { type: "CAR" as ItemType, label: "Xe Máy & Ô Tô", icon: Car },
              { type: "OUTFIT" as ItemType, label: "Trang Phục Đôi", icon: Shirt },
              { type: "DECOR" as ItemType, label: "Nội Thất Phòng", icon: Sparkles },
            ].map((tab) => {
              const Icon = tab.icon;
              const count = items.filter((i) => i.type === tab.type).length;
              return (
                <button
                  key={tab.type}
                  onClick={() => setActiveTab(tab.type)}
                  className={`flex items-center gap-1.5 text-xs px-3.5 py-2 rounded-xl font-semibold transition ${
                    activeTab === tab.type
                      ? "bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-md shadow-pink-500/25"
                      : "bg-slate-800/80 text-slate-300 hover:bg-slate-700"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                  <span className="text-[10px] opacity-75">({count})</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 text-xs bg-black/25 px-3.5 py-1.5 rounded-xl border border-white/10">
            <span className="flex items-center gap-1 text-amber-300 font-bold">
              <Coins className="w-3.5 h-3.5 text-amber-400" />
              Quỹ: {coupleGold.toLocaleString()} G
            </span>
            <span className="text-slate-600">|</span>
            <span className="flex items-center gap-1 text-emerald-300 font-bold">
              <Wallet className="w-3.5 h-3.5 text-emerald-400" />
              Riêng: {personalGold.toLocaleString()} G
            </span>
          </div>
        </div>

        {/* Catalog Grid with Real PNG Model Thumbnails */}
        <div className="p-6 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((item) => {
            const isOwned = ownedItemIds.has(item.id);
            const isUniqueCategory = item.type !== "DECOR";
            const canAffordCouple = coupleGold >= item.price;
            const canAffordPersonal = personalGold >= item.price;

            return (
              <div
                key={item.id}
                className="bg-[#25203b] border border-white/10 rounded-2xl p-4 flex flex-col justify-between gap-3 hover:border-pink-400/40 transition group shadow-lg"
              >
                <div>
                  {/* Real Model Preview Box */}
                  <div className="relative h-36 w-full rounded-xl bg-gradient-to-b from-[#161229] to-[#2c2548] border border-white/10 flex items-center justify-center p-2 overflow-hidden mb-3">
                    <img
                      src={item.assetUrl}
                      alt={item.name}
                      className="max-h-full max-w-full object-contain drop-shadow-xl group-hover:scale-105 transition-transform duration-300"
                    />
                    <span className="absolute top-2 right-2 text-[11px] font-bold text-amber-300 bg-black/70 backdrop-blur-sm border border-amber-500/40 px-2.5 py-0.5 rounded-full">
                      {item.price === 0 ? "Miễn phí" : `${item.price.toLocaleString()} G`}
                    </span>
                    {isOwned && (
                      <span className="absolute top-2 left-2 text-[10px] font-bold text-emerald-300 bg-emerald-950/85 border border-emerald-400/40 px-2 py-0.5 rounded-full flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Đã sở hữu
                      </span>
                    )}
                  </div>

                  <h3 className="text-xs font-bold text-slate-100 line-clamp-1">
                    {item.name}
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-1 line-clamp-2 min-h-[32px]">
                    {item.description}
                  </p>
                </div>

                {/* Purchase Actions */}
                <div className="flex items-center gap-2 pt-2 border-t border-white/10">
                  {isUniqueCategory && isOwned ? (
                    <button
                      onClick={() => {
                        onClose();
                        onOpenInventory();
                      }}
                      className="flex-1 text-xs py-2 rounded-xl bg-violet-500/20 hover:bg-violet-500/35 text-violet-200 border border-violet-400/40 font-semibold transition"
                    >
                      Mở Kho để Trang Bị
                    </button>
                  ) : (
                    <>
                      {(item.type === "HOUSE" || item.type === "CAR" || item.type === "DECOR") && (
                        <button
                          onClick={() => handleBuy(item, true)}
                          disabled={!canAffordCouple}
                          className={`flex-1 text-[11px] py-2 rounded-xl font-semibold transition ${
                            canAffordCouple
                              ? "bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-md shadow-amber-500/20"
                              : "bg-slate-800/80 text-slate-500 cursor-not-allowed"
                          }`}
                        >
                          Quỹ Chung
                        </button>
                      )}

                      {(item.type === "OUTFIT" || item.type === "DECOR") && (
                        <button
                          onClick={() => handleBuy(item, false)}
                          disabled={!canAffordPersonal}
                          className={`flex-1 text-[11px] py-2 rounded-xl font-semibold transition ${
                            canAffordPersonal
                              ? "bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-md shadow-emerald-500/20"
                              : "bg-slate-800/80 text-slate-500 cursor-not-allowed"
                          }`}
                        >
                          Vàng Riêng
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
