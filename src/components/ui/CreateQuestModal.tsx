"use client";

import { useState } from "react";
import { X, PlusCircle } from "lucide-react";
import { CreateQuestRequest, CycleType, StatType } from "@/types/quest";

interface CreateQuestModalProps {
  isOpen: boolean;
  onClose: () => void;
  coupleId: number;
  assigneeId: number;
  onCreate: (dto: CreateQuestRequest) => void;
}

export function CreateQuestModal({
  isOpen,
  onClose,
  coupleId,
  assigneeId,
  onCreate,
}: CreateQuestModalProps) {
  const [title, setTitle] = useState("");
  const [cycleType, setCycleType] = useState<CycleType>("DAILY");
  const [statType, setStatType] = useState<StatType>("STRENGTH");
  const [expReward, setExpReward] = useState(40);
  const [goldReward, setGoldReward] = useState(50);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onCreate({
      coupleId,
      assigneeId,
      title: title.trim(),
      cycleType,
      statType,
      expReward,
      goldReward,
    });
    setTitle("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-md bg-[#1e1b2e] border border-slate-700/80 rounded-2xl shadow-2xl p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between border-b border-slate-700/60 pb-3">
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <PlusCircle className="w-4 h-4 text-pink-400" />
            Thiết Lập Mục Tiêu Mới
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5 text-xs">
          <div>
            <label className="text-slate-400 block mb-1">Tên mục tiêu / nhiệm vụ:</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="VD: Chạy bộ 5km, đọc 20 trang sách..."
              className="w-full bg-[#2b2640] border border-slate-700/60 rounded-xl px-3.5 py-2 text-slate-100 focus:outline-none focus:border-pink-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-slate-400 block mb-1">Chu kỳ:</label>
              <select
                value={cycleType}
                onChange={(e) => setCycleType(e.target.value as CycleType)}
                className="w-full bg-[#2b2640] border border-slate-700/60 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-pink-500"
              >
                <option value="DAILY">Hằng ngày</option>
                <option value="MONTHLY">Hằng tháng</option>
                <option value="YEARLY">Hằng năm</option>
              </select>
            </div>
            <div>
              <label className="text-slate-400 block mb-1">Nhóm chỉ số:</label>
              <select
                value={statType}
                onChange={(e) => setStatType(e.target.value as StatType)}
                className="w-full bg-[#2b2640] border border-slate-700/60 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-pink-500"
              >
                <option value="STRENGTH">Thể chất (Strength)</option>
                <option value="INTELLIGENCE">Trí tuệ (Intelligence)</option>
                <option value="WEALTH">Tài chính (Wealth)</option>
                <option value="CHARISMA">Kết nối (Charisma)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-slate-400 block mb-1">Điểm EXP:</label>
              <input
                type="number"
                min={10}
                value={expReward}
                onChange={(e) => setExpReward(Number(e.target.value))}
                className="w-full bg-[#2b2640] border border-slate-700/60 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-pink-500"
              />
            </div>
            <div>
              <label className="text-slate-400 block mb-1">Vàng thưởng (Gold):</label>
              <input
                type="number"
                min={10}
                value={goldReward}
                onChange={(e) => setGoldReward(Number(e.target.value))}
                className="w-full bg-[#2b2640] border border-slate-700/60 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-pink-500"
              />
            </div>
          </div>

          <button
            type="submit"
            className="mt-2 w-full py-2.5 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white font-semibold shadow transition"
          >
            Tạo Nhiệm Vụ
          </button>
        </form>
      </div>
    </div>
  );
}
