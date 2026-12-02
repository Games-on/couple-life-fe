"use client";

import {
  Flame,
  Home,
  Coins,
  Wallet,
  Store,
  Backpack,
  ArrowLeftRight,
  Volume2,
  VolumeX,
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
  isMuted: boolean;
  onToggleMute: () => void;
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
  isMuted,
  onToggleMute,
}: HeaderBarProps) {
  const houseLevel = couple?.houseLevel || 1;

  return (
    <header className="w-full h-14 bg-[#0d0b1a]/75 backdrop-blur-xl border-b border-white/10 px-4 flex items-center justify-between gap-2 z-30 shrink-0">
      {/* Left: Compact Brand + Icon-Only Streak & House Level */}
      <div className="flex items-center gap-2">
        <div
          className="w-8 h-8 rounded-xl bg-gradient-to-tr from-pink-500 via-rose-500 to-amber-400 flex items-center justify-center shadow-lg shadow-pink-500/25 text-white font-black text-xs tracking-tighter"
          title={`Couple Life RPG — Phòng: ${couple?.roomName || "our-home"}`}
        >
          CL
        </div>

        <div
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-bold text-amber-300"
          title={`Chuỗi đồng hành: ${couple?.streakDays || 0} ngày liên tiếp`}
        >
          <Flame className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
          <span>{couple?.streakDays || 0}</span>
        </div>

        <div
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-bold text-indigo-300"
          title={`Tổ Ấm Cấp ${houseLevel}`}
        >
          <Home className="w-3.5 h-3.5 text-indigo-400" />
          <span>Lv.{houseLevel}</span>
        </div>
      </div>

      {/* Right: Ultra-Compact Glassmorphism Icon + Number Pills */}
      <div className="flex items-center gap-1.5 md:gap-2">
        {/* Active RPG Level Pill */}
        <button
          onClick={onOpenStats}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-500/15 hover:bg-indigo-500/30 border border-indigo-400/30 transition text-xs font-bold text-indigo-200"
          title={`Hồ sơ RPG: ${currentUser?.username || "Alex"} (Cấp ${currentUser?.level || 1})`}
        >
          <span className="w-5 h-5 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-white text-[10px] flex items-center justify-center">
            {currentUser?.level || 1}
          </span>
          <span className="hidden sm:inline capitalize">{currentUser?.username || "Alex"}</span>
        </button>

        {/* Couple Fund (Icon + Number + Quick Deposit) */}
        <div
          className="flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/30 rounded-full pl-2.5 pr-1 py-1 text-xs font-bold text-amber-300"
          title="Quỹ Chung của hai bạn (Bấm + để nạp từ Vàng Riêng)"
        >
          <Coins className="w-3.5 h-3.5 text-amber-400" />
          <span>{couple?.coupleGold?.toLocaleString() || 0}</span>
          <button
            onClick={onOpenDeposit}
            className="w-5 h-5 rounded-full bg-amber-500/25 hover:bg-amber-500/45 text-amber-200 flex items-center justify-center text-xs leading-none transition"
            title="Nạp vàng vào Quỹ Chung"
          >
            +
          </button>
        </div>

        {/* Personal Gold (Icon + Number) */}
        <div
          className="hidden sm:flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/30 rounded-full px-2.5 py-1 text-xs font-bold text-emerald-300"
          title={`Vàng Riêng của ${currentUser?.username || "bạn"}`}
        >
          <Wallet className="w-3.5 h-3.5 text-emerald-400" />
          <span>{currentUser?.personalGold?.toLocaleString() || 0}</span>
        </div>

        {/* Inventory Icon Button */}
        <button
          onClick={onOpenInventory}
          className="w-8 h-8 rounded-full bg-violet-600/85 hover:bg-violet-500 text-white flex items-center justify-center shadow-md shadow-violet-500/20 transition transform active:scale-95"
          title="Kho Đồ, Gara Xe & Studio Bài Trí"
        >
          <Backpack className="w-4 h-4" />
        </button>

        {/* Shop Icon Button */}
        <button
          onClick={onOpenShop}
          className="w-8 h-8 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white flex items-center justify-center shadow-md shadow-pink-500/25 transition transform active:scale-95"
          title="Cửa Hàng Nâng Cấp"
        >
          <Store className="w-4 h-4" />
        </button>

        {/* Switch User */}
        {partnerUser && (
          <button
            onClick={() => onSwitchUser(partnerUser)}
            className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-slate-200 border border-white/10 transition font-semibold capitalize"
            title={`Chuyển sang điều khiển ${partnerUser.username}`}
          >
            <ArrowLeftRight className="w-3 h-3 text-pink-300" />
            <span className="hidden md:inline">{partnerUser.username}</span>
          </button>
        )}

        {/* Audio Toggle Button */}
        <button
          onClick={onToggleMute}
          className={`w-8 h-8 rounded-full flex items-center justify-center border transition ${
            isMuted
              ? "bg-white/5 text-slate-400 border-white/10 hover:text-white"
              : "bg-amber-500/15 text-amber-300 border-amber-400/35 hover:bg-amber-500/25"
          }`}
          title={isMuted ? "Bật nhạc nền YouTube Lo-fi & SFX" : "Tắt âm thanh"}
        >
          {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
        </button>

        {/* Minimal Realtime Status Dot */}
        <span
          className={`w-2.5 h-2.5 rounded-full border ${
            isWsConnected
              ? "bg-emerald-400 border-emerald-200 shadow-[0_0_8px_#34d399]"
              : "bg-rose-500 border-rose-300"
          }`}
          title={isWsConnected ? "Kết nối Realtime ổn định" : "Mất kết nối Realtime"}
        />
      </div>
    </header>
  );
}
