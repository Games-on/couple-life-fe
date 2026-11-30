"use client";

import { Egg, Utensils, Sparkles } from "lucide-react";
import { PetResponse } from "@/types/pet";

interface PetCardProps {
  pet: PetResponse | null;
  onFeed: () => void;
}

export function PetCard({ pet, onFeed }: PetCardProps) {
  if (!pet) return null;

  const isEgg = pet.stage === "EGG";
  const streakGoal = isEgg ? 7 : 21;
  const progressPercent = Math.min(100, Math.round((pet.streakProgress / streakGoal) * 100));

  return (
    <div className="w-full bg-[#1e1b2e] border border-slate-700/60 rounded-2xl p-4 shadow-xl flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500/20 to-pink-500/20 border border-amber-500/30 flex items-center justify-center text-2xl shadow-inner">
          {isEgg ? "🥚" : "🐉"}
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h4 className="text-xs font-bold text-slate-100">{pet.name}</h4>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-pink-400 font-semibold border border-slate-700">
              {isEgg ? "Trứng Đang Ấp" : pet.stage === "BABY" ? "Thú Con" : "Trưởng Thành"}
            </span>
          </div>

          <div className="mt-1 flex items-center gap-3 text-[11px] text-slate-400">
            <span>
              Độ no: <strong className="text-amber-300">{pet.hunger}%</strong>
            </span>
            <span>•</span>
            <span className="flex items-center gap-1 text-pink-300">
              <Sparkles className="w-3 h-3" />
              {pet.streakProgress}/{streakGoal} ngày Streak ({progressPercent}%)
            </span>
          </div>
        </div>
      </div>

      <button
        onClick={onFeed}
        className="px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-semibold text-xs border border-amber-500/40 flex items-center gap-1.5 transition active:scale-95"
      >
        <Utensils className="w-3.5 h-3.5" /> Cho Ăn
      </button>
    </div>
  );
}
