"use client";

import { useEffect, useRef, useImperativeHandle, forwardRef } from "react";
import * as Phaser from "phaser";
import { IsometricScene, SceneCallbacks } from "./IsometricScene";
import { PositionSync, ChatMessage } from "@/types/interaction";

export interface PhaserCanvasHandle {
  updatePartnerPosition: (data: PositionSync) => void;
  showSpeechBubble: (chat: ChatMessage) => void;
}

interface PhaserCanvasProps extends SceneCallbacks {}

const PhaserCanvas = forwardRef<PhaserCanvasHandle, PhaserCanvasProps>(
  (
    { onLocalMove, onInteractDesk, onInteractPet, onInteractGym },
    ref
  ) => {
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
        width: "100%",
        height: "100%",
        scale: {
          mode: Phaser.Scale.RESIZE,
          autoCenter: Phaser.Scale.CENTER_BOTH,
        },
        transparent: true,
        physics: {
          default: "arcade",
          arcade: { gravity: { x: 0, y: 0 } },
        },
        scene: scene,
      };

      const game = new Phaser.Game(config);
      gameRef.current = game;

      game.events.once("ready", () => {
        scene.init({
          callbacks: {
            onLocalMove,
            onInteractDesk,
            onInteractPet,
            onInteractGym,
          },
        });
      });

      return () => {
        if (gameRef.current) {
          gameRef.current.destroy(true);
          gameRef.current = null;
        }
      };
    }, [onLocalMove, onInteractDesk, onInteractPet, onInteractGym]);

    return (
      <div className="relative w-full h-full overflow-hidden select-none">
        <div ref={parentRef} className="w-full h-full" />
      </div>
    );
  }
);

PhaserCanvas.displayName = "PhaserCanvas";

export default PhaserCanvas;
