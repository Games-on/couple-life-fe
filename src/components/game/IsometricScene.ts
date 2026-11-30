import * as Phaser from "phaser";
import { PositionSync, ChatMessage } from "@/types/interaction";

export interface SceneCallbacks {
  onLocalMove?: (x: number, y: number, anim: string) => void;
  onInteractDesk?: () => void;
  onInteractPet?: () => void;
  onInteractGym?: () => void;
  onInteractFountain?: () => void;
  onInteractPool?: () => void;
  onInteractGarage?: () => void;
}

export interface SceneConfigData {
  callbacks?: SceneCallbacks;
  houseLevel?: number;
  p1Outfit?: string;
  p2Outfit?: string;
  timeOfDay?: "day" | "sunset" | "night";
}

export class IsometricScene extends Phaser.Scene {
  private callbacks?: SceneCallbacks;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasdKeys!: { [key: string]: Phaser.Input.Keyboard.Key };

  // Environment & Configuration
  private houseLevel: number = 1;
  private p1Outfit: string = "cozy";
  private p2Outfit: string = "cozy";
  private timeOfDay: "day" | "sunset" | "night" = "day";

  // Characters
  private player1!: Phaser.GameObjects.Container;
  private player2!: Phaser.GameObjects.Container;
  private p1Sprite!: Phaser.GameObjects.Sprite | Phaser.GameObjects.Container;
  private p2Sprite!: Phaser.GameObjects.Sprite | Phaser.GameObjects.Container;

  // Scene Environment Containers
  private environmentContainer!: Phaser.GameObjects.Container;
  private ambientOverlay!: Phaser.GameObjects.Rectangle;
  private fairyLights: Phaser.GameObjects.Arc[] = [];
  private poolShimmerObjects: Phaser.GameObjects.GameObject[] = [];

  // Coordinate system & Origin
  private tileW = 68;
  private tileH = 34;
  private originX = 540;
  private originY = 160;

  // Grid coordinates
  private p1Grid = { x: 5, y: 5 };
  private p2TargetGrid = { x: 7, y: 5 };
  private p1Screen = { x: 0, y: 0 };
  private p2Screen = { x: 0, y: 0 };

  // Interaction markers
  private proximityTooltip?: Phaser.GameObjects.Container;
  private currentProximity: string | null = null;

  // Walk animation timer
  private walkStep = 0;

  constructor() {
    super({ key: "IsometricScene" });
  }

  init(data: SceneConfigData) {
    if (data.callbacks) this.callbacks = data.callbacks;
    if (data.houseLevel) this.houseLevel = data.houseLevel;
    if (data.p1Outfit) this.p1Outfit = data.p1Outfit;
    if (data.p2Outfit) this.p2Outfit = data.p2Outfit;
    if (data.timeOfDay) this.timeOfDay = data.timeOfDay;
  }

  preload() {
    // 1. House Visual Tiers
    this.load.svg("house_1", "/assets/houses/house_level1.svg", { width: 400, height: 320 });
    this.load.svg("house_2", "/assets/houses/house_level2.svg", { width: 460, height: 360 });
    this.load.svg("house_3", "/assets/houses/house_level3.svg", { width: 540, height: 440 });
    this.load.image("mansion_4", "/assets/houses/mansion_level4.jpg");

    // 2. Vehicles
    this.load.svg("car_hatchback", "/assets/vehicles/car_hatchback_red.svg", { width: 180, height: 120 });
    this.load.svg("car_suv", "/assets/vehicles/car_suv_blue.svg", { width: 200, height: 140 });
    this.load.svg("car_supercar", "/assets/vehicles/car_supercar.svg", { width: 220, height: 130 });

    // 3. Props & Interactive Decor
    this.load.svg("stone_fountain", "/assets/decor/stone_fountain.svg", { width: 160, height: 160 });
    this.load.svg("study_desk", "/assets/furniture/study_desk.svg", { width: 160, height: 140 });
    this.load.svg("pet_dragon", "/assets/furniture/pet_dragon.svg", { width: 160, height: 150 });

    // 4. Paper-doll Characters
    this.load.svg("alex_cozy", "/assets/characters/alex_cozy.svg", { width: 90, height: 108 });
    this.load.svg("alex_sport", "/assets/characters/alex_sport.svg", { width: 90, height: 108 });
    this.load.svg("alex_academic", "/assets/characters/alex_academic.svg", { width: 90, height: 108 });
    this.load.svg("alex_gala", "/assets/characters/alex_gala.svg", { width: 90, height: 108 });

    this.load.svg("sam_cozy", "/assets/characters/sam_cozy.svg", { width: 90, height: 108 });
    this.load.svg("sam_sport", "/assets/characters/sam_sport.svg", { width: 90, height: 108 });
    this.load.svg("sam_academic", "/assets/characters/sam_academic.svg", { width: 90, height: 108 });
    this.load.svg("sam_gala", "/assets/characters/sam_gala.svg", { width: 90, height: 108 });
  }

