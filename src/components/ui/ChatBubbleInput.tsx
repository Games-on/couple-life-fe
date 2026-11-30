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
    <div className="w-full bg-[#1e1b2e] border border-slate-700/60 rounded-2xl p-3 shadow-xl flex flex-wrap items-center justify-between gap-3">
      {/* Emoji Bar */}
      <div className="flex items-center gap-1">
        {emojis.map((emoji) => (
          <button
            key={emoji}
            onClick={() => handleSend("", emoji)}
            className="w-7 h-7 rounded-lg bg-[#2b2640] hover:bg-[#393254] text-sm flex items-center justify-center transition active:scale-95"
            title={`Gửi biểu cảm ${emoji}`}
          >
            {emoji}
          </button>
        ))}
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="flex-1 flex gap-2 min-w-[240px]">
        <div className="relative flex-1">
          <MessageSquare className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Nói gì đó để bong bóng thoại hiện lên..."
            className="w-full bg-[#2b2640] border border-slate-700/60 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-pink-500 transition"
          />
        </div>
        <button
          type="submit"
          className="px-3 py-1.5 rounded-xl bg-pink-500 hover:bg-pink-600 text-white font-medium text-xs flex items-center gap-1.5 transition active:scale-95 shadow"
        >
          <Send className="w-3.5 h-3.5" /> Nói
        </button>
      </form>
    </div>
  );
}
