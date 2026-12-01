import * as Phaser from "phaser";
import { PositionSync, ChatMessage } from "@/types/interaction";
import { CoupleInventoryResponse } from "@/types/inventory";
import { PetResponse } from "@/types/pet";
import {
  WorldViewMode,
  TimeOfDay,
  mapAssetUrlToKey,
} from "@/types/game";

export type { WorldViewMode, TimeOfDay };

export interface SceneCallbacks {
  onLocalMove?: (x: number, y: number, anim: string) => void;
  onInteractDesk?: () => void;
  onInteractPet?: () => void;
  onInteractGym?: () => void;
  onInteractGarage?: () => void;
  onEnterInterior?: () => void;
  onPlaceDecorTile?: (inventoryId: number, gridX: number, gridY: number) => void;
  onSelectPlacedDecor?: (inv: CoupleInventoryResponse) => void;
}

export interface SceneConfigData {
  callbacks?: SceneCallbacks;
  viewMode?: WorldViewMode;
  timeOfDay?: TimeOfDay;
  houseAssetUrl?: string;
  houseLevel?: number;
  carAssetUrl?: string | null;
  p1OutfitKey?: string;
  p2OutfitKey?: string;
  placedDecor?: CoupleInventoryResponse[];
  pet?: PetResponse | null;
  placingDecor?: CoupleInventoryResponse | null;
}

const HOUSE_ASSETS = [
  "house_lv1_cottage_cozy",
  "house_lv1_cottage_classic",
  "house_lv2_suburban_garden",
  "house_lv3_eco_villa_modern",
  "house_lv3_villa_classic",
  "house_lv4_mansion_classic",
  "house_lv4_mansion_modern",
];

const VEHICLE_ASSETS = [
  "moto_lv1_underbone_red",
  "moto_lv2_scooter_cream",
  "car_lv1_hatchback_red",
  "car_lv2_suv_navy",
  "car_lv3_sedan_white",
  "car_lv4_sport_yellow",
  "car_vinfast_vf_red",
  "car_mercedes_sedan_gray",
  "car_bmw_coupe_navy",
  "car_aston_martin_silver",
];

const DECOR_ASSETS = [
  "bed_queen_pastel",
  "bookshelf_wall",
  "desk_dual_monitor_dev",
  "fridge_pastel_cream",
  "kitchen_counter_stove",
  "lamp_floor_wood",
  "painting_landscape",
  "plant_fiddle_leaf_fig",
  "plant_monstera",
  "rug_fluffy_cream_01",
  "rug_fluffy_cream_02",
  "sofa_beige_cozy",
  "stairs_spiral_modern",
  "stairs_wood_glass",
];

const OUTFIT_KEYS = [
  "home_casual",
  "sport_active",
  "work_smart",
  "party_date",
  "ao_dai",
  "outdoor",
  "lunar",
  "retro",
];

export class IsometricScene extends Phaser.Scene {
  private callbacks?: SceneCallbacks;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasdKeys!: { [key: string]: Phaser.Input.Keyboard.Key };

  // Dynamic Scene State
  private viewMode: WorldViewMode = "exterior";
  private timeOfDay: TimeOfDay = "sunset";
  private houseAssetUrl: string = "/assets/houses/house_lv1_cottage_cozy.png";
  private houseLevel: number = 1;
  private carAssetUrl: string | null = "/assets/vehicles/moto_lv1_underbone_red.png";
  private p1OutfitKey: string = "home_casual";
  private p2OutfitKey: string = "home_casual";
  private placedDecor: CoupleInventoryResponse[] = [];
  private pet: PetResponse | null = null;
  private placingDecor: CoupleInventoryResponse | null = null;
  private isReady = false;

  // Scene Layers & Objects
  private skyLayer!: Phaser.GameObjects.Container;
  private worldLayer!: Phaser.GameObjects.Container;
  private ambientParticles: Phaser.GameObjects.Arc[] = [];
  private player1!: Phaser.GameObjects.Container;
  private player2!: Phaser.GameObjects.Container;
  private ghostContainer?: Phaser.GameObjects.Container;
  private ghostHighlight?: Phaser.GameObjects.Graphics;

  // Coordinate System
  private tileW = 68;
  private tileH = 34;
  private originX = 560;
  private originY = 200;

  // Character Grid Coordinates (well-spaced so nameplates never overlap)
  private p1Grid = { x: 3.6, y: 8.6 };
  private p2TargetGrid = { x: 6.4, y: 8.6 };
  private p1Screen = { x: 0, y: 0 };
  private p2Screen = { x: 0, y: 0 };
  private walkStep = 0;

  // Proximity UI
  private proximityTooltip?: Phaser.GameObjects.Container;
  private currentProximity: string | null = null;

  constructor() {
    super({ key: "IsometricScene" });
  }

  init(data?: SceneConfigData) {
    if (!data) return;
    if (data.callbacks) this.callbacks = data.callbacks;
    if (data.viewMode) this.viewMode = data.viewMode;
    if (data.timeOfDay) this.timeOfDay = data.timeOfDay;
    if (data.houseAssetUrl) this.houseAssetUrl = data.houseAssetUrl;
    if (data.houseLevel) this.houseLevel = data.houseLevel;
    if (data.carAssetUrl !== undefined) this.carAssetUrl = data.carAssetUrl;
    if (data.p1OutfitKey) this.p1OutfitKey = data.p1OutfitKey;
    if (data.p2OutfitKey) this.p2OutfitKey = data.p2OutfitKey;
    if (data.placedDecor) this.placedDecor = data.placedDecor;
    if (data.pet !== undefined) this.pet = data.pet;
    if (data.placingDecor !== undefined) this.placingDecor = data.placingDecor;
  }

  preload() {
    for (const key of HOUSE_ASSETS) {
      this.load.image(key, `/assets/houses/${key}.png`);
    }
    for (const key of VEHICLE_ASSETS) {
      this.load.image(key, `/assets/vehicles/${key}.png`);
    }
    for (const key of DECOR_ASSETS) {
      this.load.image(key, `/assets/decor/${key}.png`);
    }
    for (const key of OUTFIT_KEYS) {
      this.load.image(`alex_${key}`, `/assets/characters/alex_${key}.png`);
      this.load.image(`sam_${key}`, `/assets/characters/sam_${key}.png`);
    }
  }

