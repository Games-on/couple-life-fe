"use client";

import dynamic from "next/dynamic";
import { forwardRef } from "react";
import { PhaserCanvasHandle } from "./PhaserCanvas";

// Dedicated client isolation with SSR disabled
const DynamicPhaserCanvas = dynamic(() => import("./PhaserCanvas"), {
  ssr: false,
  loading: () => (
    <div className="w-[800px] h-[480px] mx-auto rounded-2xl bg-[#1e1b2e] border border-slate-700/60 flex flex-col items-center justify-center text-slate-400 gap-3">
      <div className="w-8 h-8 border-2 border-pink-500 border-t-transparent rounded-full animate-spin" />
      <span className="text-sm font-medium">Đang tải không gian sống 2D Isometric...</span>
    </div>
  ),
});

interface GameContainerProps {
  onLocalMove?: (x: number, y: number, anim: string) => void;
}

export const GameContainer = forwardRef<PhaserCanvasHandle, GameContainerProps>(
  (props, ref) => {
    return <DynamicPhaserCanvas {...props} ref={ref} />;
  }
);

GameContainer.displayName = "GameContainer";
