"use client";

import {
  Flame,
  Home,
  Coins,
  Wallet,
  Wifi,
  WifiOff,
  Store,
  Backpack,
  Sparkles,
  ArrowLeftRight,
} from "lucide-react";
import { CoupleResponse } from "@/types/couple";
import { UserResponse } from "@/types/user";

interface HeaderBarProps {
  couple: CoupleResponse | null;
  currentUser: UserResponse | null;
  partnerUser: UserResponse | null;
  onSwitchUser: (user: UserResponse) => void;
  onOpenShop: () => void;
  onOpenInventory: () => void;
  onOpenStats: () => void;
  onOpenDeposit: () => void;
  isWsConnected: boolean;
}

export function HeaderBar({
  couple,
  currentUser,
  partnerUser,
  onSwitchUser,
  onOpenShop,
  onOpenInventory,
  onOpenStats,
  onOpenDeposit,
  isWsConnected,
}: HeaderBarProps) {
  const houseTierNames: { [key: number]: string } = {
    1: "Nhà Gỗ Cấp 1",
    2: "Nhà Sân Vườn Cấp 2",
    3: "Biệt Thự Cấp 3",
    4: "Dinh Thự Cấp 4 👑",
  };

  const level = couple?.houseLevel || 1;

  return (
    <header className="w-full h-16 bg-[#100d1f]/90 backdrop-blur-xl border-b border-white/10 px-4 md:px-6 flex items-center justify-between gap-3 z-30 shrink-0 shadow-lg">
      {/* Left: Brand & Couple Room Status */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-pink-500 via-rose-500 to-amber-400 flex items-center justify-center shadow-lg shadow-pink-500/25 text-white font-black text-sm tracking-tighter">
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
          <div className="flex items-center gap-2.5 text-[11px] text-slate-400">
            <span className="flex items-center gap-1 text-amber-400 font-semibold">
              <Flame className="w-3.5 h-3.5 fill-amber-400" />
              {couple?.streakDays || 0} ngày Streak
            </span>
            <span>•</span>
            <span className="flex items-center gap-1 text-indigo-300 font-medium">
              <Home className="w-3.5 h-3.5" />
              {houseTierNames[level] || `Cấp ${level}`}
            </span>
          </div>
        </div>
      </div>

      {/* Right: RPG Profile + Balances + Action Suite */}
      <div className="flex items-center gap-2 md:gap-2.5">
        {/* Active RPG Profile Pill */}
        <button
          onClick={onOpenStats}
          className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-400/30 transition group"
          title="Xem Hồ Sơ Chỉ Số & Cấp Độ RPG"
        >
          <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 text-white text-[11px] font-bold flex items-center justify-center shadow">
            {currentUser?.level || 1}
          </div>
          <div className="text-left">
            <div className="text-[10px] text-indigo-200 font-semibold leading-none capitalize">
              {currentUser?.username || "Alex"}
            </div>
            <div className="text-[9px] text-indigo-300/80 flex items-center gap-1 mt-0.5">
              <Sparkles className="w-2.5 h-2.5" /> Chỉ số RPG
            </div>
          </div>
        </button>

        {/* Couple Fund (Quỹ chung) */}
        <div className="flex items-center gap-2 bg-[#1f1a33]/90 border border-amber-500/30 rounded-xl px-2.5 py-1.5 shadow-inner">
          <div className="w-6 h-6 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center">
            <Coins className="w-3.5 h-3.5" />
          </div>
          <div>
            <div className="text-[9px] uppercase tracking-wider text-amber-200/70 font-semibold leading-none">
              Quỹ Chung
            </div>
            <div className="text-xs font-bold text-amber-300 mt-0.5">
              {couple?.coupleGold?.toLocaleString() || 0} G
            </div>
          </div>
          <button
            onClick={onOpenDeposit}
            className="ml-0.5 text-[10px] px-2 py-0.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/35 text-amber-300 border border-amber-500/40 font-semibold transition"
          >
            + Nạp
          </button>
        </div>

        {/* Personal Gold (Vàng riêng) */}
        <div className="hidden sm:flex items-center gap-2 bg-[#1f1a33]/90 border border-emerald-500/30 rounded-xl px-2.5 py-1.5 shadow-inner">
          <div className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
            <Wallet className="w-3.5 h-3.5" />
          </div>
          <div>
            <div className="text-[9px] uppercase tracking-wider text-emerald-200/70 font-semibold leading-none capitalize">
              Riêng ({currentUser?.username || "..."})
            </div>
            <div className="text-xs font-bold text-emerald-300 mt-0.5">
              {currentUser?.personalGold?.toLocaleString() || 0} G
            </div>
          </div>
        </div>

        {/* Inventory & Decor Studio Button */}
        <button
          onClick={onOpenInventory}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-violet-600/90 hover:bg-violet-500 text-white font-semibold text-xs shadow-lg shadow-violet-500/20 transition transform active:scale-95"
          title="Kho Đồ, Gara Xe, Tủ Quần Áo & Bài Trí Phòng"
        >
          <Backpack className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Kho Đồ</span>
        </button>

        {/* Shop Button */}
        <button
          onClick={onOpenShop}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white font-semibold text-xs shadow-lg shadow-pink-500/25 transition transform active:scale-95"
        >
          <Store className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Cửa Hàng</span>
        </button>

        {/* User Switcher */}
        {partnerUser && (
          <button
            onClick={() => onSwitchUser(partnerUser)}
            className="flex items-center gap-1 text-xs px-2.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-slate-200 border border-white/10 transition font-medium capitalize"
            title="Đổi nhân vật điều khiển"
          >
            <ArrowLeftRight className="w-3 h-3 text-pink-300" />
            <span>{partnerUser.username}</span>
          </button>
        )}

        {/* WS Status */}
        <div
          className={`flex items-center gap-1 text-xs px-2 py-1.5 rounded-full border ${
            isWsConnected
              ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
              : "bg-rose-500/10 text-rose-400 border-rose-500/30"
          }`}
          title={isWsConnected ? "Đã kết nối WebSocket Realtime" : "Đang offline"}
        >
          {isWsConnected ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
        </div>
      </div>
    </header>
  );
}
