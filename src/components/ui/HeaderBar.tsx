"use client";

import { Flame, Home, Coins, Wallet, Wifi, WifiOff, Store } from "lucide-react";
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
}

export function HeaderBar({
  couple,
  currentUser,
  partnerUser,
  onSwitchUser,
  onOpenShop,
  onOpenDeposit,
  isWsConnected,
}: HeaderBarProps) {
  return (
    <header className="w-full h-16 bg-[#161226]/85 backdrop-blur-xl border-b border-white/10 px-5 flex items-center justify-between gap-3 z-30 shrink-0">
      {/* Brand & Room Info */}
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-pink-500 via-rose-500 to-amber-400 flex items-center justify-center shadow-lg shadow-pink-500/25 text-white font-black text-sm tracking-tighter">
          CL
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-slate-100 tracking-tight">Couple Life RPG</span>
            <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/10 text-pink-300 font-medium border border-white/10">
              {couple?.roomName || "our-home"}
            </span>
          </div>
          <div className="flex items-center gap-3 text-[11px] text-slate-400">
            <span className="flex items-center gap-1 text-amber-400 font-semibold">
              <Flame className="w-3.5 h-3.5 fill-amber-400" />
              {couple?.streakDays || 0} ngày Streak
            </span>
            <span>•</span>
            <span className="flex items-center gap-1 text-indigo-300">
              <Home className="w-3.5 h-3.5" />
              Tổ Ấm Cấp {couple?.houseLevel || 1}
            </span>
          </div>
        </div>
      </div>

      {/* Financials & Balances */}
      <div className="flex items-center gap-3">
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
        <div className="flex items-center gap-2 bg-[#251f38]/90 border border-emerald-500/30 rounded-xl px-3 py-1.5 shadow-inner">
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
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white font-semibold text-xs shadow-lg shadow-pink-500/20 transition transform active:scale-95"
        >
          <Store className="w-3.5 h-3.5" /> Cửa Hàng
        </button>

        {/* User Switcher */}
        {partnerUser && (
          <button
            onClick={() => onSwitchUser(partnerUser)}
            className="text-xs px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-slate-200 border border-white/10 transition font-medium"
            title="Đổi nhân vật điều khiển"
          >
            Đổi sang: {partnerUser.username}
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
              <span className="hidden sm:inline font-medium">Realtime</span>
            </>
          ) : (
            <>
              <WifiOff className="w-3.5 h-3.5" />
              <span className="hidden sm:inline font-medium">Mất kết nối</span>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
