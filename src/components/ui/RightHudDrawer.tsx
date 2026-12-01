"use client";

import { useState, useEffect } from "react";
import { X, Target, StickyNote, BookOpen, Send, Calendar } from "lucide-react";
import { QuestPanel } from "./QuestPanel";
import { StickyNoteBoard } from "./StickyNoteBoard";
import { QuestResponse } from "@/types/quest";
import { StickyNoteResponse, CreateStickyNoteRequest } from "@/types/interaction";
import { DailyLearningResponse, CreateDailyLearningRequest } from "@/types/journal";

interface RightHudDrawerProps {
  isOpen: boolean;
  onToggle: () => void;
  initialTab?: "quests" | "notes" | "learnings";
  quests: QuestResponse[];
  questLoading: boolean;
  questError: string | null;
  onCompleteQuest: (questId: number) => void;
  onOpenCreateQuest: () => void;
  notes: StickyNoteResponse[];
  coupleId: number;
  userId: number;
  onAddNote: (dto: CreateStickyNoteRequest) => void;
  onDeleteNote: (id: number) => void;
  learnings: DailyLearningResponse[];
  onAddLearning: (dto: CreateDailyLearningRequest) => void;
}

export function RightHudDrawer({
  isOpen,
  onToggle,
  initialTab = "quests",
  quests,
  questLoading,
  questError,
  onCompleteQuest,
  onOpenCreateQuest,
  notes,
  coupleId,
  userId,
  onAddNote,
  onDeleteNote,
  learnings,
  onAddLearning,
}: RightHudDrawerProps) {
  const [activeTab, setActiveTab] = useState<"quests" | "notes" | "learnings">(initialTab);
  const [learningContent, setLearningContent] = useState("");

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const handleLearningSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!learningContent.trim()) return;
    onAddLearning({
      coupleId,
      userId,
      content: learningContent.trim(),
    });
    setLearningContent("");
  };

  return (
    <div
      className={`absolute right-0 top-14 bottom-0 z-40 w-full sm:w-[390px] bg-slate-900/75 backdrop-blur-md border-l border-white/15 shadow-2xl transition-transform duration-300 flex flex-col ${
        isOpen ? "translate-x-0" : "translate-x-full"
      }`}
    >
      {/* Glass Drawer Tabs */}
      <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          {[
            { id: "quests" as const, label: "Nhiệm Vụ", icon: Target, color: "text-pink-400" },
            { id: "notes" as const, label: "Ghi Chú", icon: StickyNote, color: "text-amber-400" },
            { id: "learnings" as const, label: "Tri Thức", icon: BookOpen, color: "text-sky-400" },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                  activeTab === tab.id
                    ? "bg-white/15 text-white shadow-sm"
                    : "text-slate-300 hover:text-white hover:bg-white/5"
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${tab.color}`} />
                {tab.label}
              </button>
            );
          })}
        </div>

        <button
          onClick={onToggle}
          className="p-1.5 rounded-full text-slate-300 hover:text-white hover:bg-white/10 transition"
          title="Đóng"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
        {activeTab === "quests" && (
          <QuestPanel
            quests={quests}
            loading={questLoading}
            error={questError}
            onCompleteQuest={onCompleteQuest}
            onOpenCreateModal={onOpenCreateQuest}
          />
        )}

        {activeTab === "notes" && (
          <StickyNoteBoard
            notes={notes}
            coupleId={coupleId}
            userId={userId}
            onAddNote={onAddNote}
            onDeleteNote={onDeleteNote}
          />
        )}

        {activeTab === "learnings" && (
          <div className="flex flex-col gap-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-sky-400" />
              Nhật Ký Tri Thức
            </h3>

            <form onSubmit={handleLearningSubmit} className="flex gap-2">
              <input
                type="text"
                value={learningContent}
                onChange={(e) => setLearningContent(e.target.value)}
                placeholder="Hôm nay học được gì..."
                className="flex-1 bg-white/10 border border-white/15 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-sky-400"
              />
              <button
                type="submit"
                className="w-9 h-9 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 flex items-center justify-center shadow shrink-0"
                title="Lưu"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>

            <div className="flex flex-col gap-2">
              {learnings.length === 0 ? (
                <div className="py-6 text-center text-slate-400 text-xs">Chưa có ghi chép.</div>
              ) : (
                learnings.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white/[0.07] border border-white/10 p-2.5 rounded-xl flex flex-col gap-1 text-xs"
                  >
                    <span className="flex items-center gap-1 text-[10px] text-sky-300 font-semibold">
                      <Calendar className="w-3 h-3" /> {item.learnedDate}
                    </span>
                    <p className="text-slate-100 leading-relaxed">{item.content}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
