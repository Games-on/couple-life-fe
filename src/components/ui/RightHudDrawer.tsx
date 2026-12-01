"use client";

import { useState, useEffect } from "react";
import { X, Target, StickyNote, BookOpen, ChevronLeft, ChevronRight } from "lucide-react";
import { QuestPanel } from "./QuestPanel";
import { StickyNoteBoard } from "./StickyNoteBoard";
import { QuestResponse, CreateQuestRequest } from "@/types/quest";
import { StickyNoteResponse, CreateStickyNoteRequest } from "@/types/interaction";
import { DailyLearningResponse, CreateDailyLearningRequest } from "@/types/journal";
import { Send, Calendar } from "lucide-react";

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

  const pendingQuestsCount = quests.filter((q) => q.status === "PENDING").length;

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
    <>
      {/* Floating Toggle Pills on Right Edge when closed */}
      {!isOpen && (
        <div className="absolute right-4 top-20 z-30 flex flex-col gap-2.5">
          <button
            onClick={() => {
              setActiveTab("quests");
              onToggle();
            }}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900/85 hover:bg-slate-800 backdrop-blur-md text-pink-400 border border-pink-500/30 text-xs font-semibold shadow-xl transition transform hover:-translate-x-1"
          >
            <Target className="w-4 h-4 text-pink-400" />
            <span>Nhiệm Vụ</span>
            {pendingQuestsCount > 0 && (
              <span className="w-5 h-5 rounded-full bg-pink-500 text-white text-[10px] flex items-center justify-center font-bold">
                {pendingQuestsCount}
              </span>
            )}
          </button>

          <button
            onClick={() => {
              setActiveTab("notes");
              onToggle();
            }}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900/85 hover:bg-slate-800 backdrop-blur-md text-amber-300 border border-amber-500/30 text-xs font-semibold shadow-xl transition transform hover:-translate-x-1"
          >
            <StickyNote className="w-4 h-4 text-amber-400" />
            <span>Giấy Nhắn</span>
            {notes.length > 0 && (
              <span className="w-5 h-5 rounded-full bg-amber-500 text-slate-900 text-[10px] flex items-center justify-center font-bold">
                {notes.length}
              </span>
            )}
          </button>

          <button
            onClick={() => {
              setActiveTab("learnings");
              onToggle();
            }}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900/85 hover:bg-slate-800 backdrop-blur-md text-blue-300 border border-blue-500/30 text-xs font-semibold shadow-xl transition transform hover:-translate-x-1"
          >
            <BookOpen className="w-4 h-4 text-blue-400" />
            <span>Sổ Tri Thức</span>
          </button>
        </div>
      )}

      {/* Slide-in Drawer */}
      <div
        className={`absolute right-0 top-16 bottom-0 z-40 w-full sm:w-[420px] bg-[#1a1728]/95 backdrop-blur-xl border-l border-white/10 shadow-2xl transition-transform duration-300 flex flex-col ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Drawer Header & Tabs */}
        <div className="p-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {[
              { id: "quests" as const, label: `Mục Tiêu (${pendingQuestsCount})`, icon: Target, color: "text-pink-400" },
              { id: "notes" as const, label: `Ghi Chú (${notes.length})`, icon: StickyNote, color: "text-amber-400" },
              { id: "learnings" as const, label: "Tri Thức", icon: BookOpen, color: "text-blue-400" },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                    activeTab === tab.id
                      ? "bg-white/15 text-white shadow-sm"
                      : "text-slate-400 hover:text-slate-200"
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
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition"
            title="Đóng bảng"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Content */}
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
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-blue-400" />
                Sổ Nhật Ký Tri Thức — &quot;Hôm nay học được gì&quot;
              </h3>

              <form onSubmit={handleLearningSubmit} className="flex flex-col gap-2">
                <textarea
                  rows={2}
                  value={learningContent}
                  onChange={(e) => setLearningContent(e.target.value)}
                  placeholder="Hôm nay bạn và người ấy đã học được điều gì mới?..."
                  className="w-full bg-[#241f38] border border-white/10 rounded-xl p-3 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-400 resize-none"
                />
                <button
                  type="submit"
                  className="self-end px-3.5 py-1.5 rounded-xl bg-blue-500 hover:bg-blue-600 text-white font-medium text-xs flex items-center gap-1.5 shadow"
                >
                  <Send className="w-3 h-3" /> Ghi Lại
                </button>
              </form>

              <div className="flex flex-col gap-2 mt-2">
                {learnings.length === 0 ? (
                  <div className="py-6 text-center text-slate-500 text-xs">
                    Chưa có nhật ký nào. Hãy ghi lại bài học đầu tiên!
                  </div>
                ) : (
                  learnings.map((item) => (
                    <div
                      key={item.id}
                      className="bg-[#241f38] border border-white/10 p-3 rounded-xl flex flex-col gap-1 text-xs"
                    >
                      <span className="flex items-center gap-1 text-[10px] text-blue-300 font-semibold">
                        <Calendar className="w-3 h-3" /> {item.learnedDate}
                      </span>
                      <p className="text-slate-200 leading-relaxed">{item.content}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
