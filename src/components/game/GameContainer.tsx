"use client";

import dynamic from "next/dynamic";
import { forwardRef } from "react";
import { PhaserCanvasHandle } from "./PhaserCanvas";
import { SceneCallbacks } from "./IsometricScene";

const DynamicPhaserCanvas = dynamic(() => import("./PhaserCanvas"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 gap-3 bg-[#131022]">
      <div className="w-10 h-10 border-3 border-pink-500 border-t-transparent rounded-full animate-spin" />
      <span className="text-sm font-semibold tracking-wide text-pink-300">
        Đang khởi tạo không gian sống 2D Isometric...
      </span>
    </div>
  ),
});

interface GameContainerProps extends SceneCallbacks {}

export const GameContainer = forwardRef<PhaserCanvasHandle, GameContainerProps>(
  (props, ref) => {
    return <DynamicPhaserCanvas {...props} ref={ref} />;
  }
);

GameContainer.displayName = "GameContainer";