  create() {
    this.isReady = true;
    this.skyLayer = this.add.container(0, 0).setDepth(-500);
    this.worldLayer = this.add.container(0, 0).setDepth(0);

    // Ghost placement preview for Interior Decor mode
    this.ghostHighlight = this.add.graphics().setDepth(95).setVisible(false);
    this.ghostContainer = this.add.container(0, 0).setDepth(120).setVisible(false);

    // Characters
    this.player1 = this.createCharacterEntity("alex", "Alex (Bạn)", this.p1OutfitKey, 0x38bdf8);
    this.player2 = this.createCharacterEntity("sam", "Sam (Người Ấy)", this.p2OutfitKey, 0xf472b6);

    // Proximity Tooltip
    this.proximityTooltip = this.createProximityTooltip();
    this.proximityTooltip.setVisible(false);

    // Center & Render Scene
    this.centerScene(this.scale.width, this.scale.height);
    this.renderSkyBackdrop();
    this.renderWorld();
    this.syncCharacterPositions();

    // Keyboard Input
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.wasdKeys = this.input.keyboard.addKeys("W,A,S,D,E,SPACE") as {
        [key: string]: Phaser.Input.Keyboard.Key;
      };
    }

    this.input.keyboard?.on("keydown-E", () => this.triggerInteraction());
    this.input.keyboard?.on("keydown-SPACE", () => this.triggerInteraction());

    // Wheel Zoom (0.65x to 1.5x)
    this.input.on(
      "wheel",
      (
        _pointer: Phaser.Input.Pointer,
        _currentlyOver: unknown,
        _deltaX: number,
        deltaY: number
      ) => {
        const cam = this.cameras.main;
        const nextZoom = Phaser.Math.Clamp(cam.zoom - deltaY * 0.0007, 0.65, 1.45);
        cam.setZoom(nextZoom);
      }
    );

    // Hover Preview for Decor Placement
    this.input.on("pointermove", (pointer: Phaser.Input.Pointer) => {
      if (this.viewMode !== "interior" || !this.placingDecor) {
        this.ghostHighlight?.setVisible(false);
        this.ghostContainer?.setVisible(false);
        return;
      }
      const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      const grid = this.fromIso(worldPt.x, worldPt.y);
      const gx = Math.round(grid.x);
      const gy = Math.round(grid.y);

      if (gx >= 0 && gx <= 9 && gy >= 0 && gy <= 9) {
        this.updateDecorPlacementPreview(gx, gy);
      } else {
        this.ghostHighlight?.setVisible(false);
        this.ghostContainer?.setVisible(false);
      }
    });

    // Click to Place Decor OR Walk
    this.input.on("pointerdown", (pointer: Phaser.Input.Pointer) => {
      if (pointer.y < 70) return;
      const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      const grid = this.fromIso(worldPt.x, worldPt.y);

      // Decor Placement Mode in Interior
      if (this.viewMode === "interior" && this.placingDecor) {
        const gx = Math.round(grid.x);
        const gy = Math.round(grid.y);
        if (gx >= 0 && gx <= 9 && gy >= 0 && gy <= 9) {
          this.callbacks?.onPlaceDecorTile?.(this.placingDecor.id, gx, gy);
        }
        return;
      }

      // Walk to clicked tile
      const minBound = this.viewMode === "exterior" ? -2.2 : 0.6;
      const maxBound = this.viewMode === "exterior" ? 10.8 : 9.4;

      if (
        grid.x >= minBound &&
        grid.x <= maxBound &&
        grid.y >= minBound &&
        grid.y <= maxBound
      ) {
        this.p1Grid = {
          x: Phaser.Math.Clamp(Number(grid.x.toFixed(1)), minBound, maxBound),
          y: Phaser.Math.Clamp(Number(grid.y.toFixed(1)), minBound, maxBound),
        };
        const iso = this.toIso(this.p1Grid.x, this.p1Grid.y);
        this.player1.setPosition(iso.x, iso.y);
        this.player1.setDepth(this.p1Grid.x + this.p1Grid.y + 30);
        this.callbacks?.onLocalMove?.(this.p1Grid.x, this.p1Grid.y, "walk");
        this.checkProximityTriggers(this.p1Grid.x, this.p1Grid.y);
      }
    });

