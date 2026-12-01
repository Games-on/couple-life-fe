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
    <div className="w-full flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
          <StickyNote className="w-4 h-4 text-amber-400" />
          Giấy Nhắn
        </h3>
        <span className="text-[11px] font-semibold text-amber-300 bg-amber-500/15 px-2 py-0.5 rounded-full">
          {notes.length}
        </span>
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Viết lời nhắn..."
          className="flex-1 bg-white/10 border border-white/15 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-pink-400 transition"
        />
        <button
          type="submit"
          className="w-9 h-9 rounded-xl bg-pink-500 hover:bg-pink-400 text-white flex items-center justify-center transition active:scale-95 shadow shrink-0"
          title="Gửi"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>

      <div className="flex flex-col gap-2 max-h-[60vh] overflow-y-auto pr-1">
        {notes.length === 0 ? (
          <div className="py-6 text-center text-slate-400 text-xs">Chưa có ghi chú.</div>
        ) : (
          notes.map((note) => (
            <div
              key={note.id}
              className="bg-[#fff9db] text-slate-900 p-2.5 rounded-xl shadow border border-amber-200 flex items-start justify-between gap-2 text-xs font-medium"
            >
              <p className="flex-1 leading-relaxed">{note.content}</p>
              <button
                onClick={() => onDeleteNote(note.id)}
                className="text-slate-400 hover:text-rose-600 p-1 transition"
                title="Xóa"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
