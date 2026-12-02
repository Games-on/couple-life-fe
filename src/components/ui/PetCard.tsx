"use client";

import { Egg, Flame, Sparkles } from "lucide-react";
import { PetResponse } from "@/types/pet";

interface PetCardProps {
  pet: PetResponse | null;
  onFeed: () => void;
}

export function PetCard({ pet, onFeed }: PetCardProps) {
  if (!pet) return null;

  const isEgg = pet.stage === "EGG";
  const streakGoal = isEgg ? 7 : 21;
  const hungerPct = Math.max(0, Math.min(100, pet.hunger));

  const radius = 24;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (hungerPct / 100) * circumference;

  return (
    <button
      onClick={onFeed}
      className="relative group w-14 h-14 rounded-full bg-[#131026]/85 backdrop-blur-xl border border-white/15 shadow-2xl flex items-center justify-center transition-transform hover:scale-105 active:scale-90"
      title={`${pet.name} (${isEgg ? "Đang ấp" : pet.stage}) • No: ${pet.hunger}% • Tiến hóa: ${pet.streakProgress}/${streakGoal} ngày — Click để Cho Ăn (+20%)`}
    >
      <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 56 56">
        <circle
          cx="28"
          cy="28"
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth="3.5"
        />
        <circle
          cx="28"
          cy="28"
          r={radius}
          fill="none"
          stroke={hungerPct > 40 ? "#fbbf24" : "#f43f5e"}
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          className="transition-all duration-500"
        />
      </svg>

      {isEgg ? (
        <Egg className="w-6 h-6 text-amber-200 drop-shadow" />
      ) : pet.stage === "ADULT" ? (
        <Flame className="w-6 h-6 text-orange-400 drop-shadow" />
      ) : (
        <Sparkles className="w-6 h-6 text-pink-300 drop-shadow" />
      )}

      <span className="absolute -bottom-1 px-1.5 py-0.2 rounded-full bg-slate-900/95 border border-amber-400/40 text-[9px] font-bold text-amber-300">
        {pet.hunger}%
      </span>
    </button>
  );
}
