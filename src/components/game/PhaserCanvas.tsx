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
import { PositionSync, ChatMessage, StickyNoteResponse } from "@/types/interaction";
import { CoupleInventoryResponse } from "@/types/inventory";
import { PetResponse } from "@/types/pet";

export interface PhaserCanvasHandle {
  updatePartnerPosition: (data: PositionSync) => void;
  showSpeechBubble: (chat: ChatMessage) => void;
  playGoldRewardFx: (goldAmount: number) => void;
  playPetCareFx: (mode: "feed" | "drink") => void;
  adjustZoom: (delta: number) => void;
  resetCamera: () => void;
}

export interface PhaserCanvasProps extends SceneCallbacks {
  canvasRef?: RefObject<PhaserCanvasHandle | null>;
  viewMode: WorldViewMode;
  timeOfDay: TimeOfDay;
  currentFloor: number;
  houseAssetUrl: string;
  houseLevel: number;
  carAssetUrl: string | null;
  p1OutfitKey: string;
  p2OutfitKey: string;
  placedDecor: CoupleInventoryResponse[];
  notes: StickyNoteResponse[];
  pet: PetResponse | null;
  placingDecor: CoupleInventoryResponse | null;
}

export default function PhaserCanvas({
  canvasRef,
  onLocalMove,
  onInteractDesk,
  onInteractNotes,
  onInteractPet,
  onInteractBed,
  onInteractSofa,
  onInteractCar,
  onCoupleHeart,
  onEnterInterior,
  onPlaceDecorTile,
  onSelectPlacedDecor,
  viewMode,
  timeOfDay,
  currentFloor,
  houseAssetUrl,
  houseLevel,
  carAssetUrl,
  p1OutfitKey,
  p2OutfitKey,
  placedDecor,
  notes,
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
    onInteractNotes,
    onInteractPet,
    onInteractBed,
    onInteractSofa,
    onInteractCar,
    onCoupleHeart,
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
    playGoldRewardFx: (goldAmount: number) => {
      sceneRef.current?.playGoldRewardFx(goldAmount);
    },
    playPetCareFx: (mode: "feed" | "drink") => {
      sceneRef.current?.playPetCareFx(mode);
    },
    adjustZoom: (delta: number) => {
      sceneRef.current?.adjustZoom(delta);
    },
    resetCamera: () => {
      sceneRef.current?.resetCamera();
    },
  }));

  useEffect(() => {
    sceneRef.current?.syncState({
      viewMode,
      timeOfDay,
      currentFloor,
      houseAssetUrl,
      houseLevel,
      carAssetUrl,
      p1OutfitKey,
      p2OutfitKey,
      placedDecor,
      notes,
      pet,
      placingDecor,
    });
  }, [
    viewMode,
    timeOfDay,
    currentFloor,
    houseAssetUrl,
    houseLevel,
    carAssetUrl,
    p1OutfitKey,
    p2OutfitKey,
    placedDecor,
    notes,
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
      onInteractNotes: () => callbacksRef.current.onInteractNotes?.(),
      onInteractPet: () => callbacksRef.current.onInteractPet?.(),
      onInteractBed: () => callbacksRef.current.onInteractBed?.(),
      onInteractSofa: () => callbacksRef.current.onInteractSofa?.(),
      onInteractCar: () => callbacksRef.current.onInteractCar?.(),
      onCoupleHeart: () => callbacksRef.current.onCoupleHeart?.(),
      onEnterInterior: () => callbacksRef.current.onEnterInterior?.(),
      onPlaceDecorTile: (id, gx, gy) => callbacksRef.current.onPlaceDecorTile?.(id, gx, gy),
      onSelectPlacedDecor: (inv) => callbacksRef.current.onSelectPlacedDecor?.(inv),
    };

    const initialConfig: SceneConfigData = {
      callbacks: proxyCallbacks,
      viewMode,
      timeOfDay,
      currentFloor,
      houseAssetUrl,
      houseLevel,
      carAssetUrl,
      p1OutfitKey,
      p2OutfitKey,
      placedDecor,
      notes,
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="relative w-full h-full overflow-hidden select-none">
      <div ref={parentRef} className="w-full h-full" />
    </div>
  );
}