    this.scale.on("resize", (gameSize: Phaser.Structs.Size) => {
      this.centerScene(gameSize.width, gameSize.height);
      this.renderSkyBackdrop();
      this.renderWorld();
      this.syncCharacterPositions();
    });
  }

  // --- PUBLIC STATE RECONCILIATION METHODS ---

  public syncState(next: Partial<SceneConfigData>) {
    let needsWorldRebuild = false;
    let needsSkyRebuild = false;
    let needsOutfitUpdate = false;

    if (next.viewMode && next.viewMode !== this.viewMode) {
      this.viewMode = next.viewMode;
      needsWorldRebuild = true;
      // Place characters smoothly spaced in the visible courtyard or room center
      this.p1Grid = this.viewMode === "exterior" ? { x: 3.6, y: 8.6 } : { x: 3.8, y: 6.4 };
      this.p2TargetGrid = this.viewMode === "exterior" ? { x: 6.4, y: 8.6 } : { x: 6.6, y: 6.4 };
    }
    if (next.timeOfDay && next.timeOfDay !== this.timeOfDay) {
      this.timeOfDay = next.timeOfDay;
      needsSkyRebuild = true;
      needsWorldRebuild = true;
    }
    if (next.houseAssetUrl && next.houseAssetUrl !== this.houseAssetUrl) {
      this.houseAssetUrl = next.houseAssetUrl;
      needsWorldRebuild = true;
    }
    if (next.houseLevel && next.houseLevel !== this.houseLevel) {
      this.houseLevel = next.houseLevel;
      needsWorldRebuild = true;
    }
    if (next.carAssetUrl !== undefined && next.carAssetUrl !== this.carAssetUrl) {
      this.carAssetUrl = next.carAssetUrl;
      needsWorldRebuild = true;
    }
    if (next.placedDecor && next.placedDecor !== this.placedDecor) {
      this.placedDecor = next.placedDecor;
      needsWorldRebuild = true;
    }
    if (next.pet !== undefined && next.pet !== this.pet) {
      this.pet = next.pet;
      needsWorldRebuild = true;
    }
    if (next.placingDecor !== undefined) {
      this.placingDecor = next.placingDecor;
      if (!this.placingDecor && this.isReady) {
        this.ghostHighlight?.setVisible(false);
        this.ghostContainer?.setVisible(false);
      }
    }
    if (next.p1OutfitKey && next.p1OutfitKey !== this.p1OutfitKey) {
      this.p1OutfitKey = next.p1OutfitKey;
      needsOutfitUpdate = true;
    }
    if (next.p2OutfitKey && next.p2OutfitKey !== this.p2OutfitKey) {
      this.p2OutfitKey = next.p2OutfitKey;
      needsOutfitUpdate = true;
    }

    if (!this.isReady) return;

    if (needsSkyRebuild) this.renderSkyBackdrop();
    if (needsWorldRebuild) {
      this.renderWorld();
      this.syncCharacterPositions();
    }
    if (needsOutfitUpdate) {
      this.updateCharacterTexture(this.player1, "alex", this.p1OutfitKey);
      this.updateCharacterTexture(this.player2, "sam", this.p2OutfitKey);
    }
  }

  public adjustZoom(delta: number) {
    if (!this.isReady) return;
    const cam = this.cameras.main;
    cam.setZoom(Phaser.Math.Clamp(cam.zoom + delta, 0.65, 1.45));
  }

  public resetCamera() {
    if (!this.isReady) return;
    this.cameras.main.setZoom(1);
    this.centerScene(this.scale.width, this.scale.height);
  }

  // --- LAYOUT & CAMERA CENTERING ---

  private centerScene(w: number, h: number) {
    this.originX = Math.round(w / 2);
    this.originY = Math.max(150, Math.round(h * 0.25));
    this.cameras.main.centerOn(this.originX, this.originY + 145);
  }

  private syncCharacterPositions() {
    if (!this.player1 || !this.player2) return;
    const p1Iso = this.toIso(this.p1Grid.x, this.p1Grid.y);
    this.player1.setPosition(p1Iso.x, p1Iso.y);
    this.player1.setDepth(this.p1Grid.x + this.p1Grid.y + 30);
    this.p1Screen = { x: p1Iso.x, y: p1Iso.y };

    const p2Iso = this.toIso(this.p2TargetGrid.x, this.p2TargetGrid.y);
    this.player2.setPosition(p2Iso.x, p2Iso.y);
    this.player2.setDepth(this.p2TargetGrid.x + this.p2TargetGrid.y + 30);
    this.p2Screen = { x: p2Iso.x, y: p2Iso.y };
  }

  // --- ATMOSPHERIC SKY & STARS / CLOUDS ---

  private renderSkyBackdrop() {
    this.skyLayer.removeAll(true);
    this.ambientParticles = [];

    const w = Math.max(this.scale.width, 1920);
    const h = Math.max(this.scale.height, 1200);
    const cx = this.originX;
    const cy = this.originY + 140;

    const g = this.add.graphics();
    // Silky smooth 48-step atmospheric sky gradient
    const topCol =
      this.timeOfDay === "day"
        ? Phaser.Display.Color.ValueToColor(0x0284c7)
        : this.timeOfDay === "sunset"
        ? Phaser.Display.Color.ValueToColor(0x1e1b4b)
        : Phaser.Display.Color.ValueToColor(0x030712);
    const midCol =
      this.timeOfDay === "day"
        ? Phaser.Display.Color.ValueToColor(0x38bdf8)
        : this.timeOfDay === "sunset"
        ? Phaser.Display.Color.ValueToColor(0x831843)
        : Phaser.Display.Color.ValueToColor(0x0f172a);
    const botCol =
      this.timeOfDay === "day"
        ? Phaser.Display.Color.ValueToColor(0xbae6fd)
        : this.timeOfDay === "sunset"
        ? Phaser.Display.Color.ValueToColor(0xd97706)
        : Phaser.Display.Color.ValueToColor(0x1e1b4b);

    const steps = 48;
    const totalH = h * 1.4;
    const bandH = totalH / steps;
    const startY = cy - h * 0.7;
    for (let i = 0; i < steps; i++) {
      const t = i / (steps - 1);
      const colObj =
        t < 0.5
          ? Phaser.Display.Color.Interpolate.ColorWithColor(topCol, midCol, 100, t * 200)
          : Phaser.Display.Color.Interpolate.ColorWithColor(midCol, botCol, 100, (t - 0.5) * 200);
      const hex = Phaser.Display.Color.GetColor(colObj.r, colObj.g, colObj.b);
      g.fillStyle(hex, 1);
      g.fillRect(cx - w, startY + i * bandH, w * 2, bandH + 2);
    }

    // Celestial Sun or Moon Glow
    if (this.timeOfDay === "day") {
      g.fillStyle(0xfef08a, 0.25);
      g.fillCircle(cx + 340, cy - 230, 85);
      g.fillStyle(0xfef9c3, 0.9);
      g.fillCircle(cx + 340, cy - 230, 38);
    } else if (this.timeOfDay === "sunset") {
      g.fillStyle(0xfb923c, 0.25);
      g.fillCircle(cx + 310, cy - 160, 110);
      g.fillStyle(0xfdba74, 0.85);
      g.fillCircle(cx + 310, cy - 160, 44);
    } else {
      g.fillStyle(0xe2e8f0, 0.16);
      g.fillCircle(cx - 320, cy - 220, 72);
      g.fillStyle(0xf8fafc, 0.95);
      g.fillCircle(cx - 320, cy - 220, 32);
    }

    this.skyLayer.add(g);

    // Floating Soft Clouds (day/sunset) or Twinkling Stars (night)
    if (this.timeOfDay === "night") {
      for (let i = 0; i < 45; i++) {
        const sx = cx + Phaser.Math.Between(-750, 750);
        const sy = cy + Phaser.Math.Between(-420, 220);
        const star = this.add.circle(sx, sy, Phaser.Math.FloatBetween(1, 2.3), 0xfef9c3, 0.75);
        this.tweens.add({
          targets: star,
          alpha: { from: 0.2, to: 1 },
          duration: Phaser.Math.Between(1200, 2800),
          yoyo: true,
          repeat: -1,
        });
        this.skyLayer.add(star);
      }
    } else {
      const cloudAlpha = this.timeOfDay === "day" ? 0.55 : 0.22;
      const cloudPositions = [
        { x: cx - 420, y: cy - 210, s: 1.1 },
        { x: cx + 160, y: cy - 250, s: 0.9 },
        { x: cx - 120, y: cy - 270, s: 0.8 },
        { x: cx + 440, y: cy - 160, s: 1.0 },
      ];
      for (const c of cloudPositions) {
        const cloud = this.add.graphics();
        cloud.fillStyle(0xffffff, cloudAlpha);
        cloud.fillEllipse(c.x, c.y, 110 * c.s, 36 * c.s);
        cloud.fillEllipse(c.x - 32 * c.s, c.y + 8, 65 * c.s, 28 * c.s);
        cloud.fillEllipse(c.x + 35 * c.s, c.y + 6, 70 * c.s, 28 * c.s);
        this.tweens.add({
          targets: cloud,
          x: "+=28",
          duration: 7000,
          yoyo: true,
          repeat: -1,
          ease: "Sine.easeInOut",
        });
        this.skyLayer.add(cloud);
      }
    }
  }

  // --- WORLD RENDERER (EXTERIOR ESTATE VS INTERIOR ROOM) ---

  private renderWorld() {
    this.worldLayer.removeAll(true);
    this.ambientParticles = [];

    if (this.viewMode === "exterior") {
      this.renderExteriorEstate();
    } else {
      this.renderInteriorRoom();
    }

    // Subtle fireflies / glowing motes in sunset/night
    if (this.timeOfDay !== "day") {
      const centerIso = this.toIso(5, 5);
      for (let i = 0; i < 16; i++) {
        const fx = centerIso.x + Phaser.Math.Between(-280, 280);
        const fy = centerIso.y + Phaser.Math.Between(-150, 180);
        const mote = this.add.circle(fx, fy, 2.2, 0xfef08a, 0.75).setDepth(200);
        this.tweens.add({
          targets: mote,
          y: fy - Phaser.Math.Between(18, 42),
          x: fx + Phaser.Math.Between(-16, 16),
          alpha: { from: 0.15, to: 0.9 },
          duration: Phaser.Math.Between(2200, 4200),
          yoyo: true,
          repeat: -1,
          ease: "Sine.easeInOut",
        });
        this.worldLayer.add(mote);
        this.ambientParticles.push(mote);
      }
    }
  }

  // --- MODE 1: EXTERIOR SCENIC ISLAND + REAL HOUSE PNG + REAL VEHICLE PNG ---

  private renderExteriorEstate() {
    // 1. Floating Earth-Edge Isometric Island Base (-2 to 11)
    this.drawIsometricIslandBase(-2, 11, -2, 11, true);

    // 2. Real Transparent PNG House centered neatly on plot
    const houseKey = mapAssetUrlToKey(this.houseAssetUrl) || "house_lv1_cottage_cozy";
    const houseCenter = this.toIso(4.0, 3.6);

    // Soft ambient shadow under the house island
    const shadowG = this.add.graphics().setDepth(2);
    shadowG.fillStyle(0x000000, 0.25);
    shadowG.fillEllipse(houseCenter.x, houseCenter.y + 72, 420, 150);
    this.worldLayer.add(shadowG);

    if (this.textures.exists(houseKey)) {
      const houseImg = this.add.image(houseCenter.x, houseCenter.y + 42, houseKey);
      houseImg.setOrigin(0.5, 0.78);

      // Scale gracefully by house tier so Lv1 cottages feel cozy and Lv4 mansions feel grand
      const targetWidth =
        this.houseLevel >= 4 ? 575 : this.houseLevel === 3 ? 535 : this.houseLevel === 2 ? 495 : 435;
      const scale = targetWidth / houseImg.width;
      houseImg.setScale(scale);
      houseImg.setDepth(12);

      // Click house to step inside!
      houseImg.setInteractive({ useHandCursor: true });
      houseImg.on("pointerdown", (pointer: Phaser.Input.Pointer) => {
        // Ignore right clicks or if pointer was actually near bottom edge yard
        if (pointer.rightButtonDown()) return;
        this.callbacks?.onEnterInterior?.();
      });

      this.worldLayer.add(houseImg);
    }

    // 3. Parked Active Vehicle on Right Driveway Apron
    const carKey = mapAssetUrlToKey(this.carAssetUrl);
    if (carKey && this.textures.exists(carKey)) {
      const carIso = this.toIso(8.8, 6.2);

      // Driveway pad highlight
      const padG = this.add.graphics().setDepth(3);
      padG.fillStyle(0x334155, 0.88);
      this.fillIsoDiamond(padG, carIso.x, carIso.y - 14, 150, 75);
      padG.lineStyle(2, 0x94a3b8, 0.45);
      this.strokeIsoDiamond(padG, carIso.x, carIso.y - 14, 150, 75);
      this.worldLayer.add(padG);

      const carImg = this.add.image(carIso.x, carIso.y + 12, carKey);
      carImg.setOrigin(0.5, 0.85);
      const isMoto = carKey.startsWith("moto_");
      const targetCarWidth = isMoto ? 82 : 148;
      carImg.setScale(targetCarWidth / carImg.width);
      carImg.setDepth(20);
      carImg.setInteractive({ useHandCursor: true });
      carImg.on("pointerdown", () => this.callbacks?.onInteractGarage?.());
      this.worldLayer.add(carImg);
    }

    // 4. Outdoor Pet Dragon Nest on Left Garden Lawn
    this.drawGardenPetCorner(1.2, 8.0);

    // 5. Floating action pill above/beside roof so characters never cover it
    this.createWorldPill(
      houseCenter.x + 175,
      houseCenter.y - 165,
      "🛋️ Vào Trong Phòng",
      0xec4899,
      () => this.callbacks?.onEnterInterior?.()
    );
  }

  // --- MODE 2: COZY INTERIOR ROOM + ALL PLACED REAL FURNITURE PNGS ---

  private renderInteriorRoom() {
    // 1. Floating Hardwood Room Platform (0..9 x 0..9)
    const g = this.add.graphics().setDepth(0);

    // Thick Isometric Foundation Trim
    const cLeft = this.toIso(0, 10);
    const cBottom = this.toIso(10, 10);
    const cRight = this.toIso(10, 0);
    const slabDepth = 20;

    g.fillStyle(0x451a03, 1);
    g.beginPath();
    g.moveTo(cLeft.x, cLeft.y);
    g.lineTo(cBottom.x, cBottom.y);
    g.lineTo(cBottom.x, cBottom.y + slabDepth);
    g.lineTo(cLeft.x, cLeft.y + slabDepth);
    g.closePath();
    g.fillPath();

    g.fillStyle(0x78350f, 1);
    g.beginPath();
    g.moveTo(cBottom.x, cBottom.y);
    g.lineTo(cRight.x, cRight.y);
    g.lineTo(cRight.x, cRight.y + slabDepth);
    g.lineTo(cBottom.x, cBottom.y + slabDepth);
    g.closePath();
    g.fillPath();

    // Warm Oak Parquet Floor Tiles
    for (let x = 0; x < 10; x++) {
      for (let y = 0; y < 10; y++) {
        const iso = this.toIso(x, y);
        const isEven = (x + y) % 2 === 0;
        g.fillStyle(isEven ? 0xd99b52 : 0xc68642, 1);
        this.fillIsoDiamond(g, iso.x, iso.y, this.tileW, this.tileH);
        g.lineStyle(1, 0x92400e, 0.28);
        this.strokeIsoDiamond(g, iso.x, iso.y, this.tileW, this.tileH);
      }
    }

    // Back Walls (Cream & Warm Walnut Wainscoting)
    const wallH = 148;
    const cTop = this.toIso(0, 0);

    // Left Back Wall (X=0, Y=0..10)
    g.fillStyle(0xfef3c7, 1);
    g.beginPath();
    g.moveTo(cTop.x, cTop.y);
    g.lineTo(cLeft.x, cLeft.y);
    g.lineTo(cLeft.x, cLeft.y - wallH);
    g.lineTo(cTop.x, cTop.y - wallH);
    g.closePath();
    g.fillPath();
    // Wainscoting Wood Trim
    g.fillStyle(0x92400e, 0.9);
    g.beginPath();
    g.moveTo(cTop.x, cTop.y);
    g.lineTo(cLeft.x, cLeft.y);
    g.lineTo(cLeft.x, cLeft.y - 36);
    g.lineTo(cTop.x, cTop.y - 36);
    g.closePath();
    g.fillPath();

    // Right Back Wall (Y=0, X=0..10)
    g.fillStyle(0xfffbeb, 1);
    g.beginPath();
    g.moveTo(cTop.x, cTop.y);
    g.lineTo(cRight.x, cRight.y);
    g.lineTo(cRight.x, cRight.y - wallH);
    g.lineTo(cTop.x, cTop.y - wallH);
    g.closePath();
    g.fillPath();
    g.fillStyle(0xb45309, 0.9);
    g.beginPath();
    g.moveTo(cTop.x, cTop.y);
    g.lineTo(cRight.x, cRight.y);
    g.lineTo(cRight.x, cRight.y - 36);
    g.lineTo(cTop.x, cTop.y - 36);
    g.closePath();
    g.fillPath();

    // Panoramic Sunlit Window on Right Back Wall with Wooden Mullions
    const winA = this.toIso(3.5, 0);
    const winB = this.toIso(6.5, 0);
    const winMid = this.toIso(5.0, 0);
    const winColor = this.timeOfDay === "night" ? 0x1e293b : this.timeOfDay === "sunset" ? 0xfdba74 : 0xbae6fd;
    g.fillStyle(winColor, 0.95);
    g.beginPath();
    g.moveTo(winA.x, winA.y - 44);
    g.lineTo(winB.x, winB.y - 44);
    g.lineTo(winB.x, winB.y - 122);
    g.lineTo(winA.x, winA.y - 122);
    g.closePath();
    g.fillPath();
    g.lineStyle(4, 0x78350f, 1);
    g.strokePath();
    // Window cross mullions
    g.lineStyle(2.5, 0x78350f, 0.9);
    g.lineBetween(winMid.x, winMid.y - 44, winMid.x, winMid.y - 122);
    g.lineBetween(winA.x, winA.y - 83, winB.x, winB.y - 83);

    // Warm Sunlight Shaft onto Floor (Day & Sunset)
    if (this.timeOfDay !== "night") {
      g.fillStyle(0xfef08a, this.timeOfDay === "sunset" ? 0.16 : 0.11);
      g.beginPath();
      g.moveTo(winA.x, winA.y);
      g.lineTo(winB.x, winB.y);
      const beamB = this.toIso(6.5, 3.8);
      const beamA = this.toIso(3.5, 3.8);
      g.lineTo(beamB.x, beamB.y);
      g.lineTo(beamA.x, beamA.y);
      g.closePath();
      g.fillPath();
    }

    this.worldLayer.add(g);

    // Fairy string lights along right wall top
    for (let i = 1; i <= 9; i++) {
      const p = this.toIso(i, 0);
      const bulb = this.add.circle(p.x, p.y - wallH + 12 + Math.sin(i) * 4, 3, 0xfef08a).setDepth(6);
      this.tweens.add({
        targets: bulb,
        alpha: { from: 0.45, to: 1 },
        duration: 1100 + i * 160,
        yoyo: true,
        repeat: -1,
      });
      this.worldLayer.add(bulb);
    }

    // 2. Render ALL Placed Decor Items from PostgreSQL (`couple_inventory`)
    for (const inv of this.placedDecor) {
      if (inv.item.type !== "DECOR") continue;
      if (inv.gridX === null || inv.gridY === null) continue;
      this.renderPlacedFurniture(inv);
    }

    // 3. Render Interior Pet Nest Corner at (8, 8)
    this.drawGardenPetCorner(8.2, 8.2);
  }

  private renderPlacedFurniture(inv: CoupleInventoryResponse) {
    const gx = inv.gridX ?? 5;
    const gy = inv.gridY ?? 5;
    const key = mapAssetUrlToKey(inv.item.assetUrl);
    const iso = this.toIso(gx, gy);

    if (!key || !this.textures.exists(key)) return;

    const img = this.add.image(iso.x, iso.y + 18, key);
    img.setOrigin(0.5, 0.82);

    // Choose harmonious isometric scale per furniture category
    const isRug = key.startsWith("rug_");
    const isSmallProp = key.startsWith("lamp_") || key.startsWith("plant_") || key.startsWith("painting_");
    const isStairs = key.startsWith("stairs_");
    const targetW = isRug ? 150 : isStairs ? 155 : isSmallProp ? 78 : 138;

    img.setScale(targetW / img.width);
    // Rugs render directly over the floor beneath everything else
    img.setDepth(isRug ? 1.5 : gx + gy + 10);

    // Warm light halo for Floor Lamp
    if (key.includes("lamp")) {
      const halo = this.add
        .circle(iso.x, iso.y - 36, 48, 0xfef08a, this.timeOfDay === "night" ? 0.28 : 0.12)
        .setDepth(isRug ? 1 : gx + gy + 9);
      this.worldLayer.add(halo);
    }

    img.setInteractive({ useHandCursor: true });
    img.on("pointerdown", () => {
      if (this.placingDecor) return;
      if (key.includes("desk")) {
        this.callbacks?.onInteractDesk?.();
      } else {
        this.callbacks?.onSelectPlacedDecor?.(inv);
      }
    });

    this.worldLayer.add(img);
  }

  private updateDecorPlacementPreview(gx: number, gy: number) {
    if (!this.placingDecor || !this.ghostHighlight || !this.ghostContainer) return;
    const iso = this.toIso(gx, gy);

    this.ghostHighlight.clear();
    this.ghostHighlight.fillStyle(0x10b981, 0.35);
    this.fillIsoDiamond(this.ghostHighlight, iso.x, iso.y, this.tileW, this.tileH);
    this.ghostHighlight.lineStyle(2, 0x34d399, 0.95);
    this.strokeIsoDiamond(this.ghostHighlight, iso.x, iso.y, this.tileW, this.tileH);
    this.ghostHighlight.setVisible(true);

    this.ghostContainer.removeAll(true);
    const key = mapAssetUrlToKey(this.placingDecor.item.assetUrl);
    if (key && this.textures.exists(key)) {
      const preview = this.add.image(iso.x, iso.y + 18, key);
      preview.setOrigin(0.5, 0.82);
      const isRug = key.startsWith("rug_");
      const isSmall = key.startsWith("lamp_") || key.startsWith("plant_") || key.startsWith("painting_");
      const targetW = isRug ? 150 : isSmall ? 78 : 138;
      preview.setScale(targetW / preview.width);
      preview.setAlpha(0.72);
      this.ghostContainer.add(preview);
    }
    this.ghostContainer.setVisible(true);
  }

  // --- HELPER SCENERY & PET ---

  private drawIsometricIslandBase(minX: number, maxX: number, minY: number, maxY: number, withGardenPath: boolean) {
    const g = this.add.graphics().setDepth(0);

    // Cliff Depth underneath Island
    const leftC = this.toIso(minX, maxY + 1);
    const bottomC = this.toIso(maxX + 1, maxY + 1);
    const rightC = this.toIso(maxX + 1, minY);
    const cliffH = 28;

    g.fillStyle(0x4a3525, 1);
    g.beginPath();
    g.moveTo(leftC.x, leftC.y);
    g.lineTo(bottomC.x, bottomC.y);
    g.lineTo(bottomC.x, bottomC.y + cliffH);
    g.lineTo(leftC.x, leftC.y + cliffH);
    g.closePath();
    g.fillPath();

    g.fillStyle(0x6b4c35, 1);
    g.beginPath();
    g.moveTo(bottomC.x, bottomC.y);
    g.lineTo(rightC.x, rightC.y);
    g.lineTo(rightC.x, rightC.y + cliffH);
    g.lineTo(bottomC.x, bottomC.y + cliffH);
    g.closePath();
    g.fillPath();

    for (let x = minX; x <= maxX; x++) {
      for (let y = minY; y <= maxY; y++) {
        const iso = this.toIso(x, y);
        const isChecker = (x + y) % 2 === 0;
        const grassCol =
          this.timeOfDay === "night"
            ? isChecker
              ? 0x1a4731
              : 0x153a28
            : isChecker
            ? 0x48bb78
            : 0x38a169;
        g.fillStyle(grassCol, 0.96);
        this.fillIsoDiamond(g, iso.x, iso.y, this.tileW + 1, this.tileH + 1);

        if (withGardenPath && x >= 4 && x <= 5 && y >= 7) {
          g.fillStyle(0xcbd5e0, 0.8);
          this.fillIsoDiamond(g, iso.x, iso.y + 3, this.tileW * 0.65, this.tileH * 0.65);
        }
      }
    }

    this.worldLayer.add(g);
  }

  private drawGardenPetCorner(gx: number, gy: number) {
    const iso = this.toIso(gx, gy);
    const cont = this.add.container(iso.x, iso.y + 8).setDepth(gx + gy + 12);

    const g = this.add.graphics();
    g.fillStyle(0x6d28d9, 0.9);
    g.fillEllipse(0, 8, 48, 22);
    g.fillStyle(0xa78bfa, 0.85);
    g.fillEllipse(0, 6, 38, 16);
    cont.add(g);

    const isEgg = !this.pet || this.pet.stage === "EGG";
    const emojiIcon = this.add.text(0, -10, isEgg ? "🥚" : this.pet?.stage === "ADULT" ? "🔥🐉" : "🐲", {
      fontSize: isEgg ? "24px" : "28px",
    });
    emojiIcon.setOrigin(0.5);
    this.tweens.add({
      targets: emojiIcon,
      y: -15,
      duration: 1200,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });

    const label = this.add.text(0, 24, this.pet ? this.pet.name : "Bé Rồng Lửa", {
      fontSize: "10px",
      color: "#ede9fe",
      backgroundColor: "#1e1b4bcc",
      padding: { x: 6, y: 2 },
    });
    label.setOrigin(0.5);

    cont.setSize(60, 50);
    cont.setInteractive({ useHandCursor: true });
    cont.on("pointerdown", () => this.callbacks?.onInteractPet?.());

    cont.add([emojiIcon, label]);
    this.worldLayer.add(cont);
  }

  private createWorldPill(
    x: number,
    y: number,
    label: string,
    accentColor: number,
    onClick: () => void
  ) {
    const c = this.add.container(x, y).setDepth(190);
    const bg = this.add.graphics();
    bg.fillStyle(0x0f172a, 0.88);
    bg.lineStyle(1.5, accentColor, 0.9);
    bg.fillRoundedRect(-80, -13, 160, 26, 13);
    bg.strokeRoundedRect(-80, -13, 160, 26, 13);

    const txt = this.add.text(0, 0, label, {
      fontSize: "10.5px",
      color: "#f8fafc",
      fontStyle: "bold",
    });
    txt.setOrigin(0.5);

    c.setSize(160, 26);
    c.setInteractive({ useHandCursor: true });
    c.on("pointerdown", onClick);
    c.add([bg, txt]);
    this.worldLayer.add(c);
  }

  // --- REAL CHARACTER SPRITES (ALEX & SAM SPLIT CUTOUTS) ---

  private createCharacterEntity(
    id: "alex" | "sam",
    displayName: string,
    outfitKey: string,
    borderColor: number
  ): Phaser.GameObjects.Container {
    const container = this.add.container(0, 0);

    const shadow = this.add.graphics();
    shadow.fillStyle(0x000000, 0.35);
    shadow.fillEllipse(0, 4, 34, 13);
    container.add(shadow);

    const textureKey = `${id}_${outfitKey}`;
    const fallbackKey = `${id}_home_casual`;
    const chosenKey = this.textures.exists(textureKey) ? textureKey : fallbackKey;

    const sprite = this.add.sprite(0, 4, chosenKey);
    sprite.setOrigin(0.5, 0.96);
    sprite.setScale(0.2); // 560px tall source -> crisp ~112px tall character in scene!

    // Gentle idle breathing tween
    this.tweens.add({
      targets: sprite,
      scaleY: 0.205,
      duration: 1300,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });

    container.add(sprite);

    // Nameplate Badge above head
    const badge = this.add.container(0, -112);
    const bg = this.add.graphics();
    bg.fillStyle(0x0f172a, 0.88);
    bg.lineStyle(1.5, borderColor, 0.9);
    bg.fillRoundedRect(-48, -10, 96, 20, 10);
    bg.strokeRoundedRect(-48, -10, 96, 20, 10);

    const txt = this.add.text(0, 0, displayName, {
      fontSize: "10px",
      color: "#f8fafc",
      fontStyle: "bold",
    });
    txt.setOrigin(0.5);
    badge.add([bg, txt]);
    container.add(badge);

    return container;
  }

  private updateCharacterTexture(
    container: Phaser.GameObjects.Container,
    id: "alex" | "sam",
    outfitKey: string
  ) {
    if (!container) return;
    const textureKey = `${id}_${outfitKey}`;
    if (!this.textures.exists(textureKey)) return;
    const sprite = container.list[1] as Phaser.GameObjects.Sprite;
    if (sprite && sprite.setTexture) {
      sprite.setTexture(textureKey);
    }
  }

  // --- UPDATE LOOP (KEYBOARD WALK & PARTNER SMOOTH INTERPOLATION) ---

  override update() {
    if (!this.isReady) return;

    let moved = false;
    let dx = 0;
    let dy = 0;
    const speed = 0.065;

    if (this.cursors?.left.isDown || this.wasdKeys?.A?.isDown) {
      dx -= speed;
      moved = true;
    }
    if (this.cursors?.right.isDown || this.wasdKeys?.D?.isDown) {
      dx += speed;
      moved = true;
    }
    if (this.cursors?.up.isDown || this.wasdKeys?.W?.isDown) {
      dy -= speed;
      moved = true;
    }
    if (this.cursors?.down.isDown || this.wasdKeys?.S?.isDown) {
      dy += speed;
      moved = true;
    }

    if (moved) {
      this.walkStep += 0.25;
      const bounce = Math.abs(Math.sin(this.walkStep)) * -4;

      const minB = this.viewMode === "exterior" ? -2.0 : 0.7;
      const maxB = this.viewMode === "exterior" ? 10.6 : 9.3;

      const nextX = Phaser.Math.Clamp(this.p1Grid.x + dx, minB, maxB);
      const nextY = Phaser.Math.Clamp(this.p1Grid.y + dy, minB, maxB);
      this.p1Grid = { x: nextX, y: nextY };

      const iso = this.toIso(nextX, nextY);
      this.player1.setPosition(iso.x, iso.y + bounce);
      this.player1.setDepth(nextX + nextY + 30);

      // Horizontal flip based on screen movement direction
      const screenDx = dx - dy;
      const sprite = this.player1.list[1] as Phaser.GameObjects.Sprite;
      if (sprite && sprite.setFlipX) {
        if (screenDx < -0.005) sprite.setFlipX(true);
        else if (screenDx > 0.005) sprite.setFlipX(false);
      }

      this.callbacks?.onLocalMove?.(nextX, nextY, "walk");
      this.checkProximityTriggers(nextX, nextY);
    }

    if (this.player2) {
      const targetIso = this.toIso(this.p2TargetGrid.x, this.p2TargetGrid.y);
      this.p2Screen.x = Phaser.Math.Linear(this.player2.x, targetIso.x, 0.12);
      this.p2Screen.y = Phaser.Math.Linear(this.player2.y, targetIso.y, 0.12);
      this.player2.setPosition(this.p2Screen.x, this.p2Screen.y);
      this.player2.setDepth(this.p2TargetGrid.x + this.p2TargetGrid.y + 30);
    }
  }

  // --- PROXIMITY TOOLTIPS & INTERACTIONS ---

  private createProximityTooltip(): Phaser.GameObjects.Container {
    const container = this.add.container(0, 0).setDepth(999);
    const bg = this.add.graphics();
    bg.fillStyle(0x0f172a, 0.94);
    bg.lineStyle(1.5, 0xec4899, 1);
    bg.fillRoundedRect(-115, -15, 230, 30, 10);
    bg.strokeRoundedRect(-115, -15, 230, 30, 10);

    const txt = this.add.text(0, 0, "Nhấn [E] để tương tác", {
      fontSize: "11px",
      color: "#fbcfe8",
      fontStyle: "bold",
    });
    txt.setOrigin(0.5);
    container.add([bg, txt]);
    return container;
  }

  private checkProximityTriggers(gx: number, gy: number) {
    if (!this.proximityTooltip) return;

    if (this.viewMode === "exterior") {
      const distPet = Phaser.Math.Distance.Between(gx, gy, 1.2, 8.0);
      const distCar = Phaser.Math.Distance.Between(gx, gy, 8.8, 6.2);
      if (distPet < 1.8) {
        this.showProximity("PET", "🐉 Bé Rồng: Nhấn [E] để Cho Ăn", 1.2, 8.0);
      } else if (distCar < 2.2) {
        this.showProximity("GARAGE", "🏎️ Xe Đôi: Nhấn [E] mở Gara & Đổi Xe", 8.8, 6.2);
      } else {
        this.currentProximity = null;
        this.proximityTooltip.setVisible(false);
      }
      return;
    }

    // Interior proximity triggers
    const deskItem = this.placedDecor.find(
      (d) => d.gridX !== null && d.gridY !== null && d.item.assetUrl.includes("desk")
    );
    const deskX = deskItem?.gridX ?? 2;
    const deskY = deskItem?.gridY ?? 6;
    const distDesk = Phaser.Math.Distance.Between(gx, gy, deskX, deskY);
    const distPet = Phaser.Math.Distance.Between(gx, gy, 8.2, 8.2);

    if (distDesk < 1.8) {
      this.showProximity("DESK", "💻 Bàn Dev: Nhấn [E] mở Giấy Nhắn & Sổ Tri Thức", deskX, deskY);
    } else if (distPet < 1.8) {
      this.showProximity("PET", "🐉 Bé Rồng: Nhấn [E] để Cho Ăn", 8.2, 8.2);
    } else {
      this.currentProximity = null;
      this.proximityTooltip.setVisible(false);
    }
  }

  private showProximity(type: string, message: string, atGx: number, atGy: number) {
    this.currentProximity = type;
    const iso = this.toIso(atGx, atGy);
    this.proximityTooltip?.setPosition(iso.x, iso.y - 68);
    const txt = this.proximityTooltip?.list[1] as Phaser.GameObjects.Text;
    if (txt) txt.setText(message);
    this.proximityTooltip?.setVisible(true);
  }

  private triggerInteraction() {
    if (this.currentProximity === "DESK") this.callbacks?.onInteractDesk?.();
    else if (this.currentProximity === "PET") this.callbacks?.onInteractPet?.();
    else if (this.currentProximity === "GARAGE") this.callbacks?.onInteractGarage?.();
    else if (this.currentProximity === "GYM") this.callbacks?.onInteractGym?.();
  }

  // --- WEBSOCKET REALTIME SYNC ---

  public updatePartnerPosition(data: PositionSync) {
    this.p2TargetGrid = { x: data.x, y: data.y };
  }

  public showSpeechBubble(chat: ChatMessage) {
    const isP1 = chat.username.toLowerCase() === "alex";
    const target = isP1 ? this.player1 : this.player2;
    if (!target) return;

    const text = chat.emoji ? `${chat.emoji} ${chat.message}` : chat.message;
    const bubble = this.add.container(0, -142);

    const txt = this.add.text(0, 0, text, {
      fontSize: "12px",
      color: "#0f172a",
      fontStyle: "bold",
      wordWrap: { width: 170 },
    });
    txt.setOrigin(0.5);

    const pad = 10;
    const bg = this.add.graphics();
    bg.fillStyle(0xffffff, 0.98);
    bg.lineStyle(1.5, isP1 ? 0x38bdf8 : 0xf472b6, 0.9);
    bg.fillRoundedRect(
      -txt.width / 2 - pad,
      -txt.height / 2 - pad,
      txt.width + pad * 2,
      txt.height + pad * 2,
      10
    );
    bg.strokeRoundedRect(
      -txt.width / 2 - pad,
      -txt.height / 2 - pad,
      txt.width + pad * 2,
      txt.height + pad * 2,
      10
    );
    bg.beginPath();
    bg.moveTo(-5, txt.height / 2 + pad);
    bg.lineTo(5, txt.height / 2 + pad);
    bg.lineTo(0, txt.height / 2 + pad + 6);
    bg.closePath();
    bg.fillPath();

    bubble.add([bg, txt]);
    target.add(bubble);

    this.tweens.add({
      targets: bubble,
      alpha: 0,
      y: -155,
      duration: 600,
      delay: 4000,
      onComplete: () => bubble.destroy(),
    });
  }

  // --- ISOMETRIC MATH HELPERS ---

  private toIso(gx: number, gy: number) {
    const isoX = this.originX + (gx - gy) * (this.tileW / 2);
    const isoY = this.originY + (gx + gy) * (this.tileH / 2);
    return { x: isoX, y: isoY };
  }

  private fromIso(screenX: number, screenY: number) {
    const adjX = screenX - this.originX;
    const adjY = screenY - this.originY;
    const x = (adjX / (this.tileW / 2) + adjY / (this.tileH / 2)) / 2;
    const y = (adjY / (this.tileH / 2) - adjX / (this.tileW / 2)) / 2;
    return { x, y };
  }

  private fillIsoDiamond(
    g: Phaser.GameObjects.Graphics,
    cx: number,
    cy: number,
    w: number,
    h: number
  ) {
    g.beginPath();
    g.moveTo(cx, cy - h / 2);
    g.lineTo(cx + w / 2, cy);
    g.lineTo(cx, cy + h / 2);
    g.lineTo(cx - w / 2, cy);
    g.closePath();
    g.fillPath();
  }

  private strokeIsoDiamond(
    g: Phaser.GameObjects.Graphics,
    cx: number,
    cy: number,
    w: number,
    h: number
  ) {
    g.beginPath();
    g.moveTo(cx, cy - h / 2);
    g.lineTo(cx + w / 2, cy);
    g.lineTo(cx, cy + h / 2);
    g.lineTo(cx - w / 2, cy);
    g.closePath();
    g.strokePath();
  }
}
