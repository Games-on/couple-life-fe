import * as Phaser from "phaser";
import { PositionSync, ChatMessage, StickyNoteResponse } from "@/types/interaction";
import { CoupleInventoryResponse } from "@/types/inventory";
import { PetResponse } from "@/types/pet";
import { WorldViewMode, TimeOfDay, mapAssetUrlToKey } from "@/types/game";
import { soundEngine } from "@/utils/soundEngine";
import {
  preloadLucidePhaserIcons,
  mapEmoteTokenToIconKey,
} from "@/utils/lucidePhaserIcons";
import { renderIllustratedSkyBackdrop } from "./skyBackdrop";

export type { WorldViewMode, TimeOfDay };

export interface SceneCallbacks {
  onLocalMove?: (x: number, y: number, anim: string) => void;
  onInteractDesk?: () => void;
  onInteractNotes?: () => void;
  onInteractPet?: () => void;
  onInteractBed?: () => void;
  onInteractSofa?: () => void;
  onInteractCar?: () => void;
  onCoupleHeart?: () => void;
  onEnterInterior?: () => void;
  onPlaceDecorTile?: (inventoryId: number, gridX: number, gridY: number) => void;
  onSelectPlacedDecor?: (inv: CoupleInventoryResponse) => void;
}

export interface SceneConfigData {
  callbacks?: SceneCallbacks;
  viewMode?: WorldViewMode;
  timeOfDay?: TimeOfDay;
  currentFloor?: number;
  houseAssetUrl?: string;
  houseLevel?: number;
  carAssetUrl?: string | null;
  p1OutfitKey?: string;
  p2OutfitKey?: string;
  placedDecor?: CoupleInventoryResponse[];
  notes?: StickyNoteResponse[];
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

const PACK_DECOR_PATHS: Array<[string, string]> = [
  ["double_bed", "/assets/decor/bedroom/double_bed.png"],
  ["wardrobe", "/assets/decor/bedroom/wardrobe.png"],
  ["vanity_table", "/assets/decor/bedroom/vanity_table.png"],
  ["l_shaped_sofa", "/assets/decor/living_room/l_shaped_sofa.png"],
  ["armchair", "/assets/decor/living_room/armchair.png"],
  ["coffee_table", "/assets/decor/living_room/coffee_table.png"],
  ["tv_stand", "/assets/decor/living_room/tv_stand.png"],
  ["kitchen_cabinet", "/assets/decor/kitchen/kitchen_cabinet.png"],
  ["refrigerator", "/assets/decor/kitchen/refrigerator.png"],
  ["dining_table", "/assets/decor/kitchen/dining_table.png"],
  ["study_desk", "/assets/decor/study/study_desk.png"],
  ["bookshelf", "/assets/decor/study/bookshelf.png"],
  ["shower_box", "/assets/decor/bathroom/shower_box.png"],
  ["bathroom_vanity", "/assets/decor/bathroom/bathroom_vanity.png"],
  ["toilet", "/assets/decor/bathroom/toilet.png"],
  ["potted_plant", "/assets/decor/decor/potted_plant.png"],
  ["rugs", "/assets/decor/decor/rugs.png"],
  ["decor_shelves", "/assets/decor/decor/decor_shelves.png"],
  ["floor_lamps", "/assets/decor/decor/floor_lamps.png"],
  ["small_decor", "/assets/decor/decor/small_decor.png"],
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
  private currentFloor: number = 1;
  private houseAssetUrl: string = "/assets/houses/house_lv1_cottage_cozy.png";
  private houseLevel: number = 1;
  private carAssetUrl: string | null = "/assets/vehicles/moto_lv1_underbone_red.png";
  private p1OutfitKey: string = "home_casual";
  private p2OutfitKey: string = "home_casual";
  private placedDecor: CoupleInventoryResponse[] = [];
  private notes: StickyNoteResponse[] = [];
  private pet: PetResponse | null = null;
  private placingDecor: CoupleInventoryResponse | null = null;
  private isReady = false;

  // Scene Layers & Objects
  private skyLayer!: Phaser.GameObjects.Container;
  private worldLayer!: Phaser.GameObjects.Container;
  private fxLayer!: Phaser.GameObjects.Container;
  private player1!: Phaser.GameObjects.Container;
  private player2!: Phaser.GameObjects.Container;
  private ghostContainer?: Phaser.GameObjects.Container;
  private ghostHighlight?: Phaser.GameObjects.Graphics;
  private hoverIconPill?: Phaser.GameObjects.Container;
  private coupleHeartBtn?: Phaser.GameObjects.Container;
  private chimneyTimer?: Phaser.Time.TimerEvent;
  private carFxContainer?: Phaser.GameObjects.Container;
  private doorEnterBtn?: Phaser.GameObjects.Container;
  private rootWorldSprites: Phaser.GameObjects.GameObject[] = [];
  private activeHouseSprite?: Phaser.GameObjects.Image;
  private petEntity?: Phaser.GameObjects.Container;
  private petWanderTimer?: Phaser.Time.TimerEvent;
  private petGrid = { x: 1.4, y: 8.6 };

  // Coordinate System
  private tileW = 68;
  private tileH = 34;
  private roomCellW = 64;
  private roomCellH = 42;
  private originX = 560;
  private originY = 200;
  private dragStart: { x: number; y: number; scrollX: number; scrollY: number } | null = null;
  private isDraggingCamera = false;

  // Character Grid Coordinates
  private p1Grid = { x: 3.6, y: 8.6 };
  private p2TargetGrid = { x: 6.4, y: 8.6 };
  private p1Screen = { x: 0, y: 0 };
  private p2Screen = { x: 0, y: 0 };
  private walkStep = 0;
  private lastDustTime = 0;

  // Autonomous Idle Behavior
  private lastActionTime = 0;
  private lastIdleActionTime = 0;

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
    if (data.currentFloor) this.currentFloor = data.currentFloor;
    if (data.houseAssetUrl) this.houseAssetUrl = data.houseAssetUrl;
    if (data.houseLevel) this.houseLevel = data.houseLevel;
    if (data.carAssetUrl !== undefined) this.carAssetUrl = data.carAssetUrl;
    if (data.p1OutfitKey) this.p1OutfitKey = data.p1OutfitKey;
    if (data.p2OutfitKey) this.p2OutfitKey = data.p2OutfitKey;
    if (data.placedDecor) this.placedDecor = data.placedDecor;
    if (data.notes) this.notes = data.notes;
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
    for (const [key, url] of PACK_DECOR_PATHS) {
      this.load.image(key, url);
    }
    for (const key of OUTFIT_KEYS) {
      this.load.image(`alex_${key}`, `/assets/characters/alex_${key}.png`);
      this.load.image(`sam_${key}`, `/assets/characters/sam_${key}.png`);
    }
    this.load.image("sky_day", "/assets/sky/morning.jpg");
    this.load.image("sky_sunset", "/assets/sky/sunset.jpg");
    this.load.image("sky_night", "/assets/sky/night.jpg");
    this.load.image("pet_corgi", "/assets/pet/corgi.png");
    preloadLucidePhaserIcons(this);
  }

  create() {
    this.isReady = true;
    this.lastActionTime = this.time.now;
    this.skyLayer = this.add.container(0, 0).setDepth(-500);
    this.worldLayer = this.add.container(0, 0).setDepth(0);
    this.fxLayer = this.add.container(0, 0).setDepth(210);

    this.ghostHighlight = this.add.graphics().setDepth(95).setVisible(false);
    this.ghostContainer = this.add.container(0, 0).setDepth(120).setVisible(false);
    this.hoverIconPill = this.createHoverIconPill().setVisible(false);

    // Characters
    this.player1 = this.createCharacterEntity("alex", "Alex", this.p1OutfitKey);
    this.player2 = this.createCharacterEntity("sam", "Sam", this.p2OutfitKey);

    this.coupleHeartBtn = this.createCoupleHeartButton().setVisible(false);
    this.proximityTooltip = this.createProximityTooltip().setVisible(false);
    this.doorEnterBtn = this.createDoorEnterButton().setVisible(false);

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

    // Wheel Zoom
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

    // Hover Preview for Decor Placement OR Drag-to-Pan
    this.input.on("pointermove", (pointer: Phaser.Input.Pointer) => {
      if (this.dragStart && pointer.isDown && !this.placingDecor) {
        const dx = pointer.x - this.dragStart.x;
        const dy = pointer.y - this.dragStart.y;
        if (Math.hypot(dx, dy) > 8) {
          this.isDraggingCamera = true;
          const cam = this.cameras.main;
          cam.scrollX = this.dragStart.scrollX - dx / cam.zoom;
          cam.scrollY = this.dragStart.scrollY - dy / cam.zoom;
        }
      }

      if (this.viewMode !== "interior" || !this.placingDecor) {
        this.ghostHighlight?.setVisible(false);
        this.ghostContainer?.setVisible(false);
        return;
      }
      const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      const grid = this.fromIso(worldPt.x, worldPt.y);
      const bounds = this.getInteriorBounds();
      const gx = Math.round(grid.x);
      const gy = Math.round(grid.y);

      if (gx >= bounds.min && gx <= bounds.max && gy >= bounds.min && gy <= bounds.max) {
        this.updateDecorPlacementPreview(gx, gy);
      } else {
        this.ghostHighlight?.setVisible(false);
        this.ghostContainer?.setVisible(false);
      }
    });

    this.input.on("pointerdown", (pointer: Phaser.Input.Pointer) => {
      if (pointer.y < 60) return;
      this.dragStart = {
        x: pointer.x,
        y: pointer.y,
        scrollX: this.cameras.main.scrollX,
        scrollY: this.cameras.main.scrollY,
      };
      this.isDraggingCamera = false;
    });

    // Click to Place Decor OR Walk on pointerup (if not dragging camera)
    this.input.on("pointerup", (pointer: Phaser.Input.Pointer) => {
      const wasDragging = this.isDraggingCamera;
      this.dragStart = null;
      this.isDraggingCamera = false;
      if (wasDragging || pointer.y < 60) return;

      this.lastActionTime = this.time.now;
      const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      const grid = this.fromIso(worldPt.x, worldPt.y);

      if (this.viewMode === "interior" && this.placingDecor) {
        const bounds = this.getInteriorBounds();
        const gx = Math.round(grid.x);
        const gy = Math.round(grid.y);
        if (gx >= bounds.min && gx <= bounds.max && gy >= bounds.min && gy <= bounds.max) {
          soundEngine.playPop();
          this.callbacks?.onPlaceDecorTile?.(this.placingDecor.id, gx, gy);
        }
        return;
      }

      const bounds =
        this.viewMode === "exterior" ? this.getExteriorBounds() : this.getInteriorBounds();
      const minBound = bounds.min + 0.3;
      const maxBound = bounds.max - 0.3;

      if (
        grid.x >= minBound &&
        grid.x <= maxBound &&
        grid.y >= minBound &&
        grid.y <= maxBound
      ) {
        this.walkPlayerTo(
          Phaser.Math.Clamp(Number(grid.x.toFixed(1)), minBound, maxBound),
          Phaser.Math.Clamp(Number(grid.y.toFixed(1)), minBound, maxBound)
        );
      }
    });

    this.scale.on("resize", (gameSize: Phaser.Structs.Size) => {
      this.centerScene(gameSize.width, gameSize.height);
      this.renderSkyBackdrop();
      this.renderWorld();
      this.syncCharacterPositions();
    });
  }

