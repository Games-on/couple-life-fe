"use client";

import { useState } from "react";
import { MessageSquare, Send } from "lucide-react";

interface ChatBubbleInputProps {
  onSendMessage: (message: string, emoji?: string) => void;
}

export function ChatBubbleInput({ onSendMessage }: ChatBubbleInputProps) {
  const [message, setMessage] = useState("");
  const emojis = ["❤️", "☕", "🎉", "✨", "🏃", "📚", "💪", "🥰"];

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
    <div className="bg-[#1e1b2e]/90 backdrop-blur-xl border border-white/10 rounded-2xl p-2 px-3 shadow-2xl flex items-center gap-2 max-w-xl w-full">
      {/* Emoji Bar */}
      <div className="flex items-center gap-1 shrink-0">
        {emojis.map((emoji) => (
          <button
            key={emoji}
            onClick={() => handleSend("", emoji)}
            className="w-7 h-7 rounded-lg bg-white/5 hover:bg-white/15 text-sm flex items-center justify-center transition active:scale-95"
            title={`Gửi biểu cảm ${emoji}`}
          >
            {emoji}
          </button>
        ))}
      </div>

      <div className="w-[1px] h-5 bg-white/15 mx-1" />

      {/* Input */}
      <form onSubmit={handleSubmit} className="flex-1 flex items-center gap-2">
        <div className="relative flex-1">
          <MessageSquare className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Nói gì đó hoặc chat bong bóng thoại..."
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
