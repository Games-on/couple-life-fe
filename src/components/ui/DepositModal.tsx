"use client";

import { useState } from "react";
import { X, Coins } from "lucide-react";

interface DepositModalProps {
  isOpen: boolean;
  onClose: () => void;
  personalGold: number;
  onDeposit: (amount: number) => void;
}

export function DepositModal({
  isOpen,
  onClose,
  personalGold,
  onDeposit,
}: DepositModalProps) {
  const [amount, setAmount] = useState<number>(50);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (amount <= 0 || amount > personalGold) return;
    onDeposit(amount);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-sm bg-[#1e1b2e] border border-slate-700/80 rounded-2xl shadow-2xl p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between border-b border-slate-700/60 pb-3">
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <Coins className="w-4 h-4 text-amber-400" />
            Nạp Tiền Vào Quỹ Chung
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-slate-400">
          Chuyển bớt Vàng Riêng vào Quỹ Chung để cùng nhau nâng cấp nhà và mua xe mới!
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <div className="flex justify-between text-xs text-slate-400 mb-1.5">
              <span>Số lượng nạp:</span>
              <span className="text-emerald-400">Khả dụng: {personalGold} G</span>
            </div>
            <input
              type="number"
              min={1}
              max={personalGold}
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="w-full bg-[#2b2640] border border-slate-700/60 rounded-xl px-3.5 py-2 text-sm text-slate-100 focus:outline-none focus:border-amber-400"
            />
          </div>

          <div className="flex items-center gap-2">
            {[50, 100, 200].map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => setAmount(Math.min(personalGold, val))}
                className="flex-1 py-1 text-xs rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700"
              >
                +{val} G
              </button>
            ))}
            <button
              type="button"
              onClick={() => setAmount(personalGold)}
              className="flex-1 py-1 text-xs rounded-lg bg-amber-500/20 text-amber-300 hover:bg-amber-500/30 border border-amber-500/40"
            >
              Tất cả
            </button>
          </div>

          <button
            type="submit"
            disabled={amount <= 0 || amount > personalGold}
            className={`w-full py-2.5 rounded-xl font-medium text-xs shadow transition ${
              amount > 0 && amount <= personalGold
                ? "bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold"
                : "bg-slate-800 text-slate-500 cursor-not-allowed"
            }`}
          >
            Xác Nhận Nạp {amount} G
          </button>
        </form>
      </div>
    </div>
  );
}
