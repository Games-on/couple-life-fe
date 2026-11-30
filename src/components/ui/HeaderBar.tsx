"use client";

import {
  Flame,
  Home,
  Coins,
  Wallet,
  Wifi,
  WifiOff,
  Store,
  Sun,
  Sunset,
  Moon,
  Sparkles,
} from "lucide-react";
import { CoupleResponse } from "@/types/couple";
import { UserResponse } from "@/types/user";

interface HeaderBarProps {
  couple: CoupleResponse | null;
  currentUser: UserResponse | null;
  partnerUser: UserResponse | null;
  onSwitchUser: (user: UserResponse) => void;
  onOpenShop: () => void;
  onOpenDeposit: () => void;
  isWsConnected: boolean;
  // Visual Tier & Atmosphere Controls
  houseLevel: number;
  onSelectHouseLevel: (level: number) => void;
  timeOfDay: "day" | "sunset" | "night";
  onSelectTimeOfDay: (time: "day" | "sunset" | "night") => void;
  currentOutfit: string;
  onSelectOutfit: (outfit: string) => void;
}

export function HeaderBar({
  couple,
  currentUser,
  partnerUser,
  onSwitchUser,
  onOpenShop,
  onOpenDeposit,
  isWsConnected,
  houseLevel,
  onSelectHouseLevel,
  timeOfDay,
  onSelectTimeOfDay,
  currentOutfit,
  onSelectOutfit,
}: HeaderBarProps) {
  const houseTierNames: { [key: number]: string } = {
    1: "Cấp 1: Gỗ Mộc",
    2: "Cấp 2: Sân Vườn",
    3: "Cấp 3: Biệt Thự",
    4: "Cấp 4: Dinh Thự 👑",
  };

  return (
    <header className="w-full h-16 bg-[#120f22]/90 backdrop-blur-xl border-b border-white/10 px-4 md:px-5 flex items-center justify-between gap-3 z-30 shrink-0">
      {/* Brand & Room Info */}
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-pink-500 via-rose-500 to-amber-400 flex items-center justify-center shadow-lg shadow-pink-500/25 text-white font-black text-sm tracking-tighter">
          CL
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-slate-100 tracking-tight">
              Couple Life RPG
            </span>
            <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/10 text-pink-300 font-medium border border-white/10">
              {couple?.roomName || "our-home"}
            </span>
          </div>
          <div className="flex items-center gap-2 text-[11px] text-slate-400">
            <span className="flex items-center gap-1 text-amber-400 font-semibold">
              <Flame className="w-3.5 h-3.5 fill-amber-400" />
              {couple?.streakDays || 0} ngày Streak
            </span>
            <span>•</span>
            <span className="flex items-center gap-1 text-indigo-300 font-medium">
              <Home className="w-3.5 h-3.5" />
              {houseTierNames[houseLevel] || `Cấp ${houseLevel}`}
            </span>
          </div>
        </div>
      </div>

      {/* Center Controls: Visual Progression & Lighting Switcher */}
      <div className="hidden lg:flex items-center gap-2 bg-[#1e1933]/90 border border-white/10 rounded-xl px-2.5 py-1">
        {/* House Tier Preview Switcher */}
        <div className="flex items-center gap-1">
          <span className="text-[10px] uppercase font-bold text-slate-400 px-1">
            Nhà:
          </span>
          {[1, 2, 3, 4].map((lvl) => (
            <button
              key={lvl}
              onClick={() => onSelectHouseLevel(lvl)}
              className={`text-[11px] px-2.5 py-1 rounded-lg font-semibold transition ${
                houseLevel === lvl
                  ? "bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-sm"
                  : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
              }`}
              title={houseTierNames[lvl]}
            >
              {lvl === 4 ? "👑 Dinh Thự" : `Lv.${lvl}`}
            </button>
          ))}
        </div>

        <div className="w-px h-5 bg-white/10 mx-1" />

        {/* Time of Day Switcher */}
        <div className="flex items-center gap-1">
          {[
            { id: "day" as const, label: "Ngày", icon: Sun },
            { id: "sunset" as const, label: "Hoàng Hôn", icon: Sunset },
            { id: "night" as const, label: "Đêm", icon: Moon },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => onSelectTimeOfDay(t.id)}
                className={`p-1.5 rounded-lg transition ${
                  timeOfDay === t.id
                    ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                    : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
                }`}
                title={`Chuyển thời gian: ${t.label}`}
              >
                <Icon className="w-3.5 h-3.5" />
              </button>
            );
          })}
        </div>

        <div className="w-px h-5 bg-white/10 mx-1" />

        {/* Paper-Doll Outfit Selector */}
        <div className="flex items-center gap-1">
          <span className="text-[10px] uppercase font-bold text-slate-400 px-1">
            Đồ:
          </span>
          {[
            { id: "cozy", label: "Ấm Cúng" },
            { id: "sport", label: "Thể Thao" },
            { id: "academic", label: "Trí Thức" },
            { id: "gala", label: "Dạ Hội" },
          ].map((outfit) => (
            <button
              key={outfit.id}
              onClick={() => onSelectOutfit(outfit.id)}
              className={`text-[10px] px-2 py-0.5 rounded-lg font-semibold transition ${
                currentOutfit === outfit.id
                  ? "bg-purple-600 text-white shadow-sm"
                  : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
              }`}
            >
              {outfit.label}
            </button>
          ))}
        </div>
      </div>

      {/* Financials & Balances */}
      <div className="flex items-center gap-2.5">
        {/* Couple Fund (Quỹ chung) */}
        <div className="flex items-center gap-2 bg-[#251f38]/90 border border-amber-500/30 rounded-xl px-3 py-1.5 shadow-inner">
          <div className="w-6 h-6 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center">
            <Coins className="w-3.5 h-3.5" />
          </div>
          <div>
            <div className="text-[9px] uppercase tracking-wider text-amber-200/70 font-semibold">
              Quỹ Chung
            </div>
            <div className="text-xs font-bold text-amber-300">
              {couple?.coupleGold?.toLocaleString() || 0} G
            </div>
          </div>
          <button
            onClick={onOpenDeposit}
            className="ml-1 text-[10px] px-2 py-0.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 font-semibold transition"
          >
            + Nạp
          </button>
        </div>

        {/* Personal Gold (Vàng riêng) */}
        <div className="hidden sm:flex items-center gap-2 bg-[#251f38]/90 border border-emerald-500/30 rounded-xl px-3 py-1.5 shadow-inner">
          <div className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
            <Wallet className="w-3.5 h-3.5" />
          </div>
          <div>
            <div className="text-[9px] uppercase tracking-wider text-emerald-200/70 font-semibold">
              Vàng Riêng ({currentUser?.username || "..."})
            </div>
            <div className="text-xs font-bold text-emerald-300">
              {currentUser?.personalGold?.toLocaleString() || 0} G
            </div>
          </div>
        </div>

        {/* Shop Button */}
        <button
          onClick={onOpenShop}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white font-semibold text-xs shadow-lg shadow-pink-500/20 transition transform active:scale-95"
        >
          <Store className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Cửa Hàng</span>
        </button>

        {/* User Switcher */}
        {partnerUser && (
          <button
            onClick={() => onSwitchUser(partnerUser)}
            className="text-xs px-2.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-slate-200 border border-white/10 transition font-medium"
            title="Đổi nhân vật điều khiển"
          >
            Đổi: {partnerUser.username}
          </button>
        )}

        {/* WS Status */}
        <div
          className={`flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-full border ${
            isWsConnected
              ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
              : "bg-rose-500/10 text-rose-400 border-rose-500/30"
          }`}
        >
          {isWsConnected ? (
            <>
              <Wifi className="w-3.5 h-3.5" />
              <span className="hidden md:inline font-medium">Realtime</span>
            </>
          ) : (
            <>
              <WifiOff className="w-3.5 h-3.5" />
              <span className="hidden md:inline font-medium">Offline</span>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
