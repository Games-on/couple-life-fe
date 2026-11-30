import * as Phaser from "phaser";
import { PositionSync, ChatMessage } from "@/types/interaction";

export interface SceneCallbacks {
  onLocalMove?: (x: number, y: number, anim: string) => void;
  onInteractDesk?: () => void;
  onInteractPet?: () => void;
  onInteractGym?: () => void;
}

export class IsometricScene extends Phaser.Scene {
  private callbacks?: SceneCallbacks;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasdKeys!: { [key: string]: Phaser.Input.Keyboard.Key };

  // Characters
  private player1!: Phaser.GameObjects.Container;
  private player2!: Phaser.GameObjects.Container;
  private p1AvatarGraphics!: Phaser.GameObjects.Graphics;
  private p2AvatarGraphics!: Phaser.GameObjects.Graphics;
  private p1BubbleContainer?: Phaser.GameObjects.Container;
  private p2BubbleContainer?: Phaser.GameObjects.Container;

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

  init(data: { callbacks?: SceneCallbacks }) {
    this.callbacks = data.callbacks;
  }

  create() {
    this.cameras.main.setBackgroundColor("#131022");

    // 1. Draw Outdoor Grass & Stone Path (Surrounding Yard)
    this.drawOutdoorYard();

    // 2. Draw Driveway & Parked Hatchback Car
    this.drawDrivewayAndCar();

    // 3. Draw Wooden Porch & Foundation
    this.drawHouseFoundation();

    // 4. Draw Wooden Floor (10x10 Room)
    this.drawRoomFloor(10, 10);

    // 5. Draw Wooden House Walls with Window & Trim
    this.drawHouseWalls();

    // 6. Draw Detailed Furniture & Zones
    this.drawFurniture();

    // 7. Create Upgraded Chibi Character Avatars
    this.player1 = this.createChibiCharacter("alex", "Alex (Bạn)", 0x3b82f6, 0x1d4ed8, 0x4a3728);
    this.player2 = this.createChibiCharacter("sam", "Sam (Người Ấy)", 0xec4899, 0xbe185d, 0x7c3f00);

    const p1Iso = this.toIso(this.p1Grid.x, this.p1Grid.y);
    this.player1.setPosition(p1Iso.x, p1Iso.y);
    this.p1Screen = { x: p1Iso.x, y: p1Iso.y };

    const p2Iso = this.toIso(this.p2TargetGrid.x, this.p2TargetGrid.y);
    this.player2.setPosition(p2Iso.x, p2Iso.y);
    this.p2Screen = { x: p2Iso.x, y: p2Iso.y };

    // 8. Create Proximity Floating Tooltip Container
    this.proximityTooltip = this.createProximityTooltip();
    this.proximityTooltip.setVisible(false);

    // 9. Input Setup
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.wasdKeys = this.input.keyboard.addKeys("W,A,S,D,E,SPACE") as {
        [key: string]: Phaser.Input.Keyboard.Key;
      };
    }