  create() {
    this.cameras.main.setBackgroundColor("#0f0c1b");

    // Container holding background estate & house architecture
    this.environmentContainer = this.add.container(0, 0);

    // Render the active House Level
    this.renderCurrentEstate();

    // Create Paper-Doll Character Avatars
    this.player1 = this.createPaperDollAvatar("alex", "Alex (Bạn)", this.p1Outfit);
    this.player2 = this.createPaperDollAvatar("sam", "Sam (Người Ấy)", this.p2Outfit);

    const p1Iso = this.toIso(this.p1Grid.x, this.p1Grid.y);
    this.player1.setPosition(p1Iso.x, p1Iso.y);
    this.p1Screen = { x: p1Iso.x, y: p1Iso.y };

    const p2Iso = this.toIso(this.p2TargetGrid.x, this.p2TargetGrid.y);
    this.player2.setPosition(p2Iso.x, p2Iso.y);
    this.p2Screen = { x: p2Iso.x, y: p2Iso.y };

    // Floating Proximity Tooltip
    this.proximityTooltip = this.createProximityTooltip();
    this.proximityTooltip.setVisible(false);

    // Ambient Lighting & Time of Day Tint Overlay
    this.ambientOverlay = this.add.rectangle(
      0,
      0,
      this.scale.width * 2,
      this.scale.height * 2,
      0x000000,
      0
    );
    this.ambientOverlay.setDepth(900);
    this.applyTimeOfDayOverlay(this.timeOfDay);

    // Setup Keyboard Controls
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.wasdKeys = this.input.keyboard.addKeys("W,A,S,D,E,SPACE") as {
        [key: string]: Phaser.Input.Keyboard.Key;
      };
    }

    // Click on Ground to Move
    this.input.on("pointerdown", (pointer: Phaser.Input.Pointer) => {
      // Ignore clicks on UI elements
      if (pointer.y < 80) return;

      const grid = this.fromIso(pointer.x, pointer.y);
      if (grid.x >= 0.5 && grid.x <= 9.5 && grid.y >= 0.5 && grid.y <= 9.5) {
        this.p1Grid = {
          x: Phaser.Math.Clamp(Math.round(grid.x), 1, 9),
          y: Phaser.Math.Clamp(Math.round(grid.y), 1, 9),
        };
        const iso = this.toIso(this.p1Grid.x, this.p1Grid.y);
        this.player1.setPosition(iso.x, iso.y);
        this.player1.setDepth(this.p1Grid.x + this.p1Grid.y + 10);
        this.callbacks?.onLocalMove?.(this.p1Grid.x, this.p1Grid.y, "walk");
        this.checkProximityTriggers(this.p1Grid.x, this.p1Grid.y);
      }
    });

    // Key 'E' or Space interaction
    this.input.keyboard?.on("keydown-E", () => this.triggerInteraction());
    this.input.keyboard?.on("keydown-SPACE", () => this.triggerInteraction());

