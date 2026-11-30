"use client";

import { useEffect, useRef, useImperativeHandle, forwardRef } from "react";
import * as Phaser from "phaser";
import { IsometricScene, SceneCallbacks, SceneConfigData } from "./IsometricScene";
import { PositionSync, ChatMessage } from "@/types/interaction";

export interface PhaserCanvasHandle {
  updatePartnerPosition: (data: PositionSync) => void;
  showSpeechBubble: (chat: ChatMessage) => void;
  setHouseLevel: (level: number) => void;
  setOutfits: (p1: string, p2: string) => void;
  setTimeOfDay: (time: "day" | "sunset" | "night") => void;
}

export interface PhaserCanvasProps extends SceneCallbacks {
  houseLevel?: number;
  p1Outfit?: string;
  p2Outfit?: string;
  timeOfDay?: "day" | "sunset" | "night";
}

const PhaserCanvas = forwardRef<PhaserCanvasHandle, PhaserCanvasProps>(
  (
    {
      onLocalMove,
      onInteractDesk,
      onInteractPet,
      onInteractGym,
      onInteractFountain,
      onInteractPool,
      onInteractGarage,
      houseLevel = 1,
      p1Outfit = "cozy",
      p2Outfit = "cozy",
      timeOfDay = "day",
    },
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
      setHouseLevel: (level: number) => {
        sceneRef.current?.setHouseLevel(level);
      },
      setOutfits: (p1: string, p2: string) => {
        sceneRef.current?.setOutfits(p1, p2);
      },
      setTimeOfDay: (time: "day" | "sunset" | "night") => {
        sceneRef.current?.setTimeOfDay(time);
      },
    }));

    // Update house level dynamically if prop changes
    useEffect(() => {
      if (sceneRef.current) {
        sceneRef.current.setHouseLevel(houseLevel);
      }
    }, [houseLevel]);

    // Update outfits dynamically if prop changes
    useEffect(() => {
      if (sceneRef.current) {
        sceneRef.current.setOutfits(p1Outfit, p2Outfit);
      }
    }, [p1Outfit, p2Outfit]);

    // Update time of day dynamically if prop changes
    useEffect(() => {
      if (sceneRef.current) {
        sceneRef.current.setTimeOfDay(timeOfDay);
      }
    }, [timeOfDay]);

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

      const sceneConfig: SceneConfigData = {
        callbacks: {
          onLocalMove,
          onInteractDesk,
          onInteractPet,
          onInteractGym,
          onInteractFountain,
          onInteractPool,
          onInteractGarage,
        },
        houseLevel,
        p1Outfit,
        p2Outfit,
        timeOfDay,
      };

      game.events.once("ready", () => {
        scene.init(sceneConfig);
      });

      return () => {
        if (gameRef.current) {
          gameRef.current.destroy(true);
          gameRef.current = null;
        }
      };
    }, [
      onLocalMove,
      onInteractDesk,
      onInteractPet,
      onInteractGym,
      onInteractFountain,
      onInteractPool,
      onInteractGarage,
    ]);

    return (
      <div className="relative w-full h-full overflow-hidden select-none">
        <div ref={parentRef} className="w-full h-full" />
      </div>
    );
  }
);

PhaserCanvas.displayName = "PhaserCanvas";

export default PhaserCanvas;
