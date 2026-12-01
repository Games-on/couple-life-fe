"use client";

import dynamic from "next/dynamic";
import { PhaserCanvasProps } from "./PhaserCanvas";

const DynamicPhaserCanvas = dynamic(() => import("./PhaserCanvas"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 gap-3 bg-[#0b1026]">
      <div className="w-10 h-10 border-4 border-pink-500 border-t-transparent rounded-full animate-spin" />
      <span className="text-sm font-semibold tracking-wide text-pink-300">
        Đang tải thế giới Couple Life 2D Isometric...
      </span>
    </div>
  ),
});

export function GameContainer(props: PhaserCanvasProps) {
  return <DynamicPhaserCanvas {...props} />;
}
