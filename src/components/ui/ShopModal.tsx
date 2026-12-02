"use client";

import { useState, useEffect } from "react";
import { X, Home, Car, Shirt, Sparkles, Coins, Wallet, CheckCircle2, ArrowUpCircle } from "lucide-react";
import {
  ItemResponse,
  ItemType,
  PurchaseItemRequest,
  CoupleInventoryResponse,
} from "@/types/inventory";
import { formatShortItemName, getItemRarity } from "@/types/game";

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
  upgradeTarget?: CoupleInventoryResponse | null;
  onClearUpgradeTarget?: () => void;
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
  upgradeTarget,
  onClearUpgradeTarget,
}: ShopModalProps) {
  const [activeTab, setActiveTab] = useState<ItemType>("HOUSE");

  useEffect(() => {
    if (isOpen && upgradeTarget) {
      setActiveTab("DECOR");
    }
  }, [isOpen, upgradeTarget]);

  if (!isOpen) return null;

  const isUpgradeFiltering = Boolean(upgradeTarget && activeTab === "DECOR" && upgradeTarget.item.slotCategory);
  const filtered = items
    .filter((item) => {
      if (item.type !== activeTab) return false;
      if (isUpgradeFiltering && upgradeTarget) {
        return (
          item.slotCategory === upgradeTarget.item.slotCategory &&
          (item.tier ?? 1) > (upgradeTarget.item.tier ?? 1)
        );
      }
      return true;
    })
    .sort((a, b) => a.price - b.price);

  const ownedItemIds = new Set(inventory.map((inv) => inv.item.id));

  const handleBuy = (item: ItemResponse, useCoupleFund: boolean) => {
    onPurchase({
      coupleId,
      itemId: item.id,
      useCoupleFund,
      userId: useCoupleFund ? undefined : userId,
      replaceInventoryId: isUpgradeFiltering && upgradeTarget ? upgradeTarget.id : undefined,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4">
      <div className="w-full max-w-4xl bg-slate-900/90 backdrop-blur-xl border border-white/15 rounded-3xl shadow-2xl flex flex-col overflow-hidden max-h-[88vh]">
        {/* Header */}
        <div className="px-6 py-3.5 border-b border-white/10 flex items-center justify-between bg-black/25">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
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

        {/* Category Tabs */}
        <div className="px-6 py-2.5 bg-white/[0.03] border-b border-white/10 flex flex-wrap items-center gap-2">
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

        {/* Upgrade Target Banner */}
        {upgradeTarget && activeTab === "DECOR" && (
          <div className="px-6 py-2 bg-amber-500/10 border-b border-amber-400/25 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-amber-200">
              <ArrowUpCircle className="w-4 h-4 text-amber-400 shrink-0" />
              <span>
                Nâng cấp tự động thay thế cho{" "}
                <strong className="text-white">{upgradeTarget.item.name}</strong> (Tier{" "}
                {upgradeTarget.item.tier ?? 1})
              </span>
            </div>
            {onClearUpgradeTarget && (
              <button
                onClick={onClearUpgradeTarget}
                className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-slate-200 transition shrink-0"
              >
                Xem tất cả nội thất
              </button>
            )}
          </div>
        )}

        {/* RPG Rarity Showcase Grid */}
        <div className="p-5 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
          {filtered.length === 0 && isUpgradeFiltering && (
            <div className="col-span-full py-10 text-center space-y-2">
              <p className="text-sm font-semibold text-amber-200">
                Vật phẩm này đã đạt cấp tối đa cho vị trí hiện tại!
              </p>
              {onClearUpgradeTarget && (
                <button
                  onClick={onClearUpgradeTarget}
                  className="text-xs px-4 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition"
                >
                  Duyệt toàn bộ nội thất
                </button>
              )}
            </div>
          )}
          {filtered.map((item) => {
            const isOwned = ownedItemIds.has(item.id);
            const isUniqueCategory = item.type !== "DECOR";
            const canAffordCouple = coupleGold >= item.price;
            const canAffordPersonal = personalGold >= item.price;
            const rarity = getItemRarity(item.price);

            return (
              <div
                key={item.id}
                title={item.description}
                className={`relative bg-white/[0.06] border ${rarity.borderClass} rounded-2xl p-3 flex flex-col justify-between gap-2.5 transition group shadow-lg`}
              >
                <div className="relative h-32 w-full rounded-xl bg-gradient-to-b from-black/30 to-white/[0.04] flex items-center justify-center p-2 overflow-hidden">
                  <img
                    src={item.assetUrl}
                    alt={item.name}
                    className="max-h-full max-w-full object-contain drop-shadow-xl group-hover:scale-105 transition-transform duration-300"
                  />
                  <span className="absolute top-1.5 right-1.5 text-[10px] font-bold text-amber-300 bg-black/75 px-2 py-0.5 rounded-full border border-amber-500/40">
                    {item.price === 0 ? "Free" : `${item.price.toLocaleString()}G`}
                  </span>
                  {isOwned && (
                    <span className="absolute top-1.5 left-1.5 text-emerald-300 bg-emerald-950/90 border border-emerald-400/40 p-1 rounded-full">
                      <CheckCircle2 className="w-3 h-3" />
                    </span>
                  )}
                  <div className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-200 absolute inset-x-1.5 bottom-1.5 bg-slate-950/90 backdrop-blur-md text-[10px] text-slate-200 p-2 rounded-lg border border-white/15 line-clamp-3 leading-snug">
                    {item.description}
                  </div>
                </div>

                <h3 className="text-xs font-bold text-white line-clamp-1 text-center">
                  {formatShortItemName(item.name)}
                </h3>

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
