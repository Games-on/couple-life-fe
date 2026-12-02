"use client";

import { useState } from "react";
import {
  Send,
  MessageSquare,
  Heart,
  Coffee,
  PartyPopper,
  Sparkles,
  BookOpen,
  Dumbbell,
  Smile,
  Music,
} from "lucide-react";

interface ChatBubbleInputProps {
  onSendMessage: (message: string, emoji?: string) => void;
}

const EMOTE_ACTIONS = [
  { token: ":heart:", label: "Yêu thương", icon: Heart, color: "text-rose-400" },
  { token: ":coffee:", label: "Thư giãn", icon: Coffee, color: "text-amber-300" },
  { token: ":party:", label: "Ăn mừng", icon: PartyPopper, color: "text-pink-400" },
  { token: ":sparkles:", label: "Tuyệt vời", icon: Sparkles, color: "text-yellow-300" },
  { token: ":book:", label: "Học tập", icon: BookOpen, color: "text-sky-400" },
  { token: ":gym:", label: "Thể chất", icon: Dumbbell, color: "text-emerald-400" },
  { token: ":smile:", label: "Vui vẻ", icon: Smile, color: "text-amber-200" },
  { token: ":music:", label: "Âm nhạc", icon: Music, color: "text-teal-300" },
];

export function ChatBubbleInput({ onSendMessage }: ChatBubbleInputProps) {
  const [message, setMessage] = useState("");

  const handleSend = (text: string, emoji?: string) => {
    if (!text.trim() && !emoji) return;
    onSendMessage(text.trim(), emoji);
    setMessage("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSend(message);
  };

  return (
    <div className="w-full bg-[#1e1b2e]/90 backdrop-blur-xl border border-white/10 rounded-2xl p-2 shadow-2xl flex items-center gap-2">
      <div className="hidden sm:flex items-center gap-1 pl-1">
        {EMOTE_ACTIONS.map((em) => {
          const Icon = em.icon;
          return (
            <button
              key={em.token}
              onClick={() => handleSend("", em.token)}
              className={`w-7 h-7 rounded-lg bg-white/5 hover:bg-white/15 flex items-center justify-center transition active:scale-95 ${em.color}`}
              title={em.label}
            >
              <Icon className="w-3.5 h-3.5" />
            </button>
          );
        })}
      </div>

      <div className="w-[1px] h-5 bg-white/15 mx-1" />

      <form onSubmit={handleSubmit} className="flex-1 flex items-center gap-2">
        <div className="relative flex-1">
          <MessageSquare className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Nhắn gửi yêu thương..."
            className="w-full bg-white/5 border border-white/10 rounded-xl pl-8 pr-3 py-1.5 text-xs text-slate-100 placeholder-slate-400 focus:outline-none focus:border-pink-500 transition"
          />
        </div>
        <button
          type="submit"
          className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white font-semibold text-xs flex items-center gap-1 shadow transition active:scale-95 shrink-0"
        >
          <Send className="w-3 h-3" /> Nói
        </button>
      </form>
    </div>
  );
}
