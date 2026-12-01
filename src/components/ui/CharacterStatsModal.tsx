"use client";

import { X, Dumbbell, Brain, Coins, HeartHandshake, Sparkles } from "lucide-react";
import { UserResponse } from "@/types/user";
import { ItemResponse } from "@/types/inventory";
import { mapOutfitAssetToCharacterKey } from "@/types/game";

interface CharacterStatsModalProps {
  isOpen: boolean;
  onClose: () => void;
  users: UserResponse[];
  items: ItemResponse[];
}

export function CharacterStatsModal({
  isOpen,
  onClose,
  users,
  items,
}: CharacterStatsModalProps) {
  if (!isOpen) return null;

  const getOutfitUrl = (user: UserResponse) => {
    const outfitItem = items.find((i) => i.id === user.equippedOutfitId);
    const charKey = mapOutfitAssetToCharacterKey(outfitItem?.assetUrl);
    const name = user.username.toLowerCase() === "sam" ? "sam" : "alex";
    return `/assets/characters/${name}_${charKey}.png`;
  };

  const getOutfitName = (user: UserResponse) => {
    const outfitItem = items.find((i) => i.id === user.equippedOutfitId);
    return outfitItem?.name || "Đồ Ở Nhà Ấm Cúng";
  };

  const getNextLevelExp = (level: number) => Math.floor(100 * Math.pow(level, 1.5));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4">
      <div className="w-full max-w-3xl bg-[#19152b] border border-white/15 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between bg-[#141023]">
          <div>
            <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-400" />
              Hồ Sơ Năng Lực & Chỉ Số RPG Đôi
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Hoàn thành nhiệm vụ hằng ngày để thăng cấp và cân bằng 4 chỉ số cuộc sống
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-5">
          {users.map((u) => {
            const totalExp = u.strExp + u.intExp + u.weaExp + u.chaExp;
            const needed = getNextLevelExp(u.level);
            const pct = Math.min(100, Math.round((totalExp / Math.max(1, needed)) * 100));
            const isSam = u.username.toLowerCase() === "sam";

            const stats = [
              { label: "Thể Chất (STR)", value: u.strExp, icon: Dumbbell, color: "bg-rose-500", text: "text-rose-300" },
              { label: "Trí Tuệ (INT)", value: u.intExp, icon: Brain, color: "bg-sky-500", text: "text-sky-300" },
              { label: "Tài Chính (WEA)", value: u.weaExp, icon: Coins, color: "bg-amber-500", text: "text-amber-300" },
              { label: "Sức Hút (CHA)", value: u.chaExp, icon: HeartHandshake, color: "bg-pink-500", text: "text-pink-300" },
            ];

            return (
              <div
                key={u.id}
                className="bg-[#231e38] border border-white/10 rounded-2xl p-5 flex flex-col gap-4 shadow-xl"
              >
                {/* Character Portrait & Level */}
                <div className="flex items-center gap-4">
                  <div
                    className={`w-20 h-24 rounded-2xl bg-gradient-to-b from-[#161229] to-[#2e2650] border flex items-center justify-center p-1 shrink-0 ${
                      isSam ? "border-pink-400/50" : "border-sky-400/50"
                    }`}
                  >
                    <img
                      src={getOutfitUrl(u)}
                      alt={u.username}
                      className="h-full object-contain drop-shadow-lg"
                    />
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-bold text-white capitalize">
                        {u.username}
                      </h3>
                      <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-500/25 text-indigo-200 border border-indigo-400/40 font-bold">
                        Lv.{u.level}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1 line-clamp-1">
                      👔 {getOutfitName(u)}
                    </p>

                    <div className="mt-3">
                      <div className="flex items-center justify-between text-[10px] text-slate-300 mb-1">
                        <span>Tổng EXP: {totalExp}</span>
                        <span className="text-indigo-300">Mốc Lv.{u.level + 1}: {needed}</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-indigo-500 to-pink-500 rounded-full transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* 4 RPG Stat Bars */}
                <div className="flex flex-col gap-2.5 pt-2 border-t border-white/10">
                  {stats.map((st) => {
                    const Icon = st.icon;
                    const barPct = Math.min(100, Math.round((st.value / Math.max(100, totalExp)) * 100 * 1.8));
                    return (
                      <div key={st.label} className="flex flex-col gap-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className={`flex items-center gap-1.5 font-medium ${st.text}`}>
                            <Icon className="w-3.5 h-3.5" />
                            {st.label}
                          </span>
                          <span className="text-slate-200 font-bold">{st.value} EXP</span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                          <div className={`h-full ${st.color} rounded-full`} style={{ width: `${barPct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
