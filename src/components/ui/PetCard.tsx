"use client";

import { useState } from "react";
import { Utensils, Droplets } from "lucide-react";
import { PetResponse } from "@/types/pet";

interface PetCardProps {
  pet: PetResponse | null;
  onFeed: () => void;
  onDrink: () => void;
}

export function PetCard({ pet, onFeed, onDrink }: PetCardProps) {
  const [open, setOpen] = useState(false);

  if (!pet) return null;

  const hungerPct = Math.max(0, Math.min(100, pet.hunger));
  const radius = 24;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (hungerPct / 100) * circumference;

  return (
    <div className="relative flex items-center gap-2">
      {open && (
        <div className="absolute bottom-16 left-0 z-40 w-48 p-2.5 rounded-2xl bg-[#131026]/95 backdrop-blur-xl border border-amber-400/30 shadow-2xl space-y-2">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-bold text-amber-200 truncate">Bé Corgi</span>
            <span className="font-bold text-emerald-300">{pet.hunger}%</span>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              onClick={() => {
                onFeed();
                setOpen(false);
              }}
              className="flex items-center justify-center gap-1 px-2 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/40 text-amber-200 text-[11px] font-bold transition"
            >
              <Utensils className="w-3.5 h-3.5" /> Cho ăn
            </button>
            <button
              onClick={() => {
                onDrink();
                setOpen(false);
              }}
              className="flex items-center justify-center gap-1 px-2 py-1.5 rounded-xl bg-sky-500/20 hover:bg-sky-500/35 border border-sky-400/40 text-sky-200 text-[11px] font-bold transition"
            >
              <Droplets className="w-3.5 h-3.5" /> Cho uống
            </button>
          </div>
        </div>
      )}

      <button
        onClick={() => setOpen((prev) => !prev)}
        className="relative group w-14 h-14 rounded-full bg-[#131026]/85 backdrop-blur-xl border border-white/15 shadow-2xl flex items-center justify-center transition-transform hover:scale-105 active:scale-90"
        title={`Bé Corgi • No: ${pet.hunger}% — Click để Cho ăn / Cho uống`}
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

        <img
          src="/assets/pet/corgi.png"
          alt="Corgi"
          className="w-9 h-9 object-contain drop-shadow"
        />

        <span className="absolute -bottom-1 px-1.5 py-0.2 rounded-full bg-slate-900/95 border border-amber-400/40 text-[9px] font-bold text-amber-300">
          {pet.hunger}%
        </span>
      </button>
    </div>
  );
}
