"use client";

import { useEffect, useRef, useImperativeHandle, forwardRef } from "react";
import * as Phaser from "phaser";
import { IsometricScene } from "./IsometricScene";
import { PositionSync, ChatMessage } from "@/types/interaction";

export interface PhaserCanvasHandle {
  updatePartnerPosition: (data: PositionSync) => void;
  showSpeechBubble: (chat: ChatMessage) => void;
}

interface PhaserCanvasProps {
  onLocalMove?: (x: number, y: number, anim: string) => void;
}

const PhaserCanvas = forwardRef<PhaserCanvasHandle, PhaserCanvasProps>(
  ({ onLocalMove }, ref) => {
    const parentRef = useRef<HTMLDivElement>(null);
    const gameRef = useRef<Phaser.Game | null>(null);
    const sceneRef = useRef<IsometricScene | null>(null);

    useImperativeHandle(ref, () => ({
      updatePartnerPosition: (data: PositionSync) => {
        sceneRef.current?.updatePartnerPosition(data);
      },
      showSpeechBubble: (chat: ChatMessage) => {
        sceneRef.current?.showSpeechBubble(chat);
      },
    }));

    useEffect(() => {
      if (!parentRef.current || gameRef.current) return;

      const scene = new IsometricScene();
      sceneRef.current = scene;

      const config: Phaser.Types.Core.GameConfig = {
        type: Phaser.AUTO,
        parent: parentRef.current,
        width: 800,
        height: 480,
        transparent: true,
        physics: {
          default: "arcade",
          arcade: { gravity: { x: 0, y: 0 } },
        },
        scene: scene,
      };

      const game = new Phaser.Game(config);
      gameRef.current = game;

      // Pass initial callback after scene boot
      game.events.once("ready", () => {
        scene.init({
          callbacks: {
            onLocalMove,
          },
        });
      });

      return () => {
        if (gameRef.current) {
          gameRef.current.destroy(true);
          gameRef.current = null;
        }
      };
    }, [onLocalMove]);

    return (
      <div className="relative rounded-2xl overflow-hidden border border-slate-700/60 shadow-2xl bg-gradient-to-b from-[#1b172a] to-[#252038]">
        <div ref={parentRef} className="w-[800px] h-[480px] mx-auto" />
        <div className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur px-3 py-1.5 rounded-full text-xs text-slate-300 border border-slate-700/50 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>Điều khiển: Phím Mũi tên / WASD hoặc Click chuột</span>
        </div>
      </div>
    );
  }
);

PhaserCanvas.displayName = "PhaserCanvas";

export default PhaserCanvas;
