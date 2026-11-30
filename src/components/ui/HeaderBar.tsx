"use client";

import { Flame, Home, Coins, Wallet, Wifi, WifiOff, BookOpen } from "lucide-react";
import { CoupleResponse } from "@/types/couple";
import { UserResponse } from "@/types/user";

interface HeaderBarProps {
  couple: CoupleResponse | null;
  currentUser: UserResponse | null;
  partnerUser: UserResponse | null;
  onSwitchUser: (user: UserResponse) => void;
  onOpenShop: () => void;
  onOpenDeposit: () => void;
  onOpenJournal: () => void;
  isWsConnected: boolean;
}

export function HeaderBar({
  couple,
  currentUser,
  partnerUser,
  onSwitchUser,
  onOpenShop,
  onOpenDeposit,
  onOpenJournal,
  isWsConnected,
}: HeaderBarProps) {
  return (
    <header className="w-full bg-[#1e1b2e]/90 backdrop-blur-md border-b border-slate-700/60 px-6 py-3.5 flex flex-wrap items-center justify-between gap-4 sticky top-0 z-40">
      {/* Brand & Room Info */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-pink-500 to-rose-400 flex items-center justify-center shadow-lg shadow-pink-500/20 text-white font-bold text-lg">
          CL
        </div>
        <div>
          <h1 className="text-base font-bold text-slate-100 flex items-center gap-2">
            Couple Life RPG
            <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-pink-400 font-normal border border-slate-700">
              {couple?.roomName || "our-home"}
            </span>
          </h1>
          <div className="flex items-center gap-3 text-xs text-slate-400">
            <span className="flex items-center gap-1 text-amber-400 font-semibold">
              <Flame className="w-3.5 h-3.5 fill-amber-400" />
              {couple?.streakDays || 0} ngày Streak
            </span>
            <span>•</span>
            <span className="flex items-center gap-1 text-indigo-300">
              <Home className="w-3.5 h-3.5" />
              Nhà Cấp {couple?.houseLevel || 1}
            </span>
          </div>
        </div>
      </div>

      {/* Financials & Actions */}
      <div className="flex items-center gap-3">
        {/* Couple Fund */}
        <div className="flex items-center gap-2.5 bg-[#2b2640] border border-slate-700/60 rounded-xl px-3 py-1.5 shadow-inner">
          <div className="w-6 h-6 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center">
            <Coins className="w-3.5 h-3.5" />
          </div>
          <div>
            <div className="text-[9px] uppercase tracking-wider text-slate-400 font-semibold">
              Quỹ Chung
            </div>
            <div className="text-xs font-bold text-amber-300">
              {couple?.coupleGold?.toLocaleString() || 0} G
            </div>
          </div>
          <button
            onClick={onOpenDeposit}
            className="ml-1 text-[11px] px-1.5 py-0.5 rounded bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 transition"
          >
            + Nạp
          </button>
        </div>

        {/* Personal Gold */}
        <div className="flex items-center gap-2.5 bg-[#2b2640] border border-slate-700/60 rounded-xl px-3 py-1.5 shadow-inner">
          <div className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
            <Wallet className="w-3.5 h-3.5" />
          </div>
          <div>
            <div className="text-[9px] uppercase tracking-wider text-slate-400 font-semibold">
              Vàng Riêng ({currentUser?.username || "..."})
            </div>
            <div className="text-xs font-bold text-emerald-300">
              {currentUser?.personalGold?.toLocaleString() || 0} G
            </div>
          </div>
        </div>

        {/* Journal Button */}
        <button
          onClick={onOpenJournal}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 border border-blue-500/40 font-medium text-xs transition"
          title="Sổ nhật ký tri thức"
        >
          <BookOpen className="w-3.5 h-3.5" /> Nhật Ký
        </button>

        {/* Shop Button */}
        <button
          onClick={onOpenShop}
          className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white font-medium text-xs shadow-md shadow-pink-500/20 transition transform active:scale-95"
        >
          Cửa Hàng
        </button>

        {/* User Switcher */}
        {partnerUser && (
          <button
            onClick={() => onSwitchUser(partnerUser)}
            className="text-xs px-2.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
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
              <span className="hidden sm:inline">Realtime</span>
            </>
          ) : (
            <>
              <WifiOff className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Mất kết nối</span>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