    // Window Resize Handling
    this.scale.on("resize", (gameSize: Phaser.Structs.Size) => {
      this.centerScene(gameSize.width, gameSize.height);
      if (this.ambientOverlay) {
        this.ambientOverlay.setSize(gameSize.width * 2, gameSize.height * 2);
      }
    });
    this.centerScene(this.scale.width, this.scale.height);
  }

  private centerScene(w: number, h: number) {
    this.originX = Math.round(w / 2);
    this.originY = Math.max(130, Math.round(h * 0.23));
    this.cameras.main.centerOn(this.originX, this.originY + 160);
  }

  // --- ESTATE RENDERING BY TIER ---

  public setHouseLevel(level: number) {
    if (this.houseLevel === level) return;
    this.houseLevel = level;
    this.renderCurrentEstate();
  }

  public setOutfits(p1: string, p2: string) {
    this.p1Outfit = p1;
    this.p2Outfit = p2;
    this.updateCharacterSprite(this.player1, "alex", p1);
    this.updateCharacterSprite(this.player2, "sam", p2);
  }

  public setTimeOfDay(time: "day" | "sunset" | "night") {
    this.timeOfDay = time;
    this.applyTimeOfDayOverlay(time);
  }

  private renderCurrentEstate() {
    this.environmentContainer.removeAll(true);
    this.fairyLights = [];
    this.poolShimmerObjects = [];

    if (this.houseLevel === 4) {
      // 👑 LEVEL 4: THE LUXURY DREAM MANSION (User's Reference Image)
      this.renderLevel4LuxuryMansion();
    } else if (this.houseLevel === 3) {
      // 🏰 LEVEL 3: CONTEMPORARY 2-STORY VILLA & POOL
      this.renderLevel3Villa();
    } else if (this.houseLevel === 2) {
      // 🏡 LEVEL 2: MODERN TOWNHOUSE & GARDEN + RED HATCHBACK
      this.renderLevel2Townhouse();
    } else {
      // 🏠 LEVEL 1: STARTER COZY TIMBER CABIN
      this.renderLevel1Cabin();
    }
  }

  // --- TIER 4: LUXURY DREAM MANSION ---
  private renderLevel4LuxuryMansion() {
    const centerIso = this.toIso(5, 5);

    // 1. Background Estate Illustration
    if (this.textures.exists("mansion_4")) {
      const mansionImg = this.add.image(centerIso.x, centerIso.y - 40, "mansion_4");
      mansionImg.setDisplaySize(720, 720);
      mansionImg.setDepth(1);
      this.environmentContainer.add(mansionImg);
    } else {
      // Procedural Fallback if texture not yet loaded
      this.drawProceduralGround(10, 10);
    }

    // 2. Animated Swimming Pool Water Shimmer (Located near centerIso.x, centerIso.y + 40)
    const poolG = this.add.graphics();
    poolG.setDepth(2);
    poolG.fillStyle(0x38b2ac, 0.25);
    poolG.fillRoundedRect(centerIso.x - 70, centerIso.y + 35, 95, 65, 8);
    this.environmentContainer.add(poolG);

    // Ripple highlight tween
    const ripple = this.add.ellipse(centerIso.x - 22, centerIso.y + 68, 50, 18);
    ripple.setStrokeStyle(1.5, 0xe6fffa, 0.6);
    ripple.setDepth(3);
    this.tweens.add({
      targets: ripple,
      scaleX: 1.25,
      scaleY: 1.25,
      alpha: { from: 0.8, to: 0.1 },
      duration: 2200,
      repeat: -1,
      yoyo: false,
    });
    this.environmentContainer.add(ripple);

    // 3. Twinkling String Fairy Lights on Rooftop Terrace
    const lightCoords = [
      { x: centerIso.x - 130, y: centerIso.y - 250 },
      { x: centerIso.x - 100, y: centerIso.y - 265 },
      { x: centerIso.x - 70, y: centerIso.y - 275 },
      { x: centerIso.x - 40, y: centerIso.y - 280 },
      { x: centerIso.x - 10, y: centerIso.y - 275 },
      { x: centerIso.x + 20, y: centerIso.y - 265 },
      { x: centerIso.x + 50, y: centerIso.y - 250 },
      { x: centerIso.x + 80, y: centerIso.y - 235 },
      { x: centerIso.x + 110, y: centerIso.y - 220 },
      { x: centerIso.x + 130, y: centerIso.y - 205 },
    ];

    lightCoords.forEach((coord, idx) => {
      const bulb = this.add.circle(coord.x, coord.y, 3.5, 0xfef08a);
      bulb.setDepth(4);
      const glow = this.add.circle(coord.x, coord.y, 7, 0xf6ad55, 0.4);
      glow.setDepth(4);

      // Twinkle animation
      this.tweens.add({
        targets: [bulb, glow],
        alpha: { from: 0.4, to: 1.0 },
        duration: 1000 + (idx % 4) * 300,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut",
      });

      this.fairyLights.push(bulb);
      this.environmentContainer.add([glow, bulb]);
    });

    // 4. Interactive Hotspots & Overlay Badges
    this.createInteractiveHotspot(centerIso.x - 180, centerIso.y + 70, "FOUNTAIN", "⛲ Đài Phun Nước");
    this.createInteractiveHotspot(centerIso.x - 22, centerIso.y + 68, "POOL", "🏊 Hồ Bơi Vô Cực");
    this.createInteractiveHotspot(centerIso.x + 130, centerIso.y + 110, "GARAGE", "🏎️ Gara Siêu Xe");
    this.createInteractiveHotspot(centerIso.x - 90, centerIso.y - 50, "DESK", "📝 Bàn Học & Note");
    this.createInteractiveHotspot(centerIso.x + 90, centerIso.y - 40, "PET", "🐉 Tổ Ấm Bé Rồng");
  }

  // --- TIER 3: CONTEMPORARY 2-STORY VILLA ---
  private renderLevel3Villa() {
    this.drawProceduralGround(10, 10);

    const centerIso = this.toIso(5, 5);

    // Villa SVG building graphic
    if (this.textures.exists("house_3")) {
      const villa = this.add.image(centerIso.x - 40, centerIso.y - 90, "house_3");
      villa.setDepth(3);
      this.environmentContainer.add(villa);
    }

    // Blue SUV Car in driveway
    if (this.textures.exists("car_suv")) {
      const suv = this.add.image(centerIso.x - 150, centerIso.y + 80, "car_suv");
      suv.setDepth(8);
      this.environmentContainer.add(suv);
    }

    // Study Desk & Pet Dragon
    this.renderSharedIndoorProps();
  }

  // --- TIER 2: MODERN TOWNHOUSE & GARDEN ---
  private renderLevel2Townhouse() {
    this.drawProceduralGround(10, 10);

    const centerIso = this.toIso(5, 5);

    // Townhouse SVG
    if (this.textures.exists("house_2")) {
      const house2 = this.add.image(centerIso.x - 20, centerIso.y - 70, "house_2");
      house2.setDepth(3);
      this.environmentContainer.add(house2);
    }

    // Hatchback Red Car
    if (this.textures.exists("car_hatchback")) {
      const car = this.add.image(centerIso.x - 160, centerIso.y + 60, "car_hatchback");
      car.setDepth(8);
      this.environmentContainer.add(car);
    }

    // Shared indoor props
    this.renderSharedIndoorProps();
  }

  // --- TIER 1: STARTER COZY LOG CABIN ---
  private renderLevel1Cabin() {
    // 1. Draw Outdoor Grass & Stone Pathway
    this.drawProceduralGround(10, 10);

    // 2. Cabin House Facade / Foundation
    const centerIso = this.toIso(5, 5);
    if (this.textures.exists("house_1")) {
      const cabin = this.add.image(centerIso.x - 20, centerIso.y - 70, "house_1");
      cabin.setDepth(3);
      this.environmentContainer.add(cabin);
    }

    // 3. Shared indoor props
    this.renderSharedIndoorProps();
  }

  // --- SHARED PROPS & INTERACTION ANCHORS ---
  private renderSharedIndoorProps() {
    // Study desk at (2, 6)
    const deskIso = this.toIso(2, 6);
    if (this.textures.exists("study_desk")) {
      const desk = this.add.image(deskIso.x, deskIso.y, "study_desk");
      desk.setDepth(2 + 6 + 4);
      this.environmentContainer.add(desk);
    }

    // Baby dragon nest at (4, 8)
    const petIso = this.toIso(4, 8);
    if (this.textures.exists("pet_dragon")) {
      const pet = this.add.image(petIso.x, petIso.y, "pet_dragon");
      pet.setDepth(4 + 8 + 4);
      this.environmentContainer.add(pet);
    }
  }

  private drawProceduralGround(cols: number, rows: number) {
    const g = this.add.graphics();
    g.setDepth(0);

    // Yard lawn around perimeter (-3 to 13)
    for (let x = -3; x <= 13; x++) {
      for (let y = -2; y <= 13; y++) {
        const iso = this.toIso(x, y);
        const isLawn = (x + y) % 2 === 0;

        if (x >= 0 && x < cols && y >= 0 && y < rows) {
          // Hardwood indoor floor
          const woodColor = (x + y) % 2 === 0 ? 0xb7791f : 0x975a16;
          g.fillStyle(woodColor, 0.95);
          this.fillIsoDiamond(g, iso.x, iso.y, this.tileW, this.tileH);
          g.lineStyle(1, 0x744210, 0.3);
          this.strokeIsoDiamond(g, iso.x, iso.y, this.tileW, this.tileH);
        } else {
          // Lush outdoor lawn
          g.fillStyle(isLawn ? 0x22543d : 0x1c4532, 0.85);
          this.fillIsoDiamond(g, iso.x, iso.y, this.tileW, this.tileH);
        }
      }
    }

    // Stone pathway from door (5, 10) downwards
    for (let py = 10; py <= 13; py++) {
      const iso = this.toIso(5, py);
      g.fillStyle(0x718096, 0.9);
      this.fillIsoDiamond(g, iso.x, iso.y, this.tileW * 0.9, this.tileH * 0.9);
    }

    this.environmentContainer.add(g);
  }

  private createInteractiveHotspot(
    x: number,
    y: number,
    type: string,
    label: string
  ) {
    const container = this.add.container(x, y);
    container.setDepth(99);

    const pin = this.add.graphics();
    pin.fillStyle(0x0f172a, 0.85);
    pin.lineStyle(1.5, 0xec4899, 0.9);
    pin.fillRoundedRect(-50, -12, 100, 24, 12);
    pin.strokeRoundedRect(-50, -12, 100, 24, 12);

    const txt = this.add.text(0, 0, label, {
      fontSize: "10px",
      color: "#fbcfe8",
      fontStyle: "bold",
    });
    txt.setOrigin(0.5);

    // Click on Hotspot to trigger
    container.setSize(100, 24);
    container.setInteractive({ useHandCursor: true });
    container.on("pointerdown", () => {
      this.triggerDirectHotspot(type);
    });

    container.add([pin, txt]);
    this.environmentContainer.add(container);
  }

  private triggerDirectHotspot(type: string) {
    if (type === "FOUNTAIN") this.callbacks?.onInteractFountain?.();
    else if (type === "POOL") this.callbacks?.onInteractPool?.();
    else if (type === "GARAGE") this.callbacks?.onInteractGarage?.();
    else if (type === "DESK") this.callbacks?.onInteractDesk?.();
    else if (type === "PET") this.callbacks?.onInteractPet?.();
  }

  // --- PAPER-DOLL CHARACTER CREATION & ANIMATION ---

  private createPaperDollAvatar(
    id: "alex" | "sam",
    displayName: string,
    outfit: string
  ): Phaser.GameObjects.Container {
    const container = this.add.container(0, 0);

    // 1. Soft Dynamic Shadow
    const shadow = this.add.graphics();
    shadow.fillStyle(0x000000, 0.35);
    shadow.fillEllipse(0, 8, 30, 12);
    container.add(shadow);

    // 2. Character SVG Sprite / Paper-Doll Texture
    const textureKey = `${id}_${outfit}`;
    const fallbackKey = `${id}_cozy`;
    const finalKey = this.textures.exists(textureKey) ? textureKey : fallbackKey;

    let sprite: Phaser.GameObjects.Sprite | Phaser.GameObjects.Container;

    if (this.textures.exists(finalKey)) {
      const charSprite = this.add.sprite(0, -28, finalKey);
      charSprite.setScale(0.85);

      // Subtle breathing idle tween
      this.tweens.add({
        targets: charSprite,
        scaleY: 0.88,
        duration: 1200,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut",
      });

      sprite = charSprite;
    } else {
      // Procedural Vector Chibi Avatar fallback
      sprite = this.createFallbackVectorChibi(id);
    }
    container.add(sprite);

    // 3. Nameplate Badge with Heart Icon
    const badge = this.add.container(0, -70);
    const bg = this.add.graphics();
    const borderCol = id === "alex" ? 0x3b82f6 : 0xec4899;
    bg.fillStyle(0x0f172a, 0.88);
    bg.lineStyle(1.5, borderCol, 0.85);
    bg.fillRoundedRect(-44, -9, 88, 18, 9);
    bg.strokeRoundedRect(-44, -9, 88, 18, 9);

    const txt = this.add.text(0, 0, displayName, {
      fontSize: "10px",
      color: "#ffffff",
      fontStyle: "bold",
    });
    txt.setOrigin(0.5);
    badge.add([bg, txt]);
    container.add(badge);

    return container;
  }

  private updateCharacterSprite(
    container: Phaser.GameObjects.Container,
    id: "alex" | "sam",
    outfit: string
  ) {
    if (!container) return;
    const textureKey = `${id}_${outfit}`;
    if (!this.textures.exists(textureKey)) return;

    // Index 1 is the sprite
    const spriteObj = container.list[1] as Phaser.GameObjects.Sprite;
    if (spriteObj && spriteObj.setTexture) {
      spriteObj.setTexture(textureKey);
    }
  }

  private createFallbackVectorChibi(id: "alex" | "sam"): Phaser.GameObjects.Container {
    const g = this.add.graphics();
    const outfitColor = id === "alex" ? 0x3b82f6 : 0xec4899;
    const hairColor = id === "alex" ? 0x4a3728 : 0x7c3f00;

    // Body
    g.fillStyle(outfitColor, 1);
    g.fillRoundedRect(-10, -20, 20, 18, 4);

    // Head
    g.fillStyle(0xffdfba, 1);
    g.fillCircle(0, -30, 13);
    // Blush
    g.fillStyle(0xfb7185, 0.6);
    g.fillCircle(-6, -27, 3);
    g.fillCircle(6, -27, 3);
    // Eyes
    g.fillStyle(0x1a202c, 1);
    g.fillCircle(-4, -31, 3);
    g.fillCircle(4, -31, 3);
    // Hair
    g.fillStyle(hairColor, 1);
    g.fillCircle(0, -35, 13);
    g.fillRoundedRect(-12, -38, 24, 8, 3);

    const cont = this.add.container(0, 0);
    cont.add(g);
    return cont;
  }

  // --- TIME OF DAY AMBIENCE OVERLAY ---
  private applyTimeOfDayOverlay(time: "day" | "sunset" | "night") {
    if (!this.ambientOverlay) return;

    if (time === "night") {
      this.ambientOverlay.setFillStyle(0x090a1a, 0.52);
    } else if (time === "sunset") {
      this.ambientOverlay.setFillStyle(0xdd6b20, 0.16);
    } else {
      // Day
      this.ambientOverlay.setFillStyle(0x000000, 0);
    }
  }

  // --- GAME TICK & MOVEMENT UPDATE ---
  override update() {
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
      const bounce = Math.sin(this.walkStep) * 3;

      const nextX = Phaser.Math.Clamp(this.p1Grid.x + dx, 0.8, 9.2);
      const nextY = Phaser.Math.Clamp(this.p1Grid.y + dy, 0.8, 9.2);
      this.p1Grid = { x: nextX, y: nextY };

      const iso = this.toIso(nextX, nextY);
      this.player1.setPosition(iso.x, iso.y + bounce);
      this.player1.setDepth(nextX + nextY + 10);

      // Facing direction flip
      const sprite = this.player1.list[1] as Phaser.GameObjects.Sprite;
      if (sprite && sprite.setFlipX) {
        if (dx < 0) sprite.setFlipX(true);
        else if (dx > 0) sprite.setFlipX(false);
      }

      this.callbacks?.onLocalMove?.(nextX, nextY, "walk");
      this.checkProximityTriggers(nextX, nextY);
    }

    // Smooth Interpolation for Partner (Player 2)
    if (this.player2) {
      const targetIso = this.toIso(this.p2TargetGrid.x, this.p2TargetGrid.y);
      this.p2Screen.x = Phaser.Math.Linear(this.player2.x, targetIso.x, 0.12);
      this.p2Screen.y = Phaser.Math.Linear(this.player2.y, targetIso.y, 0.12);
      this.player2.setPosition(this.p2Screen.x, this.p2Screen.y);
      this.player2.setDepth(this.p2TargetGrid.x + this.p2TargetGrid.y + 10);
    }
  }

  // --- PROXIMITY TOOLTIP & INTERACTION ---
  private createProximityTooltip(): Phaser.GameObjects.Container {
    const container = this.add.container(0, 0);
    container.setDepth(999);

    const bg = this.add.graphics();
    bg.fillStyle(0x1e1b2e, 0.95);
    bg.lineStyle(1.5, 0xec4899, 1);
    bg.fillRoundedRect(-100, -15, 200, 30, 8);
    bg.strokeRoundedRect(-100, -15, 200, 30, 8);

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

    const distDesk = Phaser.Math.Distance.Between(gx, gy, 2, 6);
    const distPet = Phaser.Math.Distance.Between(gx, gy, 4, 8);
    const distGym = Phaser.Math.Distance.Between(gx, gy, 7, 7);

    if (distDesk < 1.6) {
      this.showProximity("DESK", "📝 Bàn Học: Nhấn [E] xem Sổ Tri Thức & Note", 2, 6);
    } else if (distPet < 1.6) {
      this.showProximity("PET", "🐉 Bé Rồng: Nhấn [E] để Cho Ăn", 4, 8);
    } else if (distGym < 1.6) {
      this.showProximity("GYM", "💪 Thể Chất: Nhấn [E] xem Nhiệm vụ Thể thao", 7, 7);
    } else {
      this.currentProximity = null;
      this.proximityTooltip.setVisible(false);
    }
  }

  private showProximity(type: string, message: string, atGx: number, atGy: number) {
    this.currentProximity = type;
    const iso = this.toIso(atGx, atGy);
    this.proximityTooltip?.setPosition(iso.x, iso.y - 55);

    const txt = this.proximityTooltip?.list[1] as Phaser.GameObjects.Text;
    if (txt) txt.setText(message);

    this.proximityTooltip?.setVisible(true);
  }

  private triggerInteraction() {
    if (this.currentProximity === "DESK") {
      this.callbacks?.onInteractDesk?.();
    } else if (this.currentProximity === "PET") {
      this.callbacks?.onInteractPet?.();
    } else if (this.currentProximity === "GYM") {
      this.callbacks?.onInteractGym?.();
    }
  }

  // --- EXTERNAL WEBSOCKET EVENTS ---
  public updatePartnerPosition(data: PositionSync) {
    this.p2TargetGrid = { x: data.x, y: data.y };
  }

  public showSpeechBubble(chat: ChatMessage) {
    const isP1 = chat.username.toLowerCase() === "alex";
    const target = isP1 ? this.player1 : this.player2;
    if (!target) return;

    const text = chat.emoji ? `${chat.emoji} ${chat.message}` : chat.message;
    const bubble = this.add.container(0, -90);

    const txt = this.add.text(0, 0, text, {
      fontSize: "12px",
      color: "#0f172a",
      fontStyle: "600",
      wordWrap: { width: 160 },
    });
    txt.setOrigin(0.5);

    const pad = 10;
    const bg = this.add.graphics();
    bg.fillStyle(0xffffff, 0.98);
    bg.fillRoundedRect(
      -txt.width / 2 - pad,
      -txt.height / 2 - pad,
      txt.width + pad * 2,
      txt.height + pad * 2,
      8
    );
    // Bubble pointer
    bg.beginPath();
    bg.moveTo(-5, txt.height / 2 + pad);
    bg.lineTo(5, txt.height / 2 + pad);
    bg.lineTo(0, txt.height / 2 + pad + 6);
    bg.closePath();
    bg.fillPath();

    bubble.add([bg, txt]);
    target.add(bubble);

    // Auto dismiss
    this.tweens.add({
      targets: bubble,
      alpha: 0,
      y: -100,
      duration: 600,
      delay: 4000,
      onComplete: () => {
        bubble.destroy();
      },
    });
  }

  // Geometry conversions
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
    g.moveTo(cx, cy);
    g.lineTo(cx + w / 2, cy + h / 2);
    g.lineTo(cx, cy + h);
    g.lineTo(cx - w / 2, cy + h / 2);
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
    g.moveTo(cx, cy);
    g.lineTo(cx + w / 2, cy + h / 2);
    g.lineTo(cx, cy + h);
    g.lineTo(cx - w / 2, cy + h / 2);
    g.closePath();
    g.strokePath();
  }
}
