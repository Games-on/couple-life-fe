"use client";

import { Utensils, Sparkles } from "lucide-react";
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
    <div className="bg-[#1e1b2e]/90 backdrop-blur-xl border border-white/10 rounded-2xl p-3 shadow-2xl flex items-center gap-3">
      <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500/20 to-purple-500/20 border border-amber-500/30 flex items-center justify-center text-xl shadow-inner shrink-0">
        {isEgg ? "🥚" : "🐉"}
      </div>

      <div className="flex flex-col gap-0.5 min-w-[140px]">
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-bold text-slate-100">{pet.name}</span>
          <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-white/10 text-pink-300 font-medium">
            {isEgg ? "Đang Ấp" : pet.stage}
          </span>
        </div>

        <div className="flex items-center gap-2 text-[10px] text-slate-400">
          <span>
            No: <strong className="text-amber-300">{pet.hunger}%</strong>
          </span>
          <span>•</span>
          <span className="flex items-center gap-1 text-pink-300">
            <Sparkles className="w-2.5 h-2.5" />
            {pet.streakProgress}/{streakGoal}d ({progressPercent}%)
          </span>
        </div>
      </div>

      <button
        onClick={onFeed}
        className="px-2.5 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-semibold text-xs border border-amber-500/40 flex items-center gap-1 transition active:scale-95 shrink-0 shadow"
        title="Cho thú cưng ăn (+20% độ no)"
      >
        <Utensils className="w-3 h-3" /> Cho Ăn
      </button>
    </div>
  );
}
