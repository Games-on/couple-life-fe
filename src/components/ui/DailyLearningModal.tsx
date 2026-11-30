"use client";

import { useState } from "react";
import { X, BookOpen, Send, Calendar } from "lucide-react";
import { DailyLearningResponse, CreateDailyLearningRequest } from "@/types/journal";

interface DailyLearningModalProps {
  isOpen: boolean;
  onClose: () => void;
  learnings: DailyLearningResponse[];
  coupleId: number;
  userId: number;
  onAddLearning: (dto: CreateDailyLearningRequest) => void;
}

export function DailyLearningModal({
  isOpen,
  onClose,
  learnings,
  coupleId,
  userId,
  onAddLearning,
}: DailyLearningModalProps) {
  const [content, setContent] = useState("");

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    onAddLearning({
      coupleId,
      userId,
      content: content.trim(),
    });
    setContent("");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-xl bg-[#1e1b2e] border border-slate-700/80 rounded-2xl shadow-2xl p-6 flex flex-col gap-4 max-h-[85vh]">
        <div className="flex items-center justify-between border-b border-slate-700/60 pb-3">
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-blue-400" />
            Sổ Nhật Ký Tri Thức — &quot;Hôm nay học được gì&quot;
          </h3>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-slate-200">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Input */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-2.5">
          <textarea
            rows={3}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Chia sẻ bài học, kiến thức kỹ thuật hoặc trải nghiệm thú vị hôm nay..."
            className="w-full bg-[#2b2640] border border-slate-700/60 rounded-xl p-3 text-xs text-slate-100 focus:outline-none focus:border-blue-400 resize-none placeholder-slate-500"
          />
          <button
            type="submit"
            className="self-end px-4 py-2 rounded-xl bg-blue-500 hover:bg-blue-600 text-white font-medium text-xs flex items-center gap-1.5 shadow transition"
          >
            <Send className="w-3.5 h-3.5" /> Lưu Nhật Ký
          </button>
        </form>

        {/* List */}
        <div className="flex-1 overflow-y-auto flex flex-col gap-2.5 pr-1 mt-2">
          {learnings.length === 0 ? (
            <div className="py-8 text-center text-slate-500 text-xs">
              Chưa có ghi chép nào. Cùng nhau ghi lại điều bổ ích đầu tiên!
            </div>
          ) : (
            learnings.map((entry) => (
              <div
                key={entry.id}
                className="bg-[#241f38] border border-slate-700/50 p-3 rounded-xl flex flex-col gap-1.5"
              >
                <div className="flex items-center gap-1.5 text-[10px] text-blue-300 font-semibold">
                  <Calendar className="w-3 h-3" />
                  {entry.learnedDate}
                </div>
                <p className="text-xs text-slate-200 leading-relaxed">{entry.content}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