  // --- PUBLIC STATE RECONCILIATION & FX ---

  public syncState(next: Partial<SceneConfigData>) {
    let needsWorldRebuild = false;
    let needsSkyRebuild = false;
    let needsOutfitUpdate = false;

    if (next.viewMode && next.viewMode !== this.viewMode) {
      this.viewMode = next.viewMode;
      needsWorldRebuild = true;
      this.p1Grid = this.viewMode === "exterior" ? { x: 3.6, y: 8.6 } : { x: 3.8, y: 6.4 };
      this.p2TargetGrid = this.viewMode === "exterior" ? { x: 6.4, y: 8.6 } : { x: 6.6, y: 6.4 };
    }
    if (next.timeOfDay && next.timeOfDay !== this.timeOfDay) {
      this.timeOfDay = next.timeOfDay;
      needsSkyRebuild = true;
      needsWorldRebuild = true;
    }
    if (next.currentFloor && next.currentFloor !== this.currentFloor) {
      this.currentFloor = next.currentFloor;
      if (this.viewMode === "interior") needsWorldRebuild = true;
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
    if (next.notes && next.notes !== this.notes) {
      this.notes = next.notes;
      if (this.viewMode === "interior") needsWorldRebuild = true;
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

    if (needsWorldRebuild) {
      this.hoverIconPill?.setVisible(false);
      this.centerScene(this.scale.width, this.scale.height);
      this.renderSkyBackdrop();
      this.renderWorld();
      this.syncCharacterPositions();
    } else if (needsSkyRebuild) {
      this.renderSkyBackdrop();
    }
    if (needsOutfitUpdate) {
      this.updateCharacterTexture(this.player1, "alex", this.p1OutfitKey);
      this.updateCharacterTexture(this.player2, "sam", this.p2OutfitKey);
    }
  }

  public playGoldRewardFx(goldAmount: number) {
    if (!this.isReady || !this.player1) return;
    soundEngine.playGoldTing();

    const cx = this.player1.x;
    const cy = this.player1.y - 95;

    // Floating +Gold text
    const rewardText = this.add
      .text(cx, cy, `+${goldAmount}G`, {
        fontSize: "16px",
        fontFamily: "system-ui, sans-serif",
        fontStyle: "bold",
        color: "#fde047",
        stroke: "#451a03",
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(300);

    this.tweens.add({
      targets: rewardText,
      y: cy - 58,
      scale: 1.25,
      alpha: 0,
      duration: 1300,
      ease: "Cubic.easeOut",
      onComplete: () => rewardText.destroy(),
    });

    // Gold & Heart Lucide Vector Particle Burst
    const burstIcons = ["icon_coins", "icon_sparkles", "icon_heart", "icon_sparkles"];
    for (let i = 0; i < 10; i++) {
      const angle = (Math.PI * 2 * i) / 10;
      const dist = Phaser.Math.Between(30, 68);
      const p = this.add
        .image(cx, cy + 12, burstIcons[i % burstIcons.length])
        .setDisplaySize(18, 18)
        .setDepth(299);
      this.tweens.add({
        targets: p,
        x: cx + Math.cos(angle) * dist,
        y: cy + 12 + Math.sin(angle) * dist - 18,
        alpha: 0,
        scale: 0.4,
        duration: 850,
        ease: "Quad.easeOut",
        onComplete: () => p.destroy(),
      });
    }
  }

  public playCoupleHeartCelebration() {
    if (!this.isReady || !this.player1 || !this.player2) return;
    soundEngine.playCoupleHeart();

    [this.player1, this.player2].forEach((p) => {
      this.tweens.add({
        targets: p,
        y: p.y - 16,
        duration: 180,
        yoyo: true,
        repeat: 1,
        ease: "Quad.easeOut",
      });
    });

    const mx = (this.player1.x + this.player2.x) / 2;
    const my = (this.player1.y + this.player2.y) / 2 - 70;
    const burstKeys = ["icon_heart", "icon_sparkles", "icon_heart"];
    for (let i = 0; i < 12; i++) {
      const sz = Phaser.Math.Between(16, 22);
      const h = this.add
        .image(mx + Phaser.Math.Between(-24, 24), my, burstKeys[i % burstKeys.length])
        .setDisplaySize(sz, sz)
        .setDepth(305);
      this.tweens.add({
        targets: h,
        y: my - Phaser.Math.Between(45, 95),
        x: h.x + Phaser.Math.Between(-35, 35),
        alpha: 0,
        duration: Phaser.Math.Between(900, 1400),
        ease: "Cubic.easeOut",
        onComplete: () => h.destroy(),
      });
    }
  }

  public adjustZoom(delta: number) {
    if (!this.isReady) return;
    const cam = this.cameras.main;
    cam.setZoom(Phaser.Math.Clamp(cam.zoom + delta, 0.65, 1.45));
  }

  public resetCamera() {
    if (!this.isReady) return;
    this.centerScene(this.scale.width, this.scale.height);
  }

  // --- WORLD BOUNDS SCALING PER HOUSE LEVEL (Lv.1 -> Lv.4) ---

  private getInteriorBounds() {
    const size = this.houseLevel >= 4 ? 16 : this.houseLevel === 3 ? 14 : this.houseLevel === 2 ? 12 : 10;
    return { min: 0, max: size - 1, count: size };
  }

  private getExteriorBounds() {
    return { min: -12, max: 22, count: 18 };
  }

  private getHouseFootprint() {
    if (this.houseLevel >= 4) {
      return { minX: 0.4, maxX: 7.4, minY: 0.2, maxY: 6.5, doorX: 3.9, doorY: 7.1 };
    }
    if (this.houseLevel === 3) {
      return { minX: 0.9, maxX: 6.9, minY: 0.6, maxY: 6.1, doorX: 3.9, doorY: 6.7 };
    }
    if (this.houseLevel === 2) {
      return { minX: 1.3, maxX: 6.6, minY: 1.0, maxY: 5.8, doorX: 4.0, doorY: 6.4 };
    }
    return { minX: 1.8, maxX: 6.2, minY: 1.4, maxY: 5.5, doorX: 4.0, doorY: 6.1 };
  }

  private getExteriorCarPos() {
    if (this.houseLevel >= 4) return { gx: 7.8, gy: 2.8, scaleWidth: 108 };
    if (this.houseLevel === 3) return { gx: 7.4, gy: 3.2, scaleWidth: 112 };
    if (this.houseLevel === 2) return { gx: 7.0, gy: 4.4, scaleWidth: 118 };
    return { gx: 6.5, gy: 4.8, scaleWidth: 118 };
  }

  private clampExteriorCollision(gx: number, gy: number): { x: number; y: number } {
    if (this.viewMode !== "exterior") return { x: gx, y: gy };
    // Clamp within grounded cozy garden lawn screen bounds
    const horizonY = this.toIso(4.0, 3.6).y - 102;
    const minIsoX = 60;
    const maxIsoX = Math.max(800, this.scale.width - 60);
    const maxIsoY = Math.max(520, this.scale.height - 56);

    let iso = this.toIso(gx, gy);
    let clamped = false;
    if (iso.y < horizonY) {
      iso.y = horizonY;
      clamped = true;
    } else if (iso.y > maxIsoY) {
      iso.y = maxIsoY;
      clamped = true;
    }
    if (iso.x < minIsoX) {
      iso.x = minIsoX;
      clamped = true;
    } else if (iso.x > maxIsoX) {
      iso.x = maxIsoX;
      clamped = true;
    }
    if (clamped) {
      const g = this.fromIso(iso.x, iso.y);
      gx = g.x;
      gy = g.y;
    }

    const fp = this.getHouseFootprint();
    if (gx > fp.minX && gx < fp.maxX && gy > fp.minY && gy < fp.maxY) {
      const dLeft = gx - fp.minX;
      const dRight = fp.maxX - gx;
      const dTop = gy - fp.minY;
      const dBottom = fp.maxY - gy;
      const minD = Math.min(dLeft, dRight, dTop, dBottom);
      if (minD === dBottom) return { x: gx, y: fp.maxY };
      if (minD === dTop) return { x: gx, y: fp.minY };
      if (minD === dLeft) return { x: fp.minX, y: gy };
      return { x: fp.maxX, y: gy };
    }
    return { x: gx, y: gy };
  }

  private applyCharacterDepthAndOcclusion(
    container: Phaser.GameObjects.Container,
    gx: number,
    gy: number
  ) {
    container.setDepth(gx + gy + 30);
    if (this.viewMode === "exterior") {
      const fp = this.getHouseFootprint();
      const isBehindHouse =
        gx + gy < 4.0 + 3.6 + 0.6 &&
        gx >= fp.minX - 2.2 &&
        gx <= fp.maxX + 1.4 &&
        gy >= fp.minY - 2.2 &&
        gy <= fp.maxY + 1.4;
      container.setAlpha(isBehindHouse ? 0.45 : 1);
      if (container === this.player1 && this.activeHouseSprite) {
        this.activeHouseSprite.setAlpha(isBehindHouse ? 0.82 : 1);
      }
    } else {
      container.setAlpha(1);
      if (this.activeHouseSprite) this.activeHouseSprite.setAlpha(1);
    }
  }

  // --- LAYOUT & EDGE-TO-EDGE CAMERA FIT ---

  private centerScene(w: number, h: number) {
    this.originX = Math.round(w / 2);
    this.originY = Math.max(110, Math.round(h * 0.18));

    if (this.viewMode === "exterior") {
      const centerIso = this.toIso(4.3, 5.2);
      const fitZoom = Phaser.Math.Clamp(Math.min(w / 980, h / 600), 0.96, 1.38);
      this.cameras.main.setZoom(fitZoom);
      this.cameras.main.centerOn(centerIso.x, centerIso.y - 20);
      return;
    }

    const bounds = this.getInteriorBounds();
    const n = bounds.count;
    const roomW = n * this.roomCellW + 80;
    const roomH = n * this.roomCellH + 170;
    const fitZoom = Phaser.Math.Clamp(
      Math.min((w * 0.96) / roomW, (h * 0.92) / roomH),
      0.72,
      1.35
    );
    const roomCenterY = this.originY + 30 + (n * this.roomCellH) / 2 - 48;

    this.cameras.main.setZoom(fitZoom);
    this.cameras.main.centerOn(this.originX, roomCenterY);
  }

  private syncCharacterPositions() {
    if (!this.player1 || !this.player2) return;
    const p1Iso = this.toIso(this.p1Grid.x, this.p1Grid.y);
    this.player1.setPosition(p1Iso.x, p1Iso.y);
    this.applyCharacterDepthAndOcclusion(this.player1, this.p1Grid.x, this.p1Grid.y);
    this.p1Screen = { x: p1Iso.x, y: p1Iso.y };

    const p2Iso = this.toIso(this.p2TargetGrid.x, this.p2TargetGrid.y);
    this.player2.setPosition(p2Iso.x, p2Iso.y);
    this.applyCharacterDepthAndOcclusion(
      this.player2,
      this.p2TargetGrid.x,
      this.p2TargetGrid.y
    );
    this.p2Screen = { x: p2Iso.x, y: p2Iso.y };
    this.checkProximityTriggers(this.p1Grid.x, this.p1Grid.y);
  }

  // --- SMOOTH WALK + JUICE ---

  private walkPlayerTo(gx: number, gy: number, onArrive?: () => void) {
    this.lastActionTime = this.time.now;
    const clampedTarget = this.clampExteriorCollision(gx, gy);
    const targetX = clampedTarget.x;
    const targetY = clampedTarget.y;

    const startX = this.p1Grid.x;
    const startY = this.p1Grid.y;
    const dx = targetX - startX;
    const dy = targetY - startY;
    const dist = Math.hypot(dx, dy);
    const duration = Phaser.Math.Clamp(dist * 160, 180, 750);

    const screenDx = this.viewMode === "interior" ? dx : dx - dy;
    const sprite = this.player1.list[1] as Phaser.GameObjects.Sprite;
    if (sprite && sprite.setFlipX) {
      if (screenDx < -0.05) sprite.setFlipX(true);
      else if (screenDx > 0.05) sprite.setFlipX(false);
    }

    this.tweens.addCounter({
      from: 0,
      to: 1,
      duration,
      ease: "Sine.easeInOut",
      onUpdate: (tween) => {
        const t = tween.getValue() || 0;
        const rawX = Phaser.Math.Linear(startX, targetX, t);
        const rawY = Phaser.Math.Linear(startY, targetY, t);
        const safe = this.clampExteriorCollision(rawX, rawY);
        this.p1Grid = { x: safe.x, y: safe.y };
        const iso = this.toIso(safe.x, safe.y);
        const hop = Math.abs(Math.sin(t * Math.PI * 3)) * -4;
        this.player1.setPosition(iso.x, iso.y + hop);
        this.applyCharacterDepthAndOcclusion(this.player1, safe.x, safe.y);
        this.spawnFootstepDust(iso.x, iso.y + 4);
        soundEngine.playFootstep();
      },
      onComplete: () => {
        this.p1Grid = { x: targetX, y: targetY };
        this.applyCharacterDepthAndOcclusion(this.player1, targetX, targetY);
        this.callbacks?.onLocalMove?.(targetX, targetY, "walk");
        this.checkProximityTriggers(targetX, targetY);
        onArrive?.();
      },
    });
  }

  private playSquashAndStretch(target: Phaser.GameObjects.GameObject) {
    this.tweens.add({
      targets: target,
      scaleX: (target as Phaser.GameObjects.Sprite).scaleX * 1.14,
      scaleY: (target as Phaser.GameObjects.Sprite).scaleY * 0.86,
      duration: 110,
      yoyo: true,
      ease: "Quad.easeOut",
    });
  }

  private spawnFootstepDust(x: number, y: number) {
    const now = this.time.now;
    if (now - this.lastDustTime < 110) return;
    this.lastDustTime = now;

    const dust = this.add
      .circle(x + Phaser.Math.Between(-5, 5), y, Phaser.Math.Between(2, 4), 0xf8fafc, 0.45)
      .setDepth(5);
    this.fxLayer.add(dust);
    this.tweens.add({
      targets: dust,
      y: y - 8,
      scale: 1.7,
      alpha: 0,
      duration: 420,
      onComplete: () => dust.destroy(),
    });
  }

  // --- ATMOSPHERIC PARALLAX SKY ---

  private renderSkyBackdrop() {
    renderIllustratedSkyBackdrop(
      this,
      this.skyLayer,
      this.timeOfDay,
      this.originX,
      this.originY
    );
  }

  // --- WORLD RENDERER ---

  private renderWorld() {
    this.worldLayer.removeAll(true);
    this.fxLayer.removeAll(true);
    for (const obj of this.rootWorldSprites) {
      obj.destroy();
    }
    this.rootWorldSprites = [];
    this.activeHouseSprite = undefined;
    if (this.petEntity) {
      this.petEntity.destroy();
      this.petEntity = undefined;
    }
    if (this.petWanderTimer) {
      this.petWanderTimer.destroy();
      this.petWanderTimer = undefined;
    }
    if (this.chimneyTimer) {
      this.chimneyTimer.destroy();
      this.chimneyTimer = undefined;
    }

    if (this.viewMode === "exterior") {
      this.renderExteriorFloatingIsland();
    } else {
      this.renderInteriorRoom();
    }

    // Floating Fireflies / Dust Motes
    const centerIso = this.toIso(5, 5);
    const moteColor = this.timeOfDay === "day" ? 0xfef9c3 : 0xfef08a;
    const moteCount = this.timeOfDay === "day" ? 10 : 22;
    for (let i = 0; i < moteCount; i++) {
      const fx = centerIso.x + Phaser.Math.Between(-300, 300);
      const fy = centerIso.y + Phaser.Math.Between(-180, 190);
      const mote = this.add.circle(fx, fy, Phaser.Math.FloatBetween(1.6, 2.8), moteColor, 0.75);
      this.fxLayer.add(mote);
      this.tweens.add({
        targets: mote,
        y: fy - Phaser.Math.Between(20, 48),
        x: fx + Phaser.Math.Between(-22, 22),
        alpha: { from: 0.1, to: 0.9 },
        duration: Phaser.Math.Between(2200, 4400),
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut",
      });
    }
  }

  // --- FLOATING SKY ISLAND (EXTERIOR) ---

  private renderExteriorFloatingIsland() {
    const ext = this.getExteriorBounds();
    this.drawFloatingIslandBase(ext.min, ext.max, ext.min, ext.max);

    const houseKey = mapAssetUrlToKey(this.houseAssetUrl) || "house_lv1_cottage_cozy";
    const houseCenter = this.toIso(4.0, 3.6);

    // Soft layered ground shadow under house
    const shadowG = this.add.graphics().setDepth(2);
    shadowG.fillStyle(0x000000, 0.14);
    shadowG.fillEllipse(houseCenter.x, houseCenter.y + 74, 440, 160);
    shadowG.fillStyle(0x000000, 0.24);
    shadowG.fillEllipse(houseCenter.x, houseCenter.y + 70, 380, 130);
    this.worldLayer.add(shadowG);

    if (this.textures.exists(houseKey)) {
      const houseImg = this.add.image(houseCenter.x, houseCenter.y + 42, houseKey);
      houseImg.setOrigin(0.5, 0.78);

      const targetWidth =
        this.houseLevel >= 4 ? 575 : this.houseLevel === 3 ? 535 : this.houseLevel === 2 ? 495 : 435;
      houseImg.setScale(targetWidth / houseImg.width);
      // Isometric depth of house center (4.0, 3.6) on root scene so characters behind render behind the building
      houseImg.setDepth(4.0 + 3.6 + 30);
      this.activeHouseSprite = houseImg;
      this.rootWorldSprites.push(houseImg);

      if (this.timeOfDay !== "day") {
        const winGlow = this.add
          .circle(houseCenter.x - 45, houseCenter.y - 60, 75, 0xfbbf24, this.timeOfDay === "night" ? 0.24 : 0.14)
          .setDepth(38);
        const porchGlow = this.add
          .circle(houseCenter.x + 15, houseCenter.y + 15, 55, 0xf59e0b, this.timeOfDay === "night" ? 0.28 : 0.15)
          .setDepth(38);
        this.rootWorldSprites.push(winGlow, porchGlow);
      }

      const smokeOrigin = {
        x: houseCenter.x + (this.houseLevel >= 3 ? -60 : 12),
        y: houseCenter.y - (this.houseLevel >= 3 ? 235 : 210),
      };
      this.chimneyTimer = this.time.addEvent({
        delay: 750,
        loop: true,
        callback: () => this.spawnChimneySmoke(smokeOrigin.x, smokeOrigin.y),
      });
    }

    // Parked Vehicle with Soft Drop Shadow tucked cleanly into the house garage/driveway
    const carKey = mapAssetUrlToKey(this.carAssetUrl);
    if (carKey && this.textures.exists(carKey)) {
      const carPos = this.getExteriorCarPos();
      const carIso = this.toIso(carPos.gx, carPos.gy);

      const padG = this.add.graphics().setDepth(3);
      padG.fillStyle(0x334155, 0.85);
      this.fillIsoDiamond(padG, carIso.x, carIso.y - 10, 128, 64);
      padG.lineStyle(2, 0x94a3b8, 0.45);
      this.strokeIsoDiamond(padG, carIso.x, carIso.y - 10, 128, 64);
      padG.fillStyle(0x000000, 0.28);
      padG.fillEllipse(carIso.x, carIso.y - 2, 92, 34);
      this.worldLayer.add(padG);

      this.carFxContainer = this.add
        .container(carIso.x, carIso.y + 10)
        .setDepth(carPos.gx + carPos.gy + 31);
      this.rootWorldSprites.push(this.carFxContainer);

      const carImg = this.add.image(carIso.x, carIso.y + 10, carKey);
      carImg.setOrigin(0.5, 0.85);
      const isMoto = carKey.startsWith("moto_");
      carImg.setScale((isMoto ? 74 : carPos.scaleWidth) / carImg.width);
      carImg.setDepth(carPos.gx + carPos.gy + 30);
      carImg.setInteractive({ useHandCursor: true });
      carImg.on("pointerover", () => this.showHoverPill(carIso.x, carIso.y - 52, "icon_car"));
      carImg.on("pointerout", () => this.hideHoverPill());
      carImg.on("pointerdown", () => {
        this.playSquashAndStretch(carImg);
        this.playCarStartFx(carIso.x, carIso.y + 10);
        soundEngine.playPop();
        this.callbacks?.onInteractCar?.();
      });
      this.rootWorldSprites.push(carImg);
    }

    this.drawGardenPetCorner(1.2, 8.6);
  }

  private drawFloatingIslandBase(minX: number, maxX: number, minY: number, maxY: number) {
    const g = this.add.graphics().setDepth(0);
    const houseCenter = this.toIso(4.0, 3.6);
    const horizonY = houseCenter.y - 115;
    const lawnLeft = -1600;
    const lawnWidth = 4400;
    const lawnHeight = 1600;

    // Cozy Palmar-style Grounded Rectangular Garden Lawn
    const baseGrass =
      this.timeOfDay === "night" ? 0x163829 : this.timeOfDay === "sunset" ? 0x7ba36e : 0x95c985;
    const patchGrass =
      this.timeOfDay === "night" ? 0x1d4735 : this.timeOfDay === "sunset" ? 0x87b079 : 0xa3d693;

    g.fillStyle(baseGrass, 1);
    g.fillRect(lawnLeft, horizonY, lawnWidth, lawnHeight);

    // Subtle organic isometric grass tufts & patches
    for (let x = -4; x <= 14; x++) {
      for (let y = -2; y <= 14; y++) {
        if ((x + y) % 3 !== 0) continue;
        const iso = this.toIso(x, y);
        if (iso.y < horizonY + 12) continue;
        g.fillStyle(patchGrass, 0.45);
        this.fillIsoDiamond(g, iso.x, iso.y, this.tileW * 0.9, this.tileH * 0.9);
      }
    }

    // Horizon Soil Border + Wooden Backyard Fence
    g.fillStyle(0x8b5a3c, 0.85);
    g.fillRect(lawnLeft, horizonY - 5, lawnWidth, 8);
    for (let fx = lawnLeft + 40; fx < lawnLeft + lawnWidth; fx += 48) {
      g.fillStyle(0x9a6b42, 1);
      g.fillRect(fx - 3, horizonY - 22, 6, 22);
      g.fillStyle(0xb68656, 1);
      g.fillRect(fx - 24, horizonY - 16, 48, 4);
      g.fillRect(fx - 24, horizonY - 8, 48, 4);
    }

    // Left Cozy Garden Patio Pad
    const patioIso = this.toIso(-0.8, 6.2);
    g.fillStyle(0xd4a373, 0.92);
    this.fillIsoDiamond(g, patioIso.x, patioIso.y, 175, 88);
    g.lineStyle(2, 0x9a6b42, 0.7);
    this.strokeIsoDiamond(g, patioIso.x, patioIso.y, 175, 88);

    // Warm Terracotta Winding Garden Path from House Entrance
    const pathCol = this.timeOfDay === "night" ? 0x7c4a3a : 0xd98a6c;
    const pathTiles = [
      [4, 7], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8],
      [4, 9], [5, 9], [6, 9], [7, 9], [8, 9], [9, 9],
    ];
    for (const [px, py] of pathTiles) {
      const iso = this.toIso(px, py);
      g.fillStyle(pathCol, 0.92);
      this.fillIsoDiamond(g, iso.x, iso.y + 2, this.tileW * 0.95, this.tileH * 0.95);
    }

    // Right-Side Cute Garden Veggie/Flower Plots
    const plotTiles = [
      [7, 7], [8, 7], [9, 7],
      [7, 8], [8, 8], [9, 8],
    ];
    for (const [gx, gy] of plotTiles) {
      const iso = this.toIso(gx, gy);
      g.fillStyle(0x7c4d32, 0.92);
      this.fillIsoDiamond(g, iso.x, iso.y + 2, this.tileW * 0.72, this.tileH * 0.72);
      g.fillStyle(0x48bb78, 1);
      g.fillCircle(iso.x - 4, iso.y - 2, 4);
      g.fillCircle(iso.x + 4, iso.y - 3, 4);
      g.fillStyle(0xf472b6, 1);
      g.fillCircle(iso.x, iso.y - 5, 2.5);
    }

    // Small Shimmering Pond Corner on Far Right
    const pondIso = this.toIso(10.6, 8.5);
    g.fillStyle(0x94a3b8, 0.8);
    this.fillIsoDiamond(g, pondIso.x, pondIso.y, 120, 60);
    g.fillStyle(this.timeOfDay === "night" ? 0x1e3a8a : 0x7dd3fc, 0.92);
    this.fillIsoDiamond(g, pondIso.x, pondIso.y, 104, 52);

    // Garden Lanterns with Warm Night/Sunset Glow
    const lanternPositions = [
      this.toIso(3.2, 7.6),
      this.toIso(5.6, 8.6),
      this.toIso(-1.2, 7.4),
    ];
    lanternPositions.forEach((lp) => {
      g.fillStyle(0x1e293b, 1);
      g.fillRect(lp.x - 2, lp.y - 22, 4, 22);
      g.fillStyle(0xfef08a, 1);
      g.fillCircle(lp.x, lp.y - 24, 4.5);
      if (this.timeOfDay !== "day") {
        const glow = this.add
          .circle(lp.x, lp.y - 24, 36, 0xfbbf24, this.timeOfDay === "night" ? 0.34 : 0.18)
          .setDepth(14);
        this.worldLayer.add(glow);
      }
    });

    this.worldLayer.add(g);
  }

  private spawnChimneySmoke(x: number, y: number) {
    if (!this.isReady || this.viewMode !== "exterior") return;
    const puff = this.add
      .circle(x + Phaser.Math.Between(-4, 4), y, Phaser.Math.Between(5, 8), 0xf1f5f9, 0.42)
      .setDepth(25);
    this.fxLayer.add(puff);
    this.tweens.add({
      targets: puff,
      y: y - 55,
      x: x + Phaser.Math.Between(12, 26),
      scale: 2.3,
      alpha: 0,
      duration: 2400,
      ease: "Sine.easeOut",
      onComplete: () => puff.destroy(),
    });
  }

  private playCarStartFx(x: number, y: number) {
    if (!this.carFxContainer) return;
    this.carFxContainer.removeAll(true);

    const beam = this.add.graphics();
    beam.fillStyle(0xfef08a, 0.45);
    beam.beginPath();
    beam.moveTo(-28, -16);
    beam.lineTo(-105, 16);
    beam.lineTo(-75, 42);
    beam.closePath();
    beam.fillPath();
    this.carFxContainer.add(beam);

    this.tweens.add({
      targets: beam,
      alpha: 0,
      duration: 1800,
      onComplete: () => beam.destroy(),
    });

    for (let i = 0; i < 4; i++) {
      this.time.delayedCall(i * 150, () => {
        const smoke = this.add.circle(x + 32, y - 10, 5, 0xcbd5e1, 0.7).setDepth(25);
        this.fxLayer.add(smoke);
        this.tweens.add({
          targets: smoke,
          x: x + 65 + i * 6,
          y: y - 24 - i * 4,
          scale: 2.2,
          alpha: 0,
          duration: 750,
          onComplete: () => smoke.destroy(),
        });
      });
    }
  }

  // --- COZY INTERIOR ROOM ---

  private renderInteriorRoom() {
    const g = this.add.graphics().setDepth(0);
    const bounds = this.getInteriorBounds();
    const n = bounds.count;

    const roomLeft = this.originX - (n * this.roomCellW) / 2;
    const roomTop = this.originY + 30;
    const roomW = n * this.roomCellW;
    const roomH = n * this.roomCellH;
    const wallH = 128;

    // Cozy Indoor Grounded Surround
    g.fillStyle(0x161326, 0.96);
    g.fillRect(-1600, -1000, 4400, 3000);

    // Outer Wall Frame & Wood Baseboard
    g.fillStyle(0x2a1f3d, 1);
    g.fillRoundedRect(roomLeft - 14, roomTop - wallH - 10, roomW + 28, roomH + wallH + 22, 12);

    // Rectangular Floor Tiles (Living, Kitchen, Bedroom, Bathroom, Study)
    for (let x = 0; x < n; x++) {
      for (let y = 0; y < n; y++) {
        const iso = this.toIso(x, y);
        const isEven = (x + y) % 2 === 0;
        const { fill, stroke } = this.getInteriorTileStyle(x, y, n, isEven);
        g.fillStyle(fill, 1);
        this.fillIsoDiamond(g, iso.x, iso.y, this.roomCellW, this.roomCellH);
        g.lineStyle(1, stroke, 0.28);
        this.strokeIsoDiamond(g, iso.x, iso.y, this.roomCellW, this.roomCellH);
      }
    }

    this.drawInteriorRoomPartitions(g, n);

    // Horizontal Back Wall
    const backWallCol =
      this.timeOfDay === "night" ? 0xd6cfc2 : this.timeOfDay === "sunset" ? 0xfde68a : 0xfef3c7;
    g.fillStyle(backWallCol, 1);
    g.fillRect(roomLeft, roomTop - wallH, roomW, wallH);

    // Warm Wood Wainscoting along bottom of back wall
    g.fillStyle(0x92400e, 0.92);
    g.fillRect(roomLeft, roomTop - 32, roomW, 32);
    g.lineStyle(2, 0x78350f, 1);
    g.strokeRect(roomLeft, roomTop - wallH, roomW, wallH);

    // Subtle Side Wall Borders
    g.fillStyle(0xb45309, 0.9);
    g.fillRect(roomLeft - 8, roomTop - wallH, 8, roomH + wallH);
    g.fillRect(roomLeft + roomW, roomTop - wallH, 8, roomH + wallH);
    g.fillStyle(0x78350f, 1);
    g.fillRect(roomLeft - 8, roomTop + roomH, roomW + 16, 8);

    // Panoramic Horizontal Window + Sunbeams
    const winX = roomLeft + roomW * 0.38;
    const winW = roomW * 0.24;
    const winY = roomTop - 108;
    const winH = 66;
    const winColor =
      this.timeOfDay === "night" ? 0x1e293b : this.timeOfDay === "sunset" ? 0xfdba74 : 0xbae6fd;
    g.fillStyle(winColor, 0.95);
    g.fillRect(winX, winY, winW, winH);
    g.lineStyle(4, 0x78350f, 1);
    g.strokeRect(winX, winY, winW, winH);
    g.lineStyle(2, 0x78350f, 0.9);
    g.lineBetween(winX + winW / 2, winY, winX + winW / 2, winY + winH);
    g.lineBetween(winX, winY + winH / 2, winX + winW, winY + winH / 2);

    if (this.timeOfDay !== "night") {
      const beamH = this.timeOfDay === "sunset" ? 160 : 120;
      g.fillStyle(0xfef08a, this.timeOfDay === "sunset" ? 0.18 : 0.13);
      g.beginPath();
      g.moveTo(winX, roomTop);
      g.lineTo(winX + winW, roomTop);
      g.lineTo(winX + winW + 40, roomTop + beamH);
      g.lineTo(winX - 40, roomTop + beamH);
      g.closePath();
      g.fillPath();
    }

    this.worldLayer.add(g);

    // Fairy string lights along top of back wall
    for (let i = 1; i < n; i++) {
      const lx = roomLeft + (i / n) * roomW;
      const ly = roomTop - wallH + 14 + Math.sin(i) * 4;
      const bulb = this.add.circle(lx, ly, 3, 0xfef08a).setDepth(6);
      if (this.timeOfDay === "night") {
        const halo = this.add.circle(lx, ly, 12, 0xfbbf24, 0.2).setDepth(5);
        this.worldLayer.add(halo);
      }
      this.tweens.add({
        targets: bulb,
        alpha: { from: 0.45, to: 1 },
        duration: 1100 + i * 160,
        yoyo: true,
        repeat: -1,
      });
      this.worldLayer.add(bulb);
    }

    this.renderDiegeticStickyNotes();
    this.renderRoomZoneBadges(n);

    for (const inv of this.placedDecor) {
      if (inv.item.type !== "DECOR") continue;
      if (inv.gridX === null || inv.gridY === null) continue;
      if ((inv.floorNumber ?? 1) !== this.currentFloor) continue;
      this.renderPlacedFurniture(inv);
    }
  }

  private getInteriorTileStyle(
    x: number,
    y: number,
    n: number,
    isEven: boolean
  ): { fill: number; stroke: number } {
    if (this.houseLevel === 1) {
      return { fill: isEven ? 0xd99b52 : 0xc68642, stroke: 0x92400e };
    }
    const mid = Math.floor(n / 2);
    const bathStart = n >= 14 ? n - 5 : n - 4;
    if (this.currentFloor === 1) {
      // Kitchen (top-right quadrant)
      if (x >= mid + 1 && y < mid) {
        return { fill: isEven ? 0xf1f5f9 : 0xe2e8f0, stroke: 0x94a3b8 };
      }
      // Bathroom & WC (bottom-right quadrant)
      if (x >= bathStart && y >= bathStart) {
        return { fill: isEven ? 0xe0f2fe : 0xbae6fd, stroke: 0x38bdf8 };
      }
      // Level 2 Bedroom (top-left quadrant)
      if (this.houseLevel === 2 && x < mid && y < mid) {
        return { fill: isEven ? 0xe5b887 : 0xd8a875, stroke: 0x92400e };
      }
    } else if (this.currentFloor === 2) {
      // Floor 2: Master Bedroom (top-left), Study (top-right), Ensuite Bath (Lv4 bottom-right)
      if (x < mid && y < mid + 1) {
        return { fill: isEven ? 0xe5b887 : 0xd8a875, stroke: 0x92400e };
      }
      if (x >= mid && y < mid) {
        return { fill: isEven ? 0x9a6b42 : 0x855a36, stroke: 0x451a03 };
      }
      if (this.houseLevel >= 4 && x >= bathStart && y >= bathStart) {
        return { fill: isEven ? 0xe0f2fe : 0xbae6fd, stroke: 0x38bdf8 };
      }
    } else if (this.currentFloor >= 3) {
      // Floor 3: Sky Lounge & Creative Studio
      if (x < mid && y < mid) {
        return { fill: isEven ? 0x9a6b42 : 0x855a36, stroke: 0x451a03 };
      }
      return { fill: isEven ? 0xfde68a : 0xfcd34d, stroke: 0xb45309 };
    }
    return { fill: isEven ? 0xd99b52 : 0xc68642, stroke: 0x92400e };
  }

  private drawLowPartitionSegment(
    g: Phaser.GameObjects.Graphics,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    wallH = 38
  ) {
    const a = this.toIso(x1, y1);
    const b = this.toIso(x2, y2);
    g.fillStyle(0xfef3c7, 0.85);
    g.beginPath();
    g.moveTo(a.x, a.y);
    g.lineTo(b.x, b.y);
    g.lineTo(b.x, b.y - wallH);
    g.lineTo(a.x, a.y - wallH);
    g.closePath();
    g.fillPath();
    g.lineStyle(2, 0x92400e, 0.7);
    g.strokePath();
    g.lineStyle(3, 0xb45309, 0.9);
    g.lineBetween(a.x, a.y - wallH, b.x, b.y - wallH);
  }

  private drawInteriorRoomPartitions(g: Phaser.GameObjects.Graphics, n: number) {
    if (this.houseLevel < 2) return;
    const mid = Math.floor(n / 2);
    const bathStart = n >= 14 ? n - 5 : n - 4;

    if (this.currentFloor === 1) {
      // Kitchen divider (leave doorway gap)
      this.drawLowPartitionSegment(g, mid + 1, 0, mid + 1, mid - 2);
      // Bathroom enclosed corner with doorway gap
      this.drawLowPartitionSegment(g, bathStart, bathStart + 1, bathStart, n);
      this.drawLowPartitionSegment(g, bathStart + 2, bathStart, n, bathStart);
      if (this.houseLevel === 2) {
        this.drawLowPartitionSegment(g, mid, 0, mid, mid - 2);
        this.drawLowPartitionSegment(g, 0, mid, mid - 2, mid);
      }
    } else if (this.currentFloor === 2) {
      this.drawLowPartitionSegment(g, mid, 0, mid, mid - 2);
      if (this.houseLevel >= 4) {
        this.drawLowPartitionSegment(g, bathStart, bathStart + 1, bathStart, n);
        this.drawLowPartitionSegment(g, bathStart + 2, bathStart, n, bathStart);
      }
    }
  }

  private renderRoomZoneBadges(n: number) {
    if (this.houseLevel < 2) return;
    const mid = Math.floor(n / 2);
    const bathStart = n >= 14 ? n - 5 : n - 4;

    const zones: Array<{ label: string; gx: number; gy: number }> = [];
    if (this.currentFloor === 1) {
      zones.push({ label: "Phòng Khách", gx: 2.2, gy: n - 1.2 });
      zones.push({ label: "Phòng Bếp", gx: mid + 2.8, gy: 0.7 });
      zones.push({ label: "Phòng Tắm & WC", gx: bathStart + 2.0, gy: n - 0.8 });
      if (this.houseLevel === 2) {
        zones.push({ label: "Phòng Ngủ", gx: 2.0, gy: 0.7 });
      }
    } else if (this.currentFloor === 2) {
      zones.push({ label: "Phòng Ngủ Master", gx: 2.4, gy: 0.7 });
      zones.push({ label: "Phòng Làm Việc", gx: mid + 2.6, gy: 0.7 });
      if (this.houseLevel >= 4) {
        zones.push({ label: "Phòng Tắm", gx: bathStart + 2.0, gy: n - 0.8 });
      }
    } else {
      zones.push({ label: "Studio Sáng Tạo", gx: 2.6, gy: 0.7 });
      zones.push({ label: "Sân Thượng Chill", gx: n - 3.0, gy: n - 1.2 });
    }

    for (const z of zones) {
      const pos = this.toIso(z.gx, z.gy);
      const pill = this.add.container(pos.x, pos.y + 8).setDepth(4);
      const txt = this.add
        .text(0, 0, z.label, {
          fontSize: "10px",
          fontFamily: "Inter, sans-serif",
          fontStyle: "bold",
          color: "#fef3c7",
          backgroundColor: "rgba(15, 23, 42, 0.55)",
          padding: { x: 6, y: 2 },
        })
        .setOrigin(0.5);
      pill.add(txt);
      this.worldLayer.add(pill);
    }
  }

  private renderDiegeticStickyNotes() {
    const wallIso = this.toIso(1.6, 0);
    const board = this.add
      .container(wallIso.x, wallIso.y - this.roomCellH / 2 - 74)
      .setDepth(8);

    const cork = this.add.graphics();
    cork.fillStyle(0x92400e, 0.95);
    cork.lineStyle(2, 0xfde68a, 0.7);
    cork.fillRoundedRect(-22, -16, 44, 32, 4);
    cork.strokeRoundedRect(-22, -16, 44, 32, 4);
    board.add(cork);

    const noteColors = [0xfef08a, 0xfbcfe8, 0xbae6fd];
    const count = Math.min(3, Math.max(1, this.notes.length));
    for (let i = 0; i < count; i++) {
      const note = this.add.graphics();
      note.fillStyle(noteColors[i % noteColors.length], 1);
      note.fillRect(-14 + i * 11, -10 + (i % 2) * 5, 11, 12);
      note.fillStyle(0xef4444, 1);
      note.fillCircle(-9 + i * 11, -9 + (i % 2) * 5, 1.5);
      board.add(note);
    }

    if (this.notes.length > 0) {
      this.tweens.add({
        targets: board,
        angle: { from: -3, to: 3 },
        duration: 900,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut",
      });
    }

    board.setSize(48, 36);
    board.setInteractive({ useHandCursor: true });
    board.on("pointerover", () => this.showHoverPill(wallIso.x + 18, wallIso.y - 122, "icon_mail"));
    board.on("pointerout", () => this.hideHoverPill());
    board.on("pointerdown", () => {
      this.playSquashAndStretch(board);
      soundEngine.playPop();
      this.callbacks?.onInteractNotes?.();
    });

    this.worldLayer.add(board);
  }

  private renderPlacedFurniture(inv: CoupleInventoryResponse) {
    const gx = inv.gridX ?? 5;
    const gy = inv.gridY ?? 5;
    const key = mapAssetUrlToKey(inv.item.assetUrl);
    const iso = this.toIso(gx, gy);

    if (!key || !this.textures.exists(key)) return;

    const isRug = key.startsWith("rug_");
    const isSmallProp = key.startsWith("lamp_") || key.startsWith("plant_") || key.startsWith("painting_");
    const isStairs = key.startsWith("stairs_");
    const targetW = isRug ? 150 : isStairs ? 155 : isSmallProp ? 78 : 138;

    // Soft Drop Shadow anchored underneath every non-rug furniture piece
    if (!isRug) {
      const dropShadow = this.add.graphics().setDepth(gx + gy + 8);
      dropShadow.fillStyle(0x000000, 0.25);
      dropShadow.fillEllipse(iso.x, iso.y + 8, targetW * 0.78, targetW * 0.3);
      this.worldLayer.add(dropShadow);
    }

    const img = this.add.image(iso.x, iso.y + 18, key);
    img.setOrigin(0.5, 0.82);
    img.setScale(targetW / img.width);
    img.setDepth(isRug ? 1.5 : gx + gy + 10);
    this.applyDecorRotation(img, key, inv.rotation ?? 0);

    // Night & Sunset Glows
    if (key.includes("lamp")) {
      const halo = this.add
        .circle(iso.x, iso.y - 36, 60, 0xfef08a, this.timeOfDay === "night" ? 0.35 : 0.14)
        .setDepth(gx + gy + 9);
      this.worldLayer.add(halo);
    } else if (key.includes("desk")) {
      const pcGlow = this.add
        .circle(iso.x, iso.y - 26, 48, 0x38bdf8, this.timeOfDay === "night" ? 0.32 : 0.14)
        .setDepth(gx + gy + 9);
      this.tweens.add({
        targets: pcGlow,
        alpha: { from: this.timeOfDay === "night" ? 0.22 : 0.1, to: this.timeOfDay === "night" ? 0.42 : 0.2 },
        duration: 1600,
        yoyo: true,
        repeat: -1,
      });
      this.worldLayer.add(pcGlow);
    } else if (key.includes("bed") && this.timeOfDay === "night") {
      const bedsideGlow = this.add.circle(iso.x - 32, iso.y - 28, 48, 0xfbbf24, 0.22).setDepth(gx + gy + 9);
      this.worldLayer.add(bedsideGlow);
    }

    // Interactive Hover Highlight + Mini Floating Lucide Icon Pill
    const hoverIconKey = key.includes("desk")
      ? "icon_laptop"
      : key.includes("sofa")
      ? "icon_coffee"
      : key.includes("bed")
      ? "icon_moon"
      : "icon_wand";

    img.setInteractive({ useHandCursor: true });
    img.on("pointerover", () => {
      if (this.placingDecor) return;
      img.setTint(0xfef3c7);
      this.showHoverPill(iso.x, iso.y - 54, hoverIconKey);
    });
    img.on("pointerout", () => {
      img.clearTint();
      this.hideHoverPill();
    });
    img.on("pointerdown", () => {
      if (this.placingDecor) return;
      this.lastActionTime = this.time.now;
      this.playSquashAndStretch(img);
      soundEngine.playPop();

      if (key.includes("desk")) {
        this.walkPlayerTo(Math.min(9, gx + 0.8), Math.min(9, gy + 0.6), () => {
          this.showEmote("alex", "icon_laptop");
          this.callbacks?.onInteractDesk?.();
        });
      } else if (key.includes("sofa")) {
        this.walkPlayerTo(gx, Math.min(9, gy + 0.8), () => {
          this.showEmote("alex", "icon_coffee");
          this.callbacks?.onInteractSofa?.();
        });
      } else if (key.includes("bed")) {
        this.walkPlayerTo(Math.min(9, gx + 1), Math.min(9, gy + 1), () => {
          this.showEmote("alex", "icon_moon");
          this.callbacks?.onInteractBed?.();
        });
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
      preview.setScale((isRug ? 150 : isSmall ? 78 : 138) / preview.width);
      this.applyDecorRotation(preview, key, this.placingDecor.rotation ?? 0);
      preview.setAlpha(0.72);
      this.ghostContainer.add(preview);
    }
    this.ghostContainer.setVisible(true);
  }

  private applyDecorRotation(img: Phaser.GameObjects.Image, key: string, rotation: number) {
    const r = Math.abs(rotation) % 4;
    const isHorizontalFlip = (r & 1) === 1;
    const isVerticalAlt = (r & 2) === 2;
    img.setFlipX(isHorizontalFlip);

    if (key.startsWith("rug_")) {
      img.setAngle(isVerticalAlt ? 90 : 0);
    } else if (isVerticalAlt) {
      img.setAngle(isHorizontalFlip ? -10 : 10);
    } else {
      img.setAngle(0);
    }
  }

  // --- PET NEST WITH VISUAL HATCHING PROGRESS ---

  private drawGardenPetCorner(gx: number, gy: number) {
    const matIso = this.toIso(gx, gy);
    const matCont = this.add.container(matIso.x, matIso.y + 8).setDepth(gx + gy + 6);

    // Cozy Pet Mat + Food & Water Bowls
    const matG = this.add.graphics();
    matG.fillStyle(0x000000, 0.2);
    matG.fillEllipse(0, 10, 56, 24);
    matG.fillStyle(0xf59e0b, 0.9);
    matG.fillEllipse(0, 6, 48, 20);
    matG.fillStyle(0xfef3c7, 0.9);
    matG.fillEllipse(0, 5, 38, 15);
    // Food bowl (left) + Water bowl (right)
    matG.fillStyle(0xf43f5e, 1);
    matG.fillEllipse(-11, 5, 11, 6);
    matG.fillStyle(0x92400e, 1);
    matG.fillEllipse(-11, 4, 7, 3.5);
    matG.fillStyle(0x0ea5e9, 1);
    matG.fillEllipse(11, 5, 11, 6);
    matG.fillStyle(0xbae6fd, 1);
    matG.fillEllipse(11, 4, 7, 3.5);
    matCont.add(matG);
    this.worldLayer.add(matCont);

    // Roaming Cheerful Corgi Pet on root scene for proper depth-sorting
    this.petGrid = { x: gx + 0.6, y: gy + 0.4 };
    const startIso = this.toIso(this.petGrid.x, this.petGrid.y);
    const petCont = this.add.container(startIso.x, startIso.y + 6);
    this.applyCharacterDepthAndOcclusion(petCont, this.petGrid.x, this.petGrid.y);

    const petShadow = this.add.graphics();
    petShadow.fillStyle(0x000000, 0.25);
    petShadow.fillEllipse(0, 4, 34, 12);
    petCont.add(petShadow);

    const petSprite = this.textures.exists("pet_corgi")
      ? this.add.image(0, 2, "pet_corgi").setOrigin(0.5, 0.9).setScale(0.115)
      : this.add.image(0, -12, "icon_sparkles").setDisplaySize(28, 28);

    // Subtle cheerful breathing bounce
    this.tweens.add({
      targets: petSprite,
      scaleY: petSprite.scaleY * 1.05,
      duration: 600,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });

    const hungerPct = Math.max(0, Math.min(100, this.pet?.hunger ?? 100));
    const barG = this.add.graphics();
    barG.fillStyle(0x0f172a, 0.85);
    barG.fillRoundedRect(-18, -56, 36, 5, 2.5);
    barG.fillStyle(hungerPct > 40 ? 0xfbbf24 : 0xf43f5e, 1);
    barG.fillRoundedRect(-17, -55, Math.max(4, Math.round(34 * (hungerPct / 100))), 3, 1.5);

    petCont.add([petSprite, barG]);
    petCont.setSize(52, 52);
    petCont.setInteractive({ useHandCursor: true });
    petCont.on("pointerdown", () => {
      soundEngine.playPop();
      this.playPetCareFx("feed");
      this.callbacks?.onInteractPet?.();
    });

    this.petEntity = petCont;

    // Autonomous cheerful wandering around the yard / room
    this.petWanderTimer = this.time.addEvent({
      delay: 2600,
      loop: true,
      callback: () => {
        if (!this.petEntity || !this.isReady) return;
        const bounds =
          this.viewMode === "exterior" ? this.getExteriorBounds() : this.getInteriorBounds();
        const minB = bounds.min + 0.8;
        const maxB = bounds.max - 0.8;

        const rawTx = Phaser.Math.Clamp(
          this.petGrid.x + Phaser.Math.FloatBetween(-2.6, 2.6),
          minB,
          maxB
        );
        const rawTy = Phaser.Math.Clamp(
          this.petGrid.y + Phaser.Math.FloatBetween(-2.6, 2.6),
          minB,
          maxB
        );
        const safe = this.clampExteriorCollision(rawTx, rawTy);
        const sx = this.petGrid.x;
        const sy = this.petGrid.y;
        const screenDx = safe.x - sx - (safe.y - sy);
        if ("setFlipX" in petSprite && typeof petSprite.setFlipX === "function") {
          if (screenDx < -0.05) petSprite.setFlipX(false);
          else if (screenDx > 0.05) petSprite.setFlipX(true);
        }

        this.tweens.addCounter({
          from: 0,
          to: 1,
          duration: 950,
          ease: "Sine.easeInOut",
          onUpdate: (tw) => {
            if (!this.petEntity) return;
            const t = tw.getValue() || 0;
            const cx = Phaser.Math.Linear(sx, safe.x, t);
            const cy = Phaser.Math.Linear(sy, safe.y, t);
            this.petGrid = { x: cx, y: cy };
            const iso = this.toIso(cx, cy);
            const hop = Math.abs(Math.sin(t * Math.PI * 4)) * -7;
            this.petEntity.setPosition(iso.x, iso.y + 6 + hop);
            this.petEntity.setDepth(cx + cy + 30);
          },
        });
      },
    });
  }

  public playPetCareFx(mode: "feed" | "drink") {
    if (!this.petEntity) return;
    const baseY = this.petEntity.y;
    this.tweens.add({
      targets: this.petEntity,
      y: baseY - 14,
      duration: 180,
      yoyo: true,
      repeat: 1,
      ease: "Quad.easeOut",
    });

    const label = mode === "feed" ? "+20% 🍖" : "+15% 💧";
    const color = mode === "feed" ? "#fde047" : "#7dd3fc";
    const txt = this.add
      .text(this.petEntity.x, this.petEntity.y - 62, label, {
        fontSize: "13px",
        fontStyle: "bold",
        color,
        stroke: "#0f172a",
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setDepth(400);
    this.fxLayer.add(txt);
    this.tweens.add({
      targets: txt,
      y: txt.y - 34,
      alpha: 0,
      duration: 1200,
      ease: "Cubic.easeOut",
      onComplete: () => txt.destroy(),
    });
  }

  // --- FLOATING UI HELPERS ---

  private createHoverIconPill(): Phaser.GameObjects.Container {
    const c = this.add.container(0, 0).setDepth(350);
    const bg = this.add.graphics();
    bg.fillStyle(0x0f172a, 0.92);
    bg.lineStyle(1.5, 0xfbbf24, 0.9);
    bg.fillRoundedRect(-18, -14, 36, 28, 14);
    bg.strokeRoundedRect(-18, -14, 36, 28, 14);
    const icon = this.add.image(0, 0, "icon_sparkles").setDisplaySize(16, 16);
    const txt = this.add
      .text(0, 0, "", { fontSize: "10px", color: "#fef3c7", fontStyle: "bold" })
      .setOrigin(0.5)
      .setVisible(false);
    c.add([bg, icon, txt]);
    return c;
  }

  private showHoverPill(x: number, y: number, iconKey: string, textOverride?: string) {
    if (!this.hoverIconPill) return;
    const icon = this.hoverIconPill.list[1] as Phaser.GameObjects.Image;
    const txt = this.hoverIconPill.list[2] as Phaser.GameObjects.Text;
    if (textOverride) {
      icon.setVisible(false);
      txt.setText(textOverride).setVisible(true);
    } else {
      txt.setVisible(false);
      icon.setTexture(iconKey).setDisplaySize(16, 16).setVisible(true);
    }
    this.hoverIconPill.setPosition(x, y).setVisible(true);
  }

  private hideHoverPill() {
    this.hoverIconPill?.setVisible(false);
  }

  private createCoupleHeartButton(): Phaser.GameObjects.Container {
    const c = this.add.container(0, 0).setDepth(360);
    const bg = this.add.circle(0, 0, 17, 0xf43f5e, 0.95);
    bg.setStrokeStyle(2, 0xfef2f2, 1);
    const icon = this.add.image(0, 0, "icon_heart_white").setDisplaySize(18, 18);
    c.add([bg, icon]);

    this.tweens.add({
      targets: c,
      scale: { from: 0.95, to: 1.12 },
      duration: 650,
      yoyo: true,
      repeat: -1,
    });

    c.setSize(36, 36);
    c.setInteractive({ useHandCursor: true });
    c.on("pointerdown", () => {
      this.playCoupleHeartCelebration();
      this.callbacks?.onCoupleHeart?.();
    });
    return c;
  }

  // --- SLEEK MINIMALIST CHARACTER ENTITIES ---

  private createCharacterEntity(
    id: "alex" | "sam",
    displayName: string,
    outfitKey: string
  ): Phaser.GameObjects.Container {
    const container = this.add.container(0, 0);

    // Soft layered drop shadow
    const shadow = this.add.graphics();
    shadow.fillStyle(0x000000, 0.16);
    shadow.fillEllipse(0, 4, 40, 16);
    shadow.fillStyle(0x000000, 0.28);
    shadow.fillEllipse(0, 4, 30, 11);
    container.add(shadow);

    const textureKey = `${id}_${outfitKey}`;
    const fallbackKey = `${id}_home_casual`;
    const chosenKey = this.textures.exists(textureKey) ? textureKey : fallbackKey;

    const sprite = this.add.sprite(0, 4, chosenKey);
    sprite.setOrigin(0.5, 0.96);
    sprite.setScale(0.2);

    this.tweens.add({
      targets: sprite,
      scaleY: 0.205,
      duration: 1300,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });

    sprite.setInteractive({ useHandCursor: true });
    sprite.on("pointerdown", () => {
      this.lastActionTime = this.time.now;
      this.playSquashAndStretch(sprite);
      soundEngine.playPop();
      this.showEmote(id, "icon_heart");
    });

    container.add(sprite);

    const nameTxt = this.add.text(0, -112, displayName, {
      fontSize: "11px",
      fontFamily: "system-ui, -apple-system, sans-serif",
      color: "#f8fafc",
      fontStyle: "bold",
      stroke: "#0f172a",
      strokeThickness: 3.5,
    });
    nameTxt.setShadow(0, 2, "#000000", 4, false, true);
    nameTxt.setOrigin(0.5);
    container.add(nameTxt);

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

  // --- UPDATE LOOP (WALK + COUPLE HEART + AUTONOMOUS IDLE) ---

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
      this.lastActionTime = this.time.now;
      this.walkStep += 0.25;
      const bounce = Math.abs(Math.sin(this.walkStep)) * -4;

      const walkBounds =
        this.viewMode === "exterior" ? this.getExteriorBounds() : this.getInteriorBounds();
      const minB = walkBounds.min + 0.3;
      const maxB = walkBounds.max - 0.3;

      const rawX = Phaser.Math.Clamp(this.p1Grid.x + dx, minB, maxB);
      const rawY = Phaser.Math.Clamp(this.p1Grid.y + dy, minB, maxB);
      const safe = this.clampExteriorCollision(rawX, rawY);
      const nextX = safe.x;
      const nextY = safe.y;
      this.p1Grid = { x: nextX, y: nextY };

      const iso = this.toIso(nextX, nextY);
      this.player1.setPosition(iso.x, iso.y + bounce);
      this.applyCharacterDepthAndOcclusion(this.player1, nextX, nextY);
      this.spawnFootstepDust(iso.x, iso.y + 4);
      soundEngine.playFootstep();

      const screenDx = this.viewMode === "interior" ? dx : dx - dy;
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
      this.applyCharacterDepthAndOcclusion(
        this.player2,
        this.p2TargetGrid.x,
        this.p2TargetGrid.y
      );
    }

    // Couple Interaction Heart Button (< 80px distance)
    if (this.player1 && this.player2 && this.coupleHeartBtn) {
      const distPx = Phaser.Math.Distance.Between(
        this.player1.x,
        this.player1.y,
        this.player2.x,
        this.player2.y
      );
      if (distPx < 80) {
        this.coupleHeartBtn.setPosition(
          (this.player1.x + this.player2.x) / 2,
          (this.player1.y + this.player2.y) / 2 - 72
        );
        this.coupleHeartBtn.setVisible(true);
      } else {
        this.coupleHeartBtn.setVisible(false);
      }
    }

    // Autonomous Idle Behavior after 10 seconds of inactivity
    const now = this.time.now;
    if (!moved && now - this.lastActionTime > 10000 && now - this.lastIdleActionTime > 5500) {
      this.lastIdleActionTime = now;
      const sprite = this.player1?.list[1] as Phaser.GameObjects.Sprite;
      if (sprite && sprite.setFlipX) {
        sprite.setFlipX(!sprite.flipX);
      }
      const idleEmotes = ["icon_music", "icon_sparkles", "icon_heart"];
      this.showEmote("alex", idleEmotes[Math.floor(Math.random() * idleEmotes.length)]);
    }
  }

  // --- PROXIMITY TOOLTIP ---

  private createProximityTooltip(): Phaser.GameObjects.Container {
    const container = this.add.container(0, 0).setDepth(999);
    const bg = this.add.graphics();
    bg.fillStyle(0x0f172a, 0.9);
    bg.lineStyle(1.5, 0xec4899, 0.9);
    bg.fillRoundedRect(-38, -13, 76, 26, 13);
    bg.strokeRoundedRect(-38, -13, 76, 26, 13);

    const txt = this.add.text(0, 0, "[E]", {
      fontSize: "10.5px",
      color: "#fbcfe8",
      fontStyle: "bold",
    });
    txt.setOrigin(0.5);
    container.add([bg, txt]);
    return container;
  }

  private createDoorEnterButton(): Phaser.GameObjects.Container {
    const container = this.add.container(0, 0).setDepth(998);
    const bg = this.add.graphics();
    bg.fillStyle(0x0f172a, 0.92);
    bg.lineStyle(2, 0xf472b6, 0.95);
    bg.fillRoundedRect(-52, -17, 104, 34, 17);
    bg.strokeRoundedRect(-52, -17, 104, 34, 17);

    const icon = this.add.image(-30, 0, "icon_door").setDisplaySize(16, 16);
    const txt = this.add
      .text(10, 0, "Vào nhà", {
        fontSize: "12px",
        fontFamily: "system-ui, -apple-system, sans-serif",
        color: "#fdf2f8",
        fontStyle: "bold",
      })
      .setOrigin(0.5);

    const hit = this.add
      .zone(0, 0, 104, 34)
      .setInteractive({ useHandCursor: true })
      .on("pointerdown", (pointer: Phaser.Input.Pointer) => {
        if (pointer.rightButtonDown()) return;
        soundEngine.playPop();
        this.callbacks?.onEnterInterior?.();
      });

    container.add([bg, icon, txt, hit]);
    return container;
  }

  private checkProximityTriggers(gx: number, gy: number) {
    if (!this.proximityTooltip) return;

    if (this.viewMode === "exterior") {
      const fp = this.getHouseFootprint();
      const carPos = this.getExteriorCarPos();
      const distDoor = Phaser.Math.Distance.Between(gx, gy, fp.doorX, fp.doorY);
      const distPet = Phaser.Math.Distance.Between(gx, gy, 1.2, 8.6);
      const distCar = Phaser.Math.Distance.Between(gx, gy, carPos.gx, carPos.gy);

      if (distDoor <= 2.4 && this.doorEnterBtn) {
        const doorIso = this.toIso(fp.doorX, fp.doorY);
        this.doorEnterBtn.setPosition(doorIso.x, doorIso.y - 68);
        this.doorEnterBtn.setVisible(true);
        this.currentProximity = "DOOR";
        this.proximityTooltip.setVisible(false);
      } else {
        this.doorEnterBtn?.setVisible(false);
        if (distPet < 1.8) {
          this.showProximity("PET", "[E] Pet", 1.2, 8.6);
        } else if (distCar < 2.2) {
          this.showProximity("CAR", "[E] Xe", carPos.gx, carPos.gy);
        } else {
          this.currentProximity = null;
          this.proximityTooltip.setVisible(false);
        }
      }
      return;
    }

    this.doorEnterBtn?.setVisible(false);

    const deskItem = this.placedDecor.find(
      (d) => d.gridX !== null && d.gridY !== null && d.item.assetUrl.includes("desk")
    );
    const deskX = deskItem?.gridX ?? 2;
    const deskY = deskItem?.gridY ?? 6;
    const distDesk = Phaser.Math.Distance.Between(gx, gy, deskX, deskY);
    const distPet = Phaser.Math.Distance.Between(gx, gy, 8.2, 8.2);

    if (distDesk < 1.8) {
      this.showProximity("DESK", "[E] Bàn", deskX, deskY);
    } else if (distPet < 1.8) {
      this.showProximity("PET", "[E] Pet", 8.2, 8.2);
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
    if (this.currentProximity === "DOOR") this.callbacks?.onEnterInterior?.();
    else if (this.currentProximity === "DESK") this.callbacks?.onInteractDesk?.();
    else if (this.currentProximity === "PET") this.callbacks?.onInteractPet?.();
    else if (this.currentProximity === "CAR") this.callbacks?.onInteractCar?.();
  }

  // --- WEBSOCKET REALTIME SYNC & EMOTES ---

  public updatePartnerPosition(data: PositionSync) {
    this.p2TargetGrid = { x: data.x, y: data.y };
  }

  public showEmote(usernameOrId: string, tokenOrIconKey: string) {
    const isP1 = usernameOrId.toLowerCase() === "alex";
    const target = isP1 ? this.player1 : this.player2;
    if (!target) return;

    const iconKey = tokenOrIconKey.startsWith("icon_")
      ? tokenOrIconKey
      : mapEmoteTokenToIconKey(tokenOrIconKey);

    const bubble = this.add.container(0, -138).setScale(0.2);
    const bg = this.add.circle(0, 0, 18, 0x0f172a, 0.92);
    bg.setStrokeStyle(2, isP1 ? 0x38bdf8 : 0xf472b6, 0.95);
    const icon = this.add.image(0, 0, iconKey).setDisplaySize(20, 20);
    bubble.add([bg, icon]);
    target.add(bubble);

    this.tweens.add({
      targets: bubble,
      scale: 1.08,
      duration: 240,
      ease: "Back.easeOut",
      onComplete: () => {
        this.tweens.add({
          targets: bubble,
          y: -162,
          alpha: 0,
          duration: 700,
          delay: 1600,
          onComplete: () => bubble.destroy(),
        });
      },
    });
  }

  public showSpeechBubble(chat: ChatMessage) {
    if (chat.emoji === ":heart:" && !chat.message) {
      this.playCoupleHeartCelebration();
      return;
    }

    if (!chat.message && chat.emoji) {
      this.showEmote(chat.username, chat.emoji);
      return;
    }

    const isP1 = chat.username.toLowerCase() === "alex";
    const target = isP1 ? this.player1 : this.player2;
    if (!target) return;

    const text = chat.message;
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
    if (this.viewMode === "interior") {
      const n = this.getInteriorBounds().count;
      const roomLeft = this.originX - (n * this.roomCellW) / 2;
      const roomTop = this.originY + 30;
      return {
        x: roomLeft + (gx + 0.5) * this.roomCellW,
        y: roomTop + (gy + 0.5) * this.roomCellH,
      };
    }
    const isoX = this.originX + (gx - gy) * (this.tileW / 2);
    const isoY = this.originY + (gx + gy) * (this.tileH / 2);
    return { x: isoX, y: isoY };
  }

  private fromIso(screenX: number, screenY: number) {
    if (this.viewMode === "interior") {
      const n = this.getInteriorBounds().count;
      const roomLeft = this.originX - (n * this.roomCellW) / 2;
      const roomTop = this.originY + 30;
      return {
        x: (screenX - roomLeft) / this.roomCellW - 0.5,
        y: (screenY - roomTop) / this.roomCellH - 0.5,
      };
    }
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
    if (this.viewMode === "interior") {
      g.fillRect(cx - this.roomCellW / 2, cy - this.roomCellH / 2, this.roomCellW, this.roomCellH);
      return;
    }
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
    if (this.viewMode === "interior") {
      g.strokeRect(cx - this.roomCellW / 2, cy - this.roomCellH / 2, this.roomCellW, this.roomCellH);
      return;
    }
    g.beginPath();
    g.moveTo(cx, cy - h / 2);
    g.lineTo(cx + w / 2, cy);
    g.lineTo(cx, cy + h / 2);
    g.lineTo(cx - w / 2, cy);
    g.closePath();
    g.strokePath();
  }
}
