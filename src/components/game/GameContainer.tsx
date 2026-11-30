"use client";

import dynamic from "next/dynamic";
import { forwardRef } from "react";
import { PhaserCanvasHandle, PhaserCanvasProps } from "./PhaserCanvas";

const DynamicPhaserCanvas = dynamic(() => import("./PhaserCanvas"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 gap-3 bg-[#0f0c1b]">
      <div className="w-10 h-10 border-3 border-pink-500 border-t-transparent rounded-full animate-spin" />
      <span className="text-sm font-semibold tracking-wide text-pink-300">
        Đang tải kiến trúc 2D Isometric & Dinh thự...
      </span>
    </div>
  ),
});

interface GameContainerProps extends PhaserCanvasProps {}

export const GameContainer = forwardRef<PhaserCanvasHandle, GameContainerProps>(
  (props, ref) => {
    return <DynamicPhaserCanvas {...props} ref={ref} />;
  }
);

GameContainer.displayName = "GameContainer";
