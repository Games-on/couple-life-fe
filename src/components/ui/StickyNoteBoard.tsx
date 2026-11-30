"use client";

import { useState } from "react";
import { StickyNote, Send, Trash2 } from "lucide-react";
import { StickyNoteResponse, CreateStickyNoteRequest } from "@/types/interaction";

interface StickyNoteBoardProps {
  notes: StickyNoteResponse[];
  coupleId: number;
  userId: number;
  onAddNote: (dto: CreateStickyNoteRequest) => void;
  onDeleteNote: (id: number) => void;
}

export function StickyNoteBoard({
  notes,
  coupleId,
  userId,
  onAddNote,
  onDeleteNote,
}: StickyNoteBoardProps) {
  const [content, setContent] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    onAddNote({
      coupleId,
      authorId: userId,
      content: content.trim(),
    });
    setContent("");
  };

  return (
    <div className="w-full bg-[#1e1b2e] border border-slate-700/60 rounded-2xl p-4 shadow-xl flex flex-col gap-3">
      <div className="flex items-center justify-between border-b border-slate-700/60 pb-2.5">
        <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
          <StickyNote className="w-4 h-4 text-amber-400" />
          Giấy Nhắn Trên Bàn Làm Việc (Sticky Notes)
        </h3>
        <span className="text-[11px] text-slate-400">{notes.length} lời nhắn</span>
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Để lại lời nhắn ngọt ngào cho người ấy..."
          className="flex-1 bg-[#2b2640] border border-slate-700/60 rounded-xl px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-pink-500 transition"
        />
        <button
          type="submit"
          className="px-3 py-2 rounded-xl bg-pink-500 hover:bg-pink-600 text-white font-medium text-xs flex items-center gap-1.5 transition active:scale-95 shadow"
        >
          <Send className="w-3.5 h-3.5" /> Gửi
        </button>
      </form>

      {/* Notes List */}
      <div className="flex flex-col gap-2 max-h-[160px] overflow-y-auto pr-1">
        {notes.length === 0 ? (
          <div className="py-4 text-center text-slate-500 text-xs">
            Bàn làm việc đang trống. Hãy dán một chiếc ghi chú đầu tiên!
          </div>
        ) : (
          notes.map((note) => (
            <div
              key={note.id}
              className="bg-[#fff9db] text-slate-800 p-2.5 rounded-xl shadow-sm border border-amber-200/60 flex items-start justify-between gap-2 text-xs"
            >
              <p className="flex-1 leading-relaxed">{note.content}</p>
              <button
                onClick={() => onDeleteNote(note.id)}
                className="text-slate-400 hover:text-rose-500 p-1 transition"
                title="Gỡ giấy nhắn"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
