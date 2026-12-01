"use client";

import { useEffect, useRef, useImperativeHandle, RefObject } from "react";
import * as Phaser from "phaser";
import {
  IsometricScene,
  SceneCallbacks,
  SceneConfigData,
  WorldViewMode,
  TimeOfDay,
} from "./IsometricScene";
import { PositionSync, ChatMessage } from "@/types/interaction";
import { CoupleInventoryResponse } from "@/types/inventory";
import { PetResponse } from "@/types/pet";

export interface PhaserCanvasHandle {
  updatePartnerPosition: (data: PositionSync) => void;
  showSpeechBubble: (chat: ChatMessage) => void;
  adjustZoom: (delta: number) => void;
  resetCamera: () => void;
}

export interface PhaserCanvasProps extends SceneCallbacks {
  canvasRef?: RefObject<PhaserCanvasHandle | null>;
  viewMode: WorldViewMode;
  timeOfDay: TimeOfDay;
  houseAssetUrl: string;
  houseLevel: number;
  carAssetUrl: string | null;
  p1OutfitKey: string;
  p2OutfitKey: string;
  placedDecor: CoupleInventoryResponse[];
  pet: PetResponse | null;
  placingDecor: CoupleInventoryResponse | null;
}

export default function PhaserCanvas({
  canvasRef,
  onLocalMove,
  onInteractDesk,
  onInteractPet,
  onInteractGym,
  onInteractGarage,
  onEnterInterior,
  onPlaceDecorTile,
  onSelectPlacedDecor,
  viewMode,
  timeOfDay,
  houseAssetUrl,
  houseLevel,
  carAssetUrl,
  p1OutfitKey,
  p2OutfitKey,
  placedDecor,
  pet,
  placingDecor,
}: PhaserCanvasProps) {
  const parentRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<Phaser.Game | null>(null);
  const sceneRef = useRef<IsometricScene | null>(null);
  const callbacksRef = useRef<SceneCallbacks>({});

  callbacksRef.current = {
    onLocalMove,
    onInteractDesk,
    onInteractPet,
    onInteractGym,
    onInteractGarage,
    onEnterInterior,
    onPlaceDecorTile,
    onSelectPlacedDecor,
  };

  useImperativeHandle(canvasRef, () => ({
    updatePartnerPosition: (data: PositionSync) => {
      sceneRef.current?.updatePartnerPosition(data);
    },
    showSpeechBubble: (chat: ChatMessage) => {
      sceneRef.current?.showSpeechBubble(chat);
    },
    adjustZoom: (delta: number) => {
      sceneRef.current?.adjustZoom(delta);
    },
    resetCamera: () => {
      sceneRef.current?.resetCamera();
    },
  }));

    // Synchronize state updates into Phaser without destroying the WebGL/Canvas instance
    useEffect(() => {
      sceneRef.current?.syncState({
        viewMode,
        timeOfDay,
        houseAssetUrl,
        houseLevel,
        carAssetUrl,
        p1OutfitKey,
        p2OutfitKey,
        placedDecor,
        pet,
        placingDecor,
      });
    }, [
      viewMode,
      timeOfDay,
      houseAssetUrl,
      houseLevel,
      carAssetUrl,
      p1OutfitKey,
      p2OutfitKey,
      placedDecor,
      pet,
      placingDecor,
    ]);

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

      const proxyCallbacks: SceneCallbacks = {
        onLocalMove: (x, y, anim) => callbacksRef.current.onLocalMove?.(x, y, anim),
        onInteractDesk: () => callbacksRef.current.onInteractDesk?.(),
        onInteractPet: () => callbacksRef.current.onInteractPet?.(),
        onInteractGym: () => callbacksRef.current.onInteractGym?.(),
        onInteractGarage: () => callbacksRef.current.onInteractGarage?.(),
        onEnterInterior: () => callbacksRef.current.onEnterInterior?.(),
        onPlaceDecorTile: (id, gx, gy) => callbacksRef.current.onPlaceDecorTile?.(id, gx, gy),
        onSelectPlacedDecor: (inv) => callbacksRef.current.onSelectPlacedDecor?.(inv),
      };

      const initialConfig: SceneConfigData = {
        callbacks: proxyCallbacks,
        viewMode,
        timeOfDay,
        houseAssetUrl,
        houseLevel,
        carAssetUrl,
        p1OutfitKey,
        p2OutfitKey,
        placedDecor,
        pet,
        placingDecor,
      };

      scene.init(initialConfig);

      const game = new Phaser.Game(config);
      gameRef.current = game;

      game.events.once("ready", () => {
        scene.syncState(initialConfig);
      });

      return () => {
        if (gameRef.current) {
          gameRef.current.destroy(true);
          gameRef.current = null;
          sceneRef.current = null;
        }
      };
      // Run once on mount and destroy cleanly on unmount
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

  return (
    <div className="relative w-full h-full overflow-hidden select-none">
      <div ref={parentRef} className="w-full h-full" />
    </div>
  );
}
