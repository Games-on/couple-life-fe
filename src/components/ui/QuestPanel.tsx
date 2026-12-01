"use client";

import { useState } from "react";
import { Check, Dumbbell, BookOpen, Coins, Heart, Plus } from "lucide-react";
import { QuestResponse, CycleType, StatType } from "@/types/quest";

interface QuestPanelProps {
  quests: QuestResponse[];
  loading: boolean;
  error: string | null;
  onCompleteQuest: (questId: number) => void;
  onOpenCreateModal: () => void;
}

export function QuestPanel({
  quests,
  loading,
  error,
  onCompleteQuest,
  onOpenCreateModal,
}: QuestPanelProps) {
  const [selectedCycle, setSelectedCycle] = useState<CycleType>("DAILY");

  const filtered = quests.filter((q) => q.cycleType === selectedCycle);

  const getStatIcon = (stat: StatType) => {
    switch (stat) {
      case "STRENGTH":
        return (
          <span
            className="w-7 h-7 rounded-xl bg-rose-500/20 text-rose-400 border border-rose-500/30 flex items-center justify-center shrink-0"
            title="Thể chất"
          >
            <Dumbbell className="w-3.5 h-3.5" />
          </span>
        );
      case "INTELLIGENCE":
        return (
          <span
            className="w-7 h-7 rounded-xl bg-sky-500/20 text-sky-400 border border-sky-500/30 flex items-center justify-center shrink-0"
            title="Trí tuệ"
          >
            <BookOpen className="w-3.5 h-3.5" />
          </span>
        );
      case "WEALTH":
        return (
          <span
            className="w-7 h-7 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center shrink-0"
            title="Tài chính"
          >
            <Coins className="w-3.5 h-3.5" />
          </span>
        );
      case "CHARISMA":
        return (
          <span
            className="w-7 h-7 rounded-xl bg-pink-500/20 text-pink-400 border border-pink-500/30 flex items-center justify-center shrink-0"
            title="Kết nối"
          >
            <Heart className="w-3.5 h-3.5" />
          </span>
        );
    }
  };

  return (
    <div className="w-full flex flex-col gap-3">
      {/* Compact Header & Cycle Pills */}
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold text-white tracking-tight">Nhiệm Vụ</h2>
        <div className="flex items-center gap-1.5">
          {(["DAILY", "MONTHLY", "YEARLY"] as CycleType[]).map((cycle) => (
            <button
              key={cycle}
              onClick={() => setSelectedCycle(cycle)}
              className={`text-[11px] px-2.5 py-1 rounded-full font-semibold transition ${
                selectedCycle === cycle
                  ? "bg-pink-500 text-white shadow-sm shadow-pink-500/30"
                  : "bg-white/5 text-slate-300 hover:bg-white/10"
              }`}
            >
              {cycle === "DAILY" ? "Ngày" : cycle === "MONTHLY" ? "Tháng" : "Năm"}
            </button>
          ))}
          <button
            onClick={onOpenCreateModal}
            className="w-7 h-7 rounded-full bg-white/10 hover:bg-pink-500/30 text-pink-300 flex items-center justify-center transition"
            title="Thêm nhiệm vụ"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="py-8 flex justify-center">
          <div className="w-6 h-6 border-2 border-pink-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : error ? (
        <div className="p-3 bg-rose-500/15 border border-rose-500/30 rounded-xl text-rose-200 text-xs text-center">
          {error}
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-8 text-center text-slate-400 text-xs">
          Trống. Bấm + để thêm mục tiêu.
        </div>
      ) : (
        <div className="flex flex-col gap-2 max-h-[68vh] overflow-y-auto pr-1">
          {filtered.map((quest) => {
            const isDone = quest.status === "COMPLETED";
            return (
              <div
                key={quest.id}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-2xl border transition ${
                  isDone
                    ? "bg-white/[0.03] border-white/5 opacity-55"
                    : "bg-white/[0.07] border-white/10 hover:border-pink-400/40"
                }`}
              >
                {getStatIcon(quest.statType)}

                <span
                  className={`flex-1 min-w-0 text-xs font-semibold truncate ${
                    isDone ? "line-through text-slate-400" : "text-slate-100"
                  }`}
                  title={quest.title}
                >
                  {quest.title}
                </span>

                <div className="flex items-center gap-1 shrink-0 text-[10px] font-bold">
                  <span className="px-1.5 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300">
                    +{quest.expReward}
                  </span>
                  <span className="px-1.5 py-0.5 rounded-md bg-amber-500/20 text-amber-300">
                    +{quest.goldReward}G
                  </span>
                </div>

                <button
                  onClick={() => !isDone && onCompleteQuest(quest.id)}
                  disabled={isDone}
                  title={isDone ? "Đã xong" : "Hoàn thành"}
                  className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition ${
                    isDone
                      ? "bg-emerald-500/20 text-emerald-400 cursor-default"
                      : "bg-gradient-to-tr from-emerald-500 to-teal-400 hover:scale-105 text-slate-950 shadow-md shadow-emerald-500/35 active:scale-90"
                  }`}
                >
                  <Check className="w-3.5 h-3.5 stroke-[2.8]" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
