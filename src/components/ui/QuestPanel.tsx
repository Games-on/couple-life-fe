"use client";

import { useState } from "react";
import { CheckCircle2, Dumbbell, BookOpen, Coins, Heart, Plus } from "lucide-react";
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

  const getStatBadge = (stat: StatType) => {
    switch (stat) {
      case "STRENGTH":
        return (
          <span className="flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-md bg-red-500/15 text-red-400 border border-red-500/30">
            <Dumbbell className="w-3 h-3" /> Thể chất
          </span>
        );
      case "INTELLIGENCE":
        return (
          <span className="flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-md bg-blue-500/15 text-blue-400 border border-blue-500/30">
            <BookOpen className="w-3 h-3" /> Trí tuệ
          </span>
        );
      case "WEALTH":
        return (
          <span className="flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-400 border border-amber-500/30">
            <Coins className="w-3 h-3" /> Tài chính
          </span>
        );
      case "CHARISMA":
        return (
          <span className="flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-md bg-pink-500/15 text-pink-400 border border-pink-500/30">
            <Heart className="w-3 h-3" /> Kết nối
          </span>
        );
    }
  };

  return (
    <div className="w-full bg-[#1e1b2e] border border-slate-700/60 rounded-2xl p-4 shadow-xl flex flex-col gap-4">
      {/* Header & Tabs */}
      <div className="flex items-center justify-between border-b border-slate-700/60 pb-3">
        <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2">
          Hành Trình Nhiệm Vụ (Quests)
        </h2>
        <div className="flex items-center gap-2">
          {(["DAILY", "MONTHLY", "YEARLY"] as CycleType[]).map((cycle) => (
            <button
              key={cycle}
              onClick={() => setSelectedCycle(cycle)}
              className={`text-xs px-2.5 py-1 rounded-lg font-medium transition ${
                selectedCycle === cycle
                  ? "bg-pink-500 text-white shadow-sm"
                  : "bg-slate-800 text-slate-400 hover:text-slate-200"
              }`}
            >
              {cycle === "DAILY" ? "Hằng Ngày" : cycle === "MONTHLY" ? "Hằng Tháng" : "Hằng Năm"}
            </button>
          ))}
          <button
            onClick={onOpenCreateModal}
            className="p-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-pink-400 transition"
            title="Thêm nhiệm vụ"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Content states */}
      {loading ? (
        <div className="py-8 flex flex-col items-center justify-center text-slate-400 gap-2">
          <div className="w-6 h-6 border-2 border-pink-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-xs">Đang tải nhiệm vụ...</span>
        </div>
      ) : error ? (
        <div className="py-6 px-4 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-300 text-xs text-center">
          {error}
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-8 text-center text-slate-500 text-xs">
          Chưa có nhiệm vụ nào trong chu kỳ này. Nhấn &apos;+&apos; để thêm mục tiêu!
        </div>
      ) : (
        <div className="flex flex-col gap-2.5 max-h-[320px] overflow-y-auto pr-1">
          {filtered.map((quest) => {
            const isDone = quest.status === "COMPLETED";
            return (
              <div
                key={quest.id}
                className={`flex items-center justify-between p-3 rounded-xl border transition ${
                  isDone
                    ? "bg-slate-900/40 border-slate-800/80 opacity-60"
                    : "bg-[#2b2640] border-slate-700/60 hover:border-slate-600"
                }`}
              >
                <div className="flex flex-col gap-1.5 flex-1 min-w-0 pr-3">
                  <div className="flex items-center gap-2">
                    {getStatBadge(quest.statType)}
                    <span
                      className={`text-xs font-semibold truncate ${
                        isDone ? "line-through text-slate-500" : "text-slate-200"
                      }`}
                    >
                      {quest.title}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-[11px] text-slate-400">
                    <span className="text-indigo-400">+{quest.expReward} EXP</span>
                    <span>•</span>
                    <span className="text-amber-400 font-medium">+{quest.goldReward} Gold</span>
                  </div>
                </div>

                <div>
                  {isDone ? (
                    <span className="flex items-center gap-1 text-emerald-400 text-xs font-medium px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Hoàn thành
                    </span>
                  ) : (
                    <button
                      onClick={() => onCompleteQuest(quest.id)}
                      className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-medium text-xs shadow transition active:scale-95"
                    >
                      Nhận thưởng
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