    // 10. Click to Move
    this.input.on("pointerdown", (pointer: Phaser.Input.Pointer) => {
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

    // 11. Key 'E' or Space interaction
    this.input.keyboard?.on("keydown-E", () => {
      this.triggerInteraction();
    });
    this.input.keyboard?.on("keydown-SPACE", () => {
      this.triggerInteraction();
    });

    // Handle Window Resize dynamically
    this.scale.on("resize", (gameSize: Phaser.Structs.Size) => {
      this.centerScene(gameSize.width, gameSize.height);
    });
    this.centerScene(this.scale.width, this.scale.height);
  }

  private centerScene(w: number, h: number) {
    this.originX = Math.round(w / 2) - 30;
    this.originY = Math.max(120, Math.round(h * 0.22));
    // Re-adjust camera if needed
    this.cameras.main.centerOn(this.originX, this.originY + 160);
  }

  override update() {
    let moved = false;
    let dx = 0;
    let dy = 0;
    const speed = 0.06;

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

  // --- DRAWING ENVIRONMENT & HOUSE ---

  private drawOutdoorYard() {
    const g = this.add.graphics();

    // Draw yard lawn grid outside house boundaries (-3 to 13)
    for (let x = -3; x <= 13; x++) {
      for (let y = -2; y <= 13; y++) {
        // Skip inside room
        if (x >= 0 && x <= 9 && y >= 0 && y <= 9) continue;

        const iso = this.toIso(x, y);
        const isLawn = (x + y) % 2 === 0;
        g.fillStyle(isLawn ? 0x22543d : 0x1c4532, 0.85);

        this.fillIsoDiamond(g, iso.x, iso.y, this.tileW, this.tileH);
      }
    }

    // Stone pathway from door (5, 10) downwards
    for (let py = 10; py <= 13; py++) {
      const iso = this.toIso(5, py);
      g.fillStyle(0x718096, 0.9);
      this.fillIsoDiamond(g, iso.x, iso.y, this.tileW * 0.9, this.tileH * 0.9);
    }

    // Yard Flower Bushes
    this.drawBush(-1, 2, 0x48bb78, 0xed64a6);
    this.drawBush(11, 3, 0x38a169, 0xf6e05e);
    this.drawBush(11, 7, 0x48bb78, 0xf687b3);
  }

  private drawDrivewayAndCar() {
    const g = this.add.graphics();

    // Driveway gravel / asphalt at (-3, 6) to (-1, 10)
    for (let x = -3; x <= -1; x++) {
      for (let y = 6; y <= 10; y++) {
        const iso = this.toIso(x, y);
        g.fillStyle(0x2d3748, 1);
        this.fillIsoDiamond(g, iso.x, iso.y, this.tileW, this.tileH);
      }
    }

    // Hatchback Red Car parked at (-2, 8)
    const carIso = this.toIso(-2, 8);
    const car = this.add.container(carIso.x, carIso.y - 10);
    car.setDepth(15);

    const cg = this.add.graphics();
    // Shadow
    cg.fillStyle(0x000000, 0.4);
    cg.fillEllipse(0, 16, 80, 36);

    // Car lower body (Red)
    cg.fillStyle(0xe53e3e, 1);
    cg.fillRoundedRect(-36, -14, 72, 28, 8);

    // Car upper cabin & windows
    cg.fillStyle(0x9b2c2c, 1);
    cg.fillRoundedRect(-22, -30, 48, 20, 6);
    cg.fillStyle(0x90cdf4, 0.8); // glass
    cg.fillRoundedRect(-18, -26, 40, 14, 4);

    // Headlights & Wheels
    cg.fillStyle(0xfefcbf, 1);
    cg.fillCircle(30, 0, 4);
    cg.fillStyle(0x1a202c, 1);
    cg.fillCircle(-24, 12, 6);
    cg.fillCircle(20, 12, 6);

    const carLabel = this.add.text(0, -42, "Hatchback Đỏ", {
      fontSize: "10px",
      color: "#feb2b2",
      backgroundColor: "#1a202caa",
      padding: { x: 4, y: 2 },
    });
    carLabel.setOrigin(0.5);

    car.add([cg, carLabel]);
  }

  private drawHouseFoundation() {
    const g = this.add.graphics();
    // Foundation edge shadow
    const leftCorner = this.toIso(0, 10);
    const bottomCorner = this.toIso(10, 10);
    const rightCorner = this.toIso(10, 0);

    g.fillStyle(0x1a162b, 0.9);
    g.beginPath();
    g.moveTo(leftCorner.x, leftCorner.y + this.tileH / 2);
    g.lineTo(bottomCorner.x, bottomCorner.y + this.tileH / 2);
    g.lineTo(bottomCorner.x, bottomCorner.y + this.tileH / 2 + 16);
    g.lineTo(leftCorner.x, leftCorner.y + this.tileH / 2 + 16);
    g.closePath();
    g.fillPath();

    g.fillStyle(0x27213d, 0.9);
    g.beginPath();
    g.moveTo(bottomCorner.x, bottomCorner.y + this.tileH / 2);
    g.lineTo(rightCorner.x, rightCorner.y + this.tileH / 2);
    g.lineTo(rightCorner.x, rightCorner.y + this.tileH / 2 + 16);
    g.lineTo(bottomCorner.x, bottomCorner.y + this.tileH / 2 + 16);
    g.closePath();
    g.fillPath();
  }

  private drawRoomFloor(cols: number, rows: number) {
    const g = this.add.graphics();

    for (let x = 0; x < cols; x++) {
      for (let y = 0; y < rows; y++) {
        const iso = this.toIso(x, y);

        // Warm oak hardwood planks pattern
        const isLight = (x + y) % 2 === 0;
        const color = isLight ? 0xb7791f : 0x975a16;
        g.fillStyle(color, 1);
        this.fillIsoDiamond(g, iso.x, iso.y, this.tileW, this.tileH);

        // Plank seams line
        g.lineStyle(1, 0x744210, 0.35);
        this.strokeIsoDiamond(g, iso.x, iso.y, this.tileW, this.tileH);
      }
    }
  }

  private drawHouseWalls() {
    const g = this.add.graphics();
    const wallHeight = 110;

    // 1. Back-Left Wall (Along X=0, from Y=0 to Y=10)
    for (let y = 0; y < 10; y++) {
      const topStart = this.toIso(0, y);
      const topEnd = this.toIso(0, y + 1);

      g.fillStyle(0x4a3728, 1); // Dark walnut wooden planks
      g.beginPath();
      g.moveTo(topStart.x, topStart.y);
      g.lineTo(topEnd.x, topEnd.y);
      g.lineTo(topEnd.x, topEnd.y - wallHeight);
      g.lineTo(topStart.x, topStart.y - wallHeight);
      g.closePath();
      g.fillPath();

      // Planks bevel & trim
      g.lineStyle(1, 0x2d2118, 0.5);
      g.strokePath();
    }

    // 2. Back-Right Wall (Along Y=0, from X=0 to X=10)
    for (let x = 0; x < 10; x++) {
      const topStart = this.toIso(x, 0);
      const topEnd = this.toIso(x + 1, 0);

      g.fillStyle(0x5c4433, 1); // Slightly lighter with ambient light
      g.beginPath();
      g.moveTo(topStart.x, topStart.y);
      g.lineTo(topEnd.x, topEnd.y);
      g.lineTo(topEnd.x, topEnd.y - wallHeight);
      g.lineTo(topStart.x, topStart.y - wallHeight);
      g.closePath();
      g.fillPath();

      g.lineStyle(1, 0x3d2d22, 0.5);
      g.strokePath();
    }

    // 3. Cozy Sunlit Window on Back-Right Wall (around X=4, Y=0)
    const winIso = this.toIso(4, 0);
    g.fillStyle(0xfeebc8, 0.9); // Warm glass
    g.fillRect(winIso.x + 8, winIso.y - wallHeight + 25, 48, 42);
    g.lineStyle(3, 0xffffff, 1); // Window frame
    g.strokeRect(winIso.x + 8, winIso.y - wallHeight + 25, 48, 42);
    // Window cross
    g.lineStyle(2, 0xffffff, 1);
    g.lineBetween(winIso.x + 32, winIso.y - wallHeight + 25, winIso.x + 32, winIso.y - wallHeight + 67);
    g.lineBetween(winIso.x + 8, winIso.y - wallHeight + 46, winIso.x + 56, winIso.y - wallHeight + 46);

    // Warm sunlight projection polygon onto floor
    g.fillStyle(0xfefcbf, 0.12);
    g.beginPath();
    g.moveTo(winIso.x + 8, winIso.y);
    g.lineTo(winIso.x + 56, winIso.y);
    g.lineTo(winIso.x + 110, winIso.y + 110);
    g.lineTo(winIso.x + 20, winIso.y + 110);
    g.closePath();
    g.fillPath();
  }

  private drawFurniture() {
    // 1. Cozy Double Bed at Corner (X=1, Y=1)
    this.createBed(1, 1);

    // 2. Study & Productivity Desk at (X=2, Y=6)
    this.createStudyDesk(2, 6);

    // 3. Grand Bookshelf at (X=0, Y=3)
    this.createBookshelf(0, 3);

    // 4. Living Corner: Coral Sofa, Coffee Table & Rug at (X=6, Y=3)
    this.createLivingSofa(6, 3);

    // 5. Gym Workout Mat & Dumbbells at (X=7, Y=7)
    this.createGymCorner(7, 7);

    // 6. Pet Dragon Nest Corner at (X=4, Y=8)
    this.createPetNest(4, 8);
  }

  private createBed(gx: number, gy: number) {
    const iso = this.toIso(gx, gy);
    const container = this.add.container(iso.x + 20, iso.y + 10);
    container.setDepth(gx + gy + 2);

    const g = this.add.graphics();
    // Shadow
    g.fillStyle(0x000000, 0.3);
    g.fillEllipse(0, 15, 75, 40);

    // Wood base
    g.fillStyle(0x4a3728, 1);
    g.fillRoundedRect(-34, -20, 68, 40, 4);

    // White soft mattress
    g.fillStyle(0xf7fafc, 1);
    g.fillRoundedRect(-32, -18, 64, 36, 4);

    // Cozy pink duvet
    g.fillStyle(0xf687b3, 0.95);
    g.fillRoundedRect(-32, -6, 64, 24, 4);

    // 2 Pillows
    g.fillStyle(0xffffff, 1);
    g.fillRoundedRect(-28, -16, 24, 12, 3);
    g.fillRoundedRect(4, -16, 24, 12, 3);

    container.add(g);
  }

  private createStudyDesk(gx: number, gy: number) {
    const iso = this.toIso(gx, gy);
    const container = this.add.container(iso.x, iso.y);
    container.setDepth(gx + gy + 3);

    const g = this.add.graphics();
    // Desk surface (Oak)
    g.fillStyle(0x744210, 1);
    g.fillRoundedRect(-30, -18, 60, 28, 4);
    // Desk surface highlight
    g.fillStyle(0x975a16, 1);
    g.fillRoundedRect(-28, -16, 56, 24, 3);

    // Laptop open
    g.fillStyle(0x2d3748, 1);
    g.fillRect(-14, -12, 16, 12);
    g.fillStyle(0x63b3ed, 1); // glowing screen
    g.fillRect(-13, -11, 14, 10);

    // Glowing Desk Lamp
    g.fillStyle(0xd69e2e, 1);
    g.fillCircle(18, -10, 4);
    g.fillStyle(0xfefcbf, 0.3);
    g.fillCircle(18, -10, 14);

    // Sticky note pinned on desk
    g.fillStyle(0xfef08a, 1);
    g.fillRect(8, -4, 6, 6);

    const label = this.add.text(0, -30, "Bàn Học & Note", {
      fontSize: "9px",
      color: "#fef08a",
      backgroundColor: "#1a202caa",
      padding: { x: 3, y: 1 },
    });
    label.setOrigin(0.5);

    container.add([g, label]);
  }

  private createBookshelf(gx: number, gy: number) {
    const iso = this.toIso(gx, gy);
    const container = this.add.container(iso.x, iso.y - 20);
    container.setDepth(gx + gy + 4);

    const g = this.add.graphics();
    // Cabinet
    g.fillStyle(0x3e2723, 1);
    g.fillRect(-22, -36, 44, 48);

    // Shelves with books
    const bookColors = [0xe53e3e, 0x3182ce, 0x38a169, 0xd69e2e, 0x805ad5];
    for (let row = 0; row < 3; row++) {
      const sy = -30 + row * 14;
      g.fillStyle(0x5d4037, 1);
      g.fillRect(-20, sy + 10, 40, 2);

      for (let b = 0; b < 5; b++) {
        g.fillStyle(bookColors[(row + b) % bookColors.length], 1);
        g.fillRect(-18 + b * 7, sy, 5, 10);
      }
    }

    const label = this.add.text(0, -48, "Tủ Sách Tri Thức", {
      fontSize: "9px",
      color: "#bee3f8",
      backgroundColor: "#1a202caa",
      padding: { x: 3, y: 1 },
    });
    label.setOrigin(0.5);

    container.add([g, label]);
  }

  private createLivingSofa(gx: number, gy: number) {
    const iso = this.toIso(gx, gy);
    const container = this.add.container(iso.x, iso.y);
    container.setDepth(gx + gy + 3);

    const g = this.add.graphics();
    // Cozy patterned rug underneath
    g.fillStyle(0x9b2c2c, 0.7);
    g.fillEllipse(0, 16, 70, 36);

    // Sofa backrest (Coral)
    g.fillStyle(0xdd6b20, 1);
    g.fillRoundedRect(-30, -20, 60, 20, 6);
    // Sofa seats
    g.fillStyle(0xed8936, 1);
    g.fillRoundedRect(-30, -6, 60, 20, 5);

    // Coffee table
    g.fillStyle(0x744210, 1);
    g.fillRoundedRect(-14, 12, 28, 14, 3);
    // Coffee cup
    g.fillStyle(0xffffff, 1);
    g.fillCircle(0, 18, 3);

    container.add(g);
  }

  private createGymCorner(gx: number, gy: number) {
    const iso = this.toIso(gx, gy);
    const container = this.add.container(iso.x, iso.y);
    container.setDepth(gx + gy + 2);

    const g = this.add.graphics();
    // Blue Yoga Mat
    g.fillStyle(0x3182ce, 0.85);
    g.fillRoundedRect(-24, -8, 48, 24, 4);

    // Dumbbells
    g.fillStyle(0x1a202c, 1);
    g.fillRect(-14, 0, 10, 3);
    g.fillCircle(-14, 1, 3);
    g.fillCircle(-4, 1, 3);

    g.fillRect(6, 0, 10, 3);
    g.fillCircle(6, 1, 3);
    g.fillCircle(16, 1, 3);

    const label = this.add.text(0, -18, "Góc Thể Chất", {
      fontSize: "9px",
      color: "#90cdf4",
      backgroundColor: "#1a202caa",
      padding: { x: 3, y: 1 },
    });
    label.setOrigin(0.5);

    container.add([g, label]);
  }

  private createPetNest(gx: number, gy: number) {
    const iso = this.toIso(gx, gy);
    const container = this.add.container(iso.x, iso.y);
    container.setDepth(gx + gy + 3);

    const g = this.add.graphics();
    // Warm round plush cushion
    g.fillStyle(0x805ad5, 0.9);
    g.fillEllipse(0, 8, 44, 24);
    g.fillStyle(0xb794f4, 0.85);
    g.fillEllipse(0, 7, 36, 18);

    // Dragon Egg with warm glow
    g.fillStyle(0xf6ad55, 1);
    g.fillEllipse(0, 2, 14, 18);
    // Egg spots
    g.fillStyle(0xdd6b20, 1);
    g.fillCircle(-2, 0, 2);
    g.fillCircle(3, 4, 1.5);

    // Food bowl
    g.fillStyle(0x4a5568, 1);
    g.fillEllipse(20, 10, 12, 8);
    g.fillStyle(0xe53e3e, 1);
    g.fillCircle(20, 9, 2.5);

    const label = this.add.text(0, -16, "Tổ Ấm Bé Rồng", {
      fontSize: "9px",
      color: "#d6bcfa",
      backgroundColor: "#1a202caa",
      padding: { x: 3, y: 1 },
    });
    label.setOrigin(0.5);

    container.add([g, label]);
  }

  private drawBush(gx: number, gy: number, leafColor: number, flowerColor: number) {
    const iso = this.toIso(gx, gy);
    const g = this.add.graphics();
    g.fillStyle(leafColor, 1);
    g.fillCircle(iso.x - 6, iso.y - 4, 10);
    g.fillCircle(iso.x + 6, iso.y - 4, 10);
    g.fillCircle(iso.x, iso.y - 10, 12);

    g.fillStyle(flowerColor, 1);
    g.fillCircle(iso.x - 4, iso.y - 6, 2.5);
    g.fillCircle(iso.x + 5, iso.y - 8, 2.5);
  }

  // --- UPGRADED CHIBI CHARACTER RENDERING ---

  private createChibiCharacter(
    id: string,
    displayName: string,
    outfitColor: number,
    pantsColor: number,
    hairColor: number
  ): Phaser.GameObjects.Container {
    const container = this.add.container(0, 0);

    const g = this.add.graphics();

    // 1. Shadow
    g.fillStyle(0x000000, 0.35);
    g.fillEllipse(0, 6, 28, 12);

    // 2. Legs / Shoes
    g.fillStyle(pantsColor, 1);
    g.fillRoundedRect(-7, -4, 6, 9, 2);
    g.fillRoundedRect(1, -4, 6, 9, 2);
    g.fillStyle(0xffffff, 1); // Sneakers
    g.fillRoundedRect(-8, 3, 7, 4, 2);
    g.fillRoundedRect(1, 3, 7, 4, 2);

    // 3. Body / Outfit
    g.fillStyle(outfitColor, 1);
    g.fillRoundedRect(-10, -18, 20, 16, 4);

    // Collar / Scarf detail
    g.fillStyle(0xffffff, 0.9);
    g.fillRect(-4, -18, 8, 4);

    // 4. Head & Face (Peach Skin tone)
    g.fillStyle(0xffdfba, 1);
    g.fillCircle(0, -27, 13);

    // Cheeks blush
    g.fillStyle(0xfb7185, 0.6);
    g.fillCircle(-6, -24, 3);
    g.fillCircle(6, -24, 3);

    // Sparkling Eyes
    g.fillStyle(0x1a202c, 1);
    g.fillCircle(-4, -28, 3);
    g.fillCircle(4, -28, 3);
    g.fillStyle(0xffffff, 1); // Eye twinkle
    g.fillCircle(-3.5, -29, 1.2);
    g.fillCircle(4.5, -29, 1.2);

    // 5. Hairstyle (Layered Chibi Hair)
    g.fillStyle(hairColor, 1);
    if (id === "alex") {
      // Alex: Short textured modern hair
      g.fillCircle(0, -33, 13);
      g.fillRoundedRect(-12, -36, 24, 9, 3);
      g.fillRect(-12, -32, 5, 8); // Sideburn left
      g.fillRect(7, -32, 5, 8);  // Sideburn right
    } else {
      // Sam: Long twin wavy locks with cute fringe
      g.fillCircle(0, -34, 13);
      g.fillRoundedRect(-12, -36, 24, 8, 3);
      g.fillRoundedRect(-14, -30, 6, 22, 3); // Left lock
      g.fillRoundedRect(8, -30, 6, 22, 3);  // Right lock
      // Pink Ribbon
      g.fillStyle(0xf472b6, 1);
      g.fillCircle(-8, -36, 3.5);
    }

    // 6. Nameplate Badge (Level & Name)
    const badge = this.add.container(0, -48);
    const bg = this.add.graphics();
    bg.fillStyle(0x0f172a, 0.85);
    bg.lineStyle(1, outfitColor, 0.8);
    bg.fillRoundedRect(-42, -9, 84, 18, 9);
    bg.strokeRoundedRect(-42, -9, 84, 18, 9);

    const txt = this.add.text(0, 0, displayName, {
      fontSize: "10px",
      color: "#ffffff",
      fontStyle: "bold",
    });
    txt.setOrigin(0.5);
    badge.add([bg, txt]);

    container.add([g, badge]);
    return container;
  }

  // --- PROXIMITY TOOLTIP & INTERACTION ---

  private createProximityTooltip(): Phaser.GameObjects.Container {
    const container = this.add.container(0, 0);
    container.setDepth(999);

    const bg = this.add.graphics();
    bg.fillStyle(0x1e1b2e, 0.95);
    bg.lineStyle(1.5, 0xec4899, 1);
    bg.fillRoundedRect(-90, -14, 180, 28, 8);
    bg.strokeRoundedRect(-90, -14, 180, 28, 8);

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

    // Check Study Desk (2, 6)
    const distDesk = Phaser.Math.Distance.Between(gx, gy, 2, 6);
    // Check Pet Nest (4, 8)
    const distPet = Phaser.Math.Distance.Between(gx, gy, 4, 8);
    // Check Gym (7, 7)
    const distGym = Phaser.Math.Distance.Between(gx, gy, 7, 7);

    if (distDesk < 1.6) {
      this.showProximity("DESK", "📝 Bàn Học: Nhấn [E] xem Giấy Nhắn & Sổ Tri Thức", 2, 6);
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
    this.proximityTooltip?.setPosition(iso.x, iso.y - 50);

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
    const bubble = this.add.container(0, -68);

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
    // Bubble pointer down
    bg.beginPath();
    bg.moveTo(-5, txt.height / 2 + pad);
    bg.lineTo(5, txt.height / 2 + pad);
    bg.lineTo(0, txt.height / 2 + pad + 6);
    bg.closePath();
    bg.fillPath();

    bubble.add([bg, txt]);
    target.add(bubble);

    // Auto dismiss after 4.5 seconds with soft fade
    this.tweens.add({
      targets: bubble,
      alpha: 0,
      y: -78,
      duration: 600,
      delay: 4000,
      onComplete: () => {
        bubble.destroy();
      },
    });
  }

  // Helper geometry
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

  private fillIsoDiamond(g: Phaser.GameObjects.Graphics, cx: number, cy: number, w: number, h: number) {
    g.beginPath();
    g.moveTo(cx, cy);
    g.lineTo(cx + w / 2, cy + h / 2);
    g.lineTo(cx, cy + h);
    g.lineTo(cx - w / 2, cy + h / 2);
    g.closePath();
    g.fillPath();
  }

  private strokeIsoDiamond(g: Phaser.GameObjects.Graphics, cx: number, cy: number, w: number, h: number) {
    g.beginPath();
    g.moveTo(cx, cy);
    g.lineTo(cx + w / 2, cy + h / 2);
    g.lineTo(cx, cy + h);
    g.lineTo(cx - w / 2, cy + h / 2);
    g.closePath();
    g.strokePath();
  }
}
