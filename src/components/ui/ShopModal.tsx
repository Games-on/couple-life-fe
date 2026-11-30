"use client";

import { useState } from "react";
import { X, Home, Car, Shirt, Sparkles, Coins, Wallet } from "lucide-react";
import { ItemResponse, ItemType, PurchaseItemRequest } from "@/types/inventory";

interface ShopModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: ItemResponse[];
  coupleGold: number;
  personalGold: number;
  coupleId: number;
  userId: number;
  onPurchase: (dto: PurchaseItemRequest) => void;
}

export function ShopModal({
  isOpen,
  onClose,
  items,
  coupleGold,
  personalGold,
  coupleId,
  userId,
  onPurchase,
}: ShopModalProps) {
  const [activeTab, setActiveTab] = useState<ItemType>("HOUSE");

  if (!isOpen) return null;

  const filtered = items.filter((item) => item.type === activeTab);

  const handleBuy = (item: ItemResponse, useCoupleFund: boolean) => {
    onPurchase({
      coupleId,
      itemId: item.id,
      useCoupleFund,
      userId: useCoupleFund ? undefined : userId,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-2xl bg-[#1e1b2e] border border-slate-700/80 rounded-2xl shadow-2xl flex flex-col overflow-hidden max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-700/60 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-pink-400" />
              Cửa Hàng Nâng Cấp Tổ Ấm & Phong Cách
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Dùng Quỹ Chung cho Nhà & Xe, dùng Vàng Riêng cho Trang phục & Phụ kiện
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs & Balances */}
        <div className="px-6 py-3 bg-[#241f38] border-b border-slate-700/60 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {[
              { type: "HOUSE" as ItemType, label: "Nhà Cửa", icon: Home },
              { type: "CAR" as ItemType, label: "Phương Tiện", icon: Car },
              { type: "OUTFIT" as ItemType, label: "Trang Phục", icon: Shirt },
              { type: "DECOR" as ItemType, label: "Nội Thất", icon: Sparkles },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.type}
                  onClick={() => setActiveTab(tab.type)}
                  className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-xl font-medium transition ${
                    activeTab === tab.type
                      ? "bg-pink-500 text-white shadow-md shadow-pink-500/20"
                      : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span className="flex items-center gap-1 text-amber-300 font-semibold">
              <Coins className="w-3.5 h-3.5 text-amber-400" />
              Quỹ: {coupleGold.toLocaleString()} G
            </span>
            <span>•</span>
            <span className="flex items-center gap-1 text-emerald-300 font-semibold">
              <Wallet className="w-3.5 h-3.5 text-emerald-400" />
              Riêng: {personalGold.toLocaleString()} G
            </span>
          </div>
        </div>

        {/* Catalog Items */}
        <div className="p-6 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((item) => {
            const canAffordCouple = coupleGold >= item.price;
            const canAffordPersonal = personalGold >= item.price;

            return (
              <div
                key={item.id}
                className="bg-[#2b2640] border border-slate-700/60 rounded-xl p-4 flex flex-col justify-between gap-3 hover:border-slate-600 transition"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-xs font-bold text-slate-100">{item.name}</h3>
                    <span className="text-xs font-bold text-amber-400 bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 rounded-full shrink-0">
                      {item.price.toLocaleString()} G
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">
                    {item.description}
                  </p>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-slate-700/40">
                  {item.type === "HOUSE" || item.type === "CAR" || item.type === "DECOR" ? (
                    <button
                      onClick={() => handleBuy(item, true)}
                      disabled={!canAffordCouple}
                      className={`flex-1 text-xs py-2 rounded-lg font-medium transition ${
                        canAffordCouple
                          ? "bg-amber-500 hover:bg-amber-600 text-slate-900 font-semibold"
                          : "bg-slate-800 text-slate-500 cursor-not-allowed"
                      }`}
                    >
                      Mua bằng Quỹ Chung
                    </button>
                  ) : null}

                  {item.type === "OUTFIT" || item.type === "DECOR" ? (
                    <button
                      onClick={() => handleBuy(item, false)}
                      disabled={!canAffordPersonal}
                      className={`flex-1 text-xs py-2 rounded-lg font-medium transition ${
                        canAffordPersonal
                          ? "bg-emerald-500 hover:bg-emerald-600 text-white font-semibold"
                          : "bg-slate-800 text-slate-500 cursor-not-allowed"
                      }`}
                    >
                      Mua Vàng Riêng
                    </button>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
